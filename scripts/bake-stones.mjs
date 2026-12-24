// Caída de las piedras en los depósitos (Rapier). Parte de la pose y la velocidad con que cada letra sale del desvío.
import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import {font,horno} from './poema-node.mjs';
import {readFileSync,writeFileSync,rmSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {letterStream,selection,glyphSize,glyphDepth,createBranches,radius} from '../src/machine-path.js';
import {piedras,stoneKind,stoneScale,binWall as W,engorde} from '../src/stone-types.js';
// Sin argumentos lanza los dos depósitos a la vez y une los resultados.
const solo=+process.argv[2]||0,tmp=g=>horno+'.piedras-'+g+'.json';
if(!solo){
 const codes=await Promise.all([1,2].map(g=>new Promise(r=>spawn(process.execPath,[fileURLToPath(import.meta.url),String(g)],{stdio:'inherit'}).on('exit',r))));
 if(codes.some(Boolean))process.exit(1);
 const [a,b]=[1,2].map(g=>JSON.parse(readFileSync(tmp(g),'utf8')));
 writeFileSync(horno+'piedras.json',JSON.stringify({fps:a.fps,frames:a.frames,letters:{...a.letters,...b.letters},impacts:[...a.impacts,...b.impacts],sink:[a.sink[0],b.sink[0]]}));
 [1,2].forEach(g=>rmSync(tmp(g)));process.exit(0);
}
// Une triángulos vecinos mientras el polígono siga siendo convexo.
function convexParts(tris,P){
 const cr=(a,b,c)=>(P[b].x-P[a].x)*(P[c].y-P[a].y)-(P[b].y-P[a].y)*(P[c].x-P[a].x),polys=tris.map(t=>cr(...t)<0?[t[0],t[2],t[1]]:[...t]);
 for(let again=true;again;){again=false;
  outer:for(let i=0;i<polys.length;i++)for(let j=i+1;j<polys.length;j++){const A=polys[i],B=polys[j];
   for(let x=0;x<A.length;x++){const u=A[x],v=A[(x+1)%A.length],y=B.findIndex((n,k)=>n===v&&B[(k+1)%B.length]===u);if(y<0)continue;
    const m=[];for(let k=1;k<=A.length;k++)m.push(A[(x+k)%A.length]);for(let k=2;k<B.length;k++)m.push(B[(y+k)%B.length]);
    if(m.every((n,k)=>cr(n,m[(k+1)%m.length],m[(k+2)%m.length])>-2e-5)){polys[i]=m;polys.splice(j,1);again=true;break outer;}}}}
 return polys;
}
await RAPIER.init();
const clip=JSON.parse(readFileSync(horno+'tubo.json','utf8'));
// Posición de los depósitos: la que tienen en Blender.
const b=readFileSync('src/models/machine.glb'),gltf=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
const bins=[1,2].map(k=>gltf.nodes.find(n=>n.name==='deposito_'+k).translation);
const fps=clip.fps,sub=6,dt=1/(fps*sub),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),r4=x=>+x.toFixed(4);
const out={fps,frames:clip.frames,letters:{},impacts:[],sink:[]};
for(const g of [solo]){
 const c=bins[g-1],world=new RAPIER.World({x:0,y:-9.81,z:0});world.timestep=dt;world.integrationParameters.numSolverIterations=6;
 const N=40,vs=[],ix=[];[[0,W.floor],[W.bottom-.02,W.floor],[W.rim-.02,W.top],[.99,.60]].forEach(([r,y])=>{for(let i=0;i<N;i++){const a=i/N*Math.PI*2;vs.push(Math.cos(a)*r,y,Math.sin(a)*r)}});
 for(let j=1;j<3;j++)for(let i=0;i<N;i++){const p=j*N+i,q=j*N+(i+1)%N;ix.push(p,q,p+N,q,q+N,p+N);}
 world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(vs),new Uint32Array(ix)).setTranslation(...c).setFriction(.45).setRestitution(.1));
 // El último tramo del desvío guía la caída.
 const route=createBranches()[g-1],glass=new THREE.TubeGeometry({getPointAt:t=>route.getPointAt(.45+t*.55),getTangentAt:t=>route.getTangentAt(.45+t*.55),computeFrenetFrames:THREE.Curve.prototype.computeFrenetFrames},40,radius+.03,28,false);
 world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(glass.attributes.position.array),new Uint32Array(glass.index.array)).setFriction(.08).setRestitution(.1));
 world.createCollider(RAPIER.ColliderDesc.cylinder(.1,W.bottom+.1).setTranslation(c[0],c[1]+W.floor-.1,c[2]).setFriction(.75).setRestitution(.12));
 const list=letterStream.map((ch,i)=>({ch,i})).filter(({i})=>selection[i].gate===g).map(({ch,i})=>{
  const at=f=>clip.data.slice((f*clip.count+i)*8,(f*clip.count+i)*8+7);let E=clip.exits[i].frame;while(at(E)[1]-c[1]<.80&&clip.exits[i].frame-E<14)E--; // se suelta en el último tramo del desvío
  const a=at(E),z=at(E-1),s=stoneScale(i),k=piedras[stoneKind(i)];
  const shapes=font.generateShapes(ch,glyphSize),box=new THREE.Box2(),ext=shapes.map(x=>x.extractPoints(3));for(const e of ext)box.setFromPoints([...(box.isEmpty()?[]:[box.min.clone(),box.max.clone()]),...e.shape]);const m=box.getCenter(new THREE.Vector2());
  // Forma real de la letra: un prisma por triángulo, para que las piedras encajen por sus huecos.
  const parts=[];for(const e of ext){let sh=e.shape;if(THREE.ShapeUtils.isClockWise(sh))sh=sh.slice().reverse();const holes=e.holes.map(h=>THREE.ShapeUtils.isClockWise(h)?h:h.slice().reverse()),all=[...sh,...holes.flat()];
   for(const t of convexParts(THREE.ShapeUtils.triangulateShape(sh,holes),all)){const q=t.map(n=>all[n]);
       const pts=[];for(const zz of [-1,1])for(const v of q)pts.push((v.x-m.x)*s[0],(v.y-m.y)*s[1],zz*glyphDepth*.6*s[2]);parts.push(new Float32Array(pts));}}
  return {i,E,a,vel:[0,1,2].map(n=>(a[n]-z[n])*fps),k,parts,s,body:null,poses:[]};});
 let load=0,y=0,vy=0;const total=list.length,sink=[],w=2*Math.PI*2.1,hits=[];
 for(let f=0;f<clip.frames;f++){
  for(const l of list)if(l.E===f){
   l.body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(l.a[0],l.a[1],l.a[2]).setRotation({x:l.a[3],y:l.a[4],z:l.a[5],w:l.a[6]}).setLinvel(l.vel[0]*.7,Math.min(l.vel[1],0),l.vel[2]*.7).setAngvel({x:((l.i%3)-1)*2.2,y:((l.i%4)-1.5)*.8,z:((l.i%5)-2)*1.2}).setLinearDamping(.05).setAngularDamping(.6).setCcdEnabled(true));
   for(const p of l.parts){const d=RAPIER.ColliderDesc.convexHull(p);if(d)world.createCollider(d.setDensity(l.k.densidad).setFriction(.42).setRestitution(l.k.rebote).setContactSkin(engorde),l.body);}
   l.mass=l.body.mass();}
  for(const l of list)if(l.body){const p=l.body.translation(),q=l.body.rotation();l.poses.push(r4(p.x),r4(p.y),r4(p.z),r4(q.x),r4(q.y),r4(q.z),r4(q.w));}
  // Una piedra que ya no se desplaza queda asentada: evita que el montón tiemble.
  for(const l of list)if(l.landed&&!l.fixed){const n=l.poses.length/7,A=Math.max(0,n-7),m=Math.hypot(...[0,1,2].map(j=>l.poses[(n-1)*7+j]-l.poses[A*7+j])),age=f-l.t;
   const y=l.body.translation().y-c[1];if(y<.34&&((age>14&&m<.012)||(age>30&&m<.03)||age>75)){l.fixed=true;l.body.setBodyType(RAPIER.RigidBodyType.Fixed,false);}}
  sink.push(+y.toFixed(5));
  for(let n=0;n<sub;n++){
   for(const l of list)if(l.body&&!l.fixed){if(l.landed){const k=Math.min(1,Math.max(0,f-l.t-10)/30);l.body.setLinearDamping(.05+3*k);l.body.setAngularDamping(.6+9*k);}l.v0=V().copy(l.body.linvel());}
   world.step();
   for(const l of list)if(l.body&&!l.fixed){const u=l.body.linvel();if(l.landed&&u.y>.55)l.body.setLinvel({x:u.x*.6,y:.55,z:u.z*.6},true);const v=V().copy(l.body.linvel()),J=v.clone().sub(l.v0).add(V(0,9.81*dt,0)).length();
    if(!l.landed&&f-l.E>5&&J>.5&&v.length()<1.1){l.landed=true;l.t=f;load+=l.mass;}
    if(J>.9&&f-l.E>3&&l.v0.y<-.5&&!(l.t&&f-l.t>40)){const p=l.body.translation();vy-=Math.min(J,4)*l.mass*3.4;hits.push([f,l.i,r4(p.x),r4(p.y),r4(p.z),+(J).toFixed(2)]);}}
   vy+=(-w*w*(y+load*.26)-2*.20*w*vy)*dt;y+=vy*dt;
  }
 }
 // De cada piedra, sus dos golpes más fuertes levantan polvo.
 for(const l of list){const h=hits.filter(x=>x[1]===l.i).sort((p,q)=>q[5]-p[5]),pick=[];for(const x of h)if(pick.length<2&&pick.every(z=>Math.abs(z[0]-x[0])>5))pick.push(x);out.impacts.push(...pick);
  const P=l.poses;let n=P.length/7;const same=(a,b)=>{for(let j=0;j<7;j++)if(Math.abs(P[a*7+j]-P[b*7+j])>.0004)return false;return true;};while(n>1&&same(n-2,P.length/7-1))n--;
  out.letters[l.i]={from:l.E,data:P.slice(0,n*7)};}
 out.sink.push(sink);
 const end=list.map(l=>V().copy(l.body.translation()).sub(V(...c))),still=Math.max(...list.map(l=>{const n=l.poses.length/7,A=Math.max(0,n-15);return Math.hypot(...[0,1,2].map(j=>l.poses[(n-1)*7+j]-l.poses[A*7+j]))})),speed=Math.max(...list.map(l=>V().copy(l.body.linvel()).length()));
 console.log('depósito '+g+': '+total+' piedras, masa '+load.toFixed(4)+', hundimiento final '+y.toFixed(3)+', mínimo '+Math.min(...sink).toFixed(3)+', asentadas '+list.filter(l=>l.fixed).length+', altura '+Math.min(...end.map(p=>p.y)).toFixed(2)+'…'+Math.max(...end.map(p=>p.y)).toFixed(2)+', radio máx. '+Math.max(...end.map(p=>Math.hypot(p.x,p.z))).toFixed(2)+', velocidad final '+speed.toFixed(3)+', deriva en 0,5 s '+still.toFixed(4)+', último golpe '+Math.max(...hits.map(h=>h[0]))+', prismas '+list.reduce((s,l)=>s+l.parts.length,0));
 world.free();
}
writeFileSync(tmp(solo),JSON.stringify(out));
