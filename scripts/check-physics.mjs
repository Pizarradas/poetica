import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createMachinePath,createBranches,radius,letterStream,releaseTime,selection,poemLetters,approachTime,travelTime,branchStart} from '../src/machine-path.js';
import {desempaquetar,usar} from '../src/poema.js';
// Comprueba todos los poemas a la vez, cada uno en su proceso; «node scripts/check-physics.mjs fr» comprueba solo uno.
const poemas=JSON.parse(fs.readFileSync('src/poemas.json','utf8')),id=process.argv[2];
if(!id){const {spawn}=await import('node:child_process'),cola=poemas.map(p=>p.id);let mal=0;
 await Promise.all(Array.from({length:4},async()=>{while(cola.length){const p=cola.shift();await new Promise(r=>{let t='';const h=spawn(process.execPath,[process.argv[1],p]);h.stdout.on('data',d=>t+=d);h.stderr.on('data',d=>t+=d);h.on('exit',c=>{if(c)mal++;console.log((c?'FALLA ':'')+p+'\n'+(c?t.slice(-700):t));r();});});}}));process.exit(mal?1:0);}
const paquete=await desempaquetar(fs.readFileSync('src/physics/'+id+'.bin'));usar(paquete);
// Las letras que entran son las del poema: ni falta ni sobra ninguna.
{const p=poemas.find(x=>x.id===id),raya=x=>x.normalize('NFD').replace(/[^\p{L}\p{M}]/gu,'');if(!paquete.datos.fuente)assert.equal(raya(p.versos.join('').toUpperCase()),raya([...paquete.datos.letras].join('')));assert.equal(paquete.datos.versos.length,p.versos.length);}
const path=createMachinePath(),branches=createBranches(path),routes=[path,...branches],pts=routes.map(r=>r.getSpacedPoints(250));
assert.equal(selection.filter(s=>!s.gate).length,poemLetters.length);
for(let i=0;i<letterStream.length;i++) if(!selection[i].gate)assert.equal(letterStream[i],poemLetters[selection[i].slot]);
assert.equal(new Set(selection.filter(s=>!s.gate).map(s=>s.slot)).size,poemLetters.length);
for(const f of [id]){
 const clip=paquete.clip;
 assert.equal(clip.count,letterStream.length);assert.equal(clip.data.length,clip.frames*clip.count*8);assert(clip.data.every(Number.isFinite));
 assert.equal(clip.stats.arrivals,poemLetters.length);
 assert.deepEqual(clip.stats.discarded,[1,2].map(g=>selection.filter(s=>s.gate===g).length));
 assert(clip.stats.wallContacts>0&&clip.stats.letterContacts>0);
 let total=0,max=0,outside=0,maxSpeed=0,maxSpin=0;
 const stages=new Uint8Array(clip.count);
 for(let i=0;i<clip.count;i++){const e=clip.exits[i];assert.equal(e.gate,selection[i].gate);assert(e.frame>=0&&e.frame<clip.frames);if(e.gate)assert(e.gateFrame>=0&&e.gateFrame<e.frame);}
 for(let frame=0;frame<clip.frames;frame++) for(let i=0;i<clip.count;i++){
  const ix=(frame*clip.count+i)*8,age=frame/clip.fps-releaseTime(i),gate=selection[i].gate,s=(age-approachTime)/travelTime;
  const [x,y,z,qx,qy,qz,qw,vis]=clip.data.slice(ix,ix+8);assert(Math.abs(Math.hypot(qx,qy,qz,qw)-1)<.001);assert(vis===0||vis===1);
  if(vis){assert.notEqual(stages[i],2);stages[i]=1;
   if(frame){const prev=clip.data.slice(ix-clip.count*8,ix-clip.count*8+8);if(prev[7]){
    maxSpeed=Math.max(maxSpeed,Math.hypot(x-prev[0],y-prev[1],z-prev[2])*clip.fps);
    maxSpin=Math.max(maxSpin,2*Math.acos(Math.min(1,Math.abs(qx*prev[3]+qy*prev[4]+qz*prev[5]+qw*prev[6])))*clip.fps);
   }}
  }else if(stages[i]===1)stages[i]=2;
  if(age<1.03||!vis)continue;
  const route=gate&&s>=branchStart[gate-1]?gate:0;
  const u=route?(s-branchStart[route-1])*path.getLength()/routes[route].getLength():s;
  if(u>.93)continue;
  const candidates=route&&u<.22?[...pts[0],...pts[route]]:pts[route];
  const d=Math.sqrt(Math.min(...candidates.map(p=>(p.x-x)**2+(p.y-y)**2+(p.z-z)**2)));
  max=Math.max(max,d);total++;if(d>radius+.025)outside++;
 }
 assert.equal(outside,0);assert(stages.every(x=>x===2));assert(maxSpeed<6);assert(maxSpin<15);
 console.log(f+': '+clip.stats.arrivals+' retained, '+clip.stats.discarded.join(' + ')+' rejected; '+clip.stats.wallContacts+' wall, '+clip.stats.letterContacts+' letter contacts; '+total+' centers checked; max radius '+max.toFixed(3)+'; max speed '+maxSpeed.toFixed(2)+'; max spin '+maxSpin.toFixed(2));
}
// Piedras: todas las descartadas caen, quedan quietas y dentro de su depósito, y siguen a la simulación del tubo.
{const s=paquete.stones,clip=paquete.clip,b=fs.readFileSync('src/models/machine.glb'),nodes=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString()).nodes;
 const bins=[1,2].map(g=>nodes.find(n=>n.name==='deposito_'+g).translation);let drop=9,gap=0;
 for(let i=0;i<clip.count;i++){const g=selection[i].gate,l=s.letters[i];assert.equal(Boolean(l),g>0);if(!g)continue;const c=bins[g-1],d=l.data,n=d.length/7;assert(d.every(Number.isFinite));
  const j=(l.from*clip.count+i)*8;gap=Math.max(gap,Math.hypot(...[0,1,2].map(k=>clip.data[j+k]-d[k])));
  const e=d.slice(-7),y=e[1]-c[1],r=Math.hypot(e[0]-c[0],e[2]-c[2]);assert(y>-.33&&y<.36&&r<.72,'piedra '+i+' fuera del depósito: '+y+' '+r);
  assert(l.from+n<clip.frames,'piedra '+i+' no llega a pararse');drop=Math.min(drop,d[1]-e[1]);}
 assert(gap<.001);assert(s.sink.every(a=>a.length===clip.frames&&Math.min(...a)>-.12&&Math.max(...a)<.03));
 console.log('piedras: '+Object.keys(s.letters).length+' asentadas en su depósito; caída mínima '+drop.toFixed(2)+'; '+s.impacts.length+' golpes');}
// Metales: todas las letras del poema caen en el crisol, quedan dentro y paran antes de fundirse.
{const {crisol:K,salida}=await import('../src/noble-types.js'),s=paquete.nobles,clip=paquete.clip;let last=0,high=0;
 for(let i=0;i<clip.count;i++){const l=s.letters[i];assert.equal(Boolean(l),!selection[i].gate);if(!l)continue;const d=l.data,n=d.length/7;assert(d.every(Number.isFinite));assert.equal(l.from,clip.exits[i].frame+salida);
  const e=d.slice(-7),y=e[1]-K.c[1],r=Math.hypot(e[0]-K.c[0],e[2]-K.c[2]);assert(y>0&&y<K.alto+.06&&r<K.boca,'letra '+i+' fuera del crisol: '+y+' '+r);last=Math.max(last,l.from+n);high=Math.max(high,y);}
 assert(last<=452,'las letras no han parado antes de fundirse');
 console.log('metales: '+Object.keys(s.letters).length+' letras en el crisol; altura '+high.toFixed(2)+'; quietas en el fotograma '+last);}
