// Hornea cada poema (tubo, piedras y metales) y lo guarda comprimido en src/physics/<id>.bin.
//   npm run bake            todos          npm run bake -- fr ja     solo esos          --empaquetar   sin repetir las simulaciones
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {empaquetar} from '../src/poema.js';
import {poemas,lee,datosDe} from './poema-node.mjs';
const arg=process.argv.slice(2),solo=arg.filter(a=>a[0]!=='-'),cola=poemas.map(p=>p.id).filter(id=>!solo.length||solo.includes(id));let mal=0;
const corre=(f,id,semilla,...a)=>new Promise(r=>{let t='';const h=spawn(process.execPath,['scripts/'+f,...a],{env:{...process.env,POEMA:id,SEMILLA:semilla}});h.stdout.on('data',d=>t+=d);h.stderr.on('data',d=>t+=d);h.on('exit',c=>r({c,t}));});
// Si alguna letra no acaba en su sitio (lo dice check-physics), se vuelve a barajar y se repite.
async function uno(id){const h='.horno/'+id+'/',fijo=arg.includes('--empaquetar');let fallo='';
 for(let semilla=fijo?lee(h+'tubo.json').semilla??0:0,fin=fijo?semilla+1:8;semilla<fin;semilla++){fallo='';
  if(!fijo)for(const f of ['bake-physics.mjs','bake-stones.mjs','bake-nobles.mjs']){const {c,t}=await corre(f,id,semilla);if(c){fallo=f+'\n'+t.slice(-600);break;}}
  if(fallo)continue;
  const b=gzipSync(empaquetar({datos:{...datosDe(id),semilla},clip:lee(h+'tubo.json'),stones:lee(h+'piedras.json'),nobles:lee(h+'metales.json')}),{level:9});writeFileSync('src/physics/'+id+'.bin',b);
  const {c,t}=await corre('check-physics.mjs',id,semilla,id);if(!c){console.log(id,Math.round(b.length/1024)+' KB, barajado '+semilla);return;}fallo='comprobación\n'+(t.match(/AssertionError.*|assert\(.*/g)??[t.slice(-500)]).join('\n');console.log(id,semilla,fallo);}
 mal++;console.log(id,'NO CUMPLE',fallo);}
await Promise.all(Array.from({length:4},async()=>{while(cola.length)await uno(cola.shift());}));process.exit(mal?1:0);
