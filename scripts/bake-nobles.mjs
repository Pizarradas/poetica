// Caída de las letras de metal en el crisol (Rapier). Cada una sale del fuelle cuando la simulación del tubo la entrega.
import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import {font,horno} from './poema-node.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {letterStream,selection,glyphSize,glyphDepth} from '../src/machine-path.js';
import {nobles,nobleKind,nobleScale as S,salida,crisol as K,perfil} from '../src/noble-types.js';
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
const fps=clip.fps,sub=6,dt=1/(fps*sub),r4=x=>+x.toFixed(4),world=new RAPIER.World({x:0,y:-9.81,z:0});world.timestep=dt;world.integrationParameters.numSolverIterations=6;
const N=40,M=9,vs=[],ix=[];for(let j=0;j<=M;j++){const y=j/M*K.alto,r=perfil(y)-.012;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;vs.push(Math.cos(a)*r,y,Math.sin(a)*r);}}
for(let i=0;i<N;i++){const a=i/N*Math.PI*2;vs.push(Math.cos(a)*(K.boca+.02),K.alto+.6,Math.sin(a)*(K.boca+.02));} // guarda invisible: nada salta fuera
for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const p=j*N+i,q=j*N+(i+1)%N;ix.push(p,q,p+N,q,q+N,p+N);}
world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(vs),new Uint32Array(ix)).setTranslation(...K.c).setFriction(.35).setRestitution(.1));
world.createCollider(RAPIER.ColliderDesc.cylinder(.1,K.fondo+.2).setTranslation(K.c[0],K.c[1]-.1,K.c[2]).setFriction(.6).setRestitution(.1));
const list=letterStream.map((ch,i)=>({ch,i})).filter(({i})=>!selection[i].gate).map(({ch,i})=>{
 const E=clip.exits[i].frame+salida,j=(clip.exits[i].frame*clip.count+i)*8,q=clip.data.slice(j+3,j+7),box=new THREE.Box2(),ext=font.generateShapes(ch,glyphSize).map(x=>x.extractPoints(3));
 for(const e of ext)for(const p of e.shape)box.expandByPoint(p);const m=box.getCenter(new THREE.Vector2()),parts=[];
 for(const e of ext){let sh=e.shape;if(THREE.ShapeUtils.isClockWise(sh))sh=sh.slice().reverse();const holes=e.holes.map(h=>THREE.ShapeUtils.isClockWise(h)?h:h.slice().reverse()),all=[...sh,...holes.flat()];
  for(const t of convexParts(THREE.ShapeUtils.triangulateShape(sh,holes),all)){const pts=[];for(const z of [-1,1])for(const n of t)pts.push((all[n].x-m.x)*S[0],(all[n].y-m.y)*S[1],z*glyphDepth*.6*S[2]);parts.push(new Float32Array(pts));}}
 const a=i*2.39996,r=.05+.11*((i*7)%5)/4;return {i,E,q,parts,pos:[K.c[0]+Math.cos(a)*r,-3.86,K.c[2]+Math.sin(a)*r],k:nobles[nobleKind(i)],poses:[]};});
const from=Math.min(...list.map(l=>l.E));
for(let f=from;f<clip.frames;f++){
 for(const l of list)if(l.E===f){const [x,y,z,w]=l.q,n=Math.hypot(...l.q);
  l.body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...l.pos).setRotation({x:x/n,y:y/n,z:z/n,w:w/n}).setLinvel(0,-1.1,0).setAngvel({x:((l.i%3)-1)*4,y:((l.i%4)-1.5)*2,z:((l.i%5)-2)*2.4}).setLinearDamping(.05).setAngularDamping(.6).setCcdEnabled(true));
  for(const p of l.parts){const d=RAPIER.ColliderDesc.convexHull(p);if(d)world.createCollider(d.setDensity(l.k.densidad).setFriction(.32).setRestitution(l.k.rebote).setContactSkin(.003),l.body);}}
 for(const l of list)if(l.body){const p=l.body.translation(),q=l.body.rotation();l.poses.push(r4(p.x),r4(p.y),r4(p.z),r4(q.x),r4(q.y),r4(q.z),r4(q.w));
  const n=l.poses.length/7,A=Math.max(0,n-7),m=Math.hypot(...[0,1,2].map(j=>l.poses[(n-1)*7+j]-l.poses[A*7+j]));if(!l.fixed&&p.y<K.c[1]+K.alto&&((n>20&&m<.014)||(n>32&&m<.035)||n>48)){l.fixed=true;l.body.setBodyType(RAPIER.RigidBodyType.Fixed,false);}}
 for(let n=0;n<sub;n++){for(const l of list)if(l.body&&!l.fixed){const k=Math.min(1,Math.max(0,l.poses.length/7-14)/18);l.body.setLinearDamping(.05+3*k);l.body.setAngularDamping(.6+9*k);}world.step();}
 if((f-from)%60===0)console.log('fotograma',f);
}
const out={fps,letters:{}};let last=0;
for(const l of list){const P=l.poses;let n=P.length/7;const same=(a,b)=>{for(let j=0;j<7;j++)if(Math.abs(P[a*7+j]-P[b*7+j])>.0004)return false;return true;};while(n>1&&same(n-2,P.length/7-1))n--;out.letters[l.i]={from:l.E,data:P.slice(0,n*7)};last=Math.max(last,l.E+n);}
writeFileSync(horno+'metales.json',JSON.stringify(out));
const end=list.map(l=>l.body.translation());console.log(list.length+' letras; altura '+Math.min(...end.map(p=>p.y-K.c[1])).toFixed(3)+'…'+Math.max(...end.map(p=>p.y-K.c[1])).toFixed(3)+'; radio máx. '+Math.max(...end.map(p=>Math.hypot(p.x-K.c[0],p.z-K.c[2]))).toFixed(2)+'; último movimiento '+last+' (p '+((last-45)/465).toFixed(3)+'); prismas '+list.reduce((s,l)=>s+l.parts.length,0));
