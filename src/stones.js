import * as THREE from 'three';
import {grano} from './sketch.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js';
import {glyphSize,glyphDepth,glyphBevel,selection} from './machine-path.js';
import {stoneKind,stoneScale,engorde} from './stone-types.js';
import {stones} from './poema.js';
// Las ideas descartadas se petrifican. La caída está simulada en scripts/bake-stones.mjs; aquí se tallan,
// se colocan según el fotograma (reversible) y levantan polvo y esquirlas en cada golpe.
export const cantera={
 tosquedad:1, // cuánto se desconcha la talla
 polvo:1      // polvo y esquirlas al golpear
};
const {smoothstep,lerp}=THREE.MathUtils;
const h3=(x,y,z,s)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7+s*19.19)*43758.5453;return v-Math.floor(v);};
function n3(x,y,z,s){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h3(i+a,j+b,k+c,s)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r-.5;}
// Geometría: la misma letra, con los trazos finos engordados y la superficie picada a cincel.
const base=new Map();
export const olvidarTalla=()=>base.clear(); // al cambiar de poema
export function stoneGeometry(ch,i,font){
 if(!base.has(ch)){const g=new TextGeometry(ch,{font,size:glyphSize,depth:glyphDepth,curveSegments:4,bevelEnabled:true,bevelSegments:1,bevelSize:glyphBevel,bevelThickness:glyphBevel});g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-c.x,-c.y,-c.z);
  g.deleteAttribute('uv');base.set(ch,talla(new TessellateModifier(.045,5).modify(g).attributes.position));}
 // Cada vértice se pica una sola vez y lo comparten sus triángulos; la faceta la saca el sombreador, así que no hacen falta normales.
 const {index,pos,nor}=base.get(ch),N=pos.length/3,out=new Float32Array(N*3),t=cantera.tosquedad;
 for(let k=0;k<N*3;k+=3){const x=pos[k],y=pos[k+1],z=pos[k+2],m=engorde+t*(.013*n3(x*24,y*24,z*24,i)-.002);
  out[k]=x+nor[k]*m+t*.006*n3(x*46,y*46,z*46,i+7);out[k+1]=y+nor[k+1]*m+t*.006*n3(x*46,y*46,z*46,i+13);out[k+2]=z+nor[k+2]*m*.8;}
 const g=new THREE.BufferGeometry();g.setIndex(index);g.setAttribute('position',new THREE.BufferAttribute(out,3));g.setAttribute('soft',base.get(ch).soft);return g;
}
function talla(p){
 const ids=new Map(),index=new Uint16Array(p.count),pos=[],nor=[],a=p.array;
 for(let k=0;k<p.count;k++){const x=a[k*3],y=a[k*3+1],z=a[k*3+2],q=(Math.round(x*5e3)+32768)+(Math.round(y*5e3)+32768)*65536+(Math.round(z*5e3)+32768)*4294967296;let j=ids.get(q);if(j===undefined){ids.set(q,j=pos.length/3);pos.push(x,y,z);nor.push(0,0,0);}index[k]=j;}
 for(let k=0;k<p.count*3;k+=9){const ux=a[k+3]-a[k],uy=a[k+4]-a[k+1],uz=a[k+5]-a[k+2],vx=a[k+6]-a[k],vy=a[k+7]-a[k+1],vz=a[k+8]-a[k+2],n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];for(let j=0;j<3;j++){const q=index[k/3+j]*3;nor[q]+=n[0];nor[q+1]+=n[1];nor[q+2]+=n[2];}}
 for(let k=0;k<nor.length;k+=3){const l=Math.hypot(nor[k],nor[k+1],nor[k+2])||1;nor[k]/=l;nor[k+1]/=l;nor[k+2]/=l;}
 return {index:new THREE.BufferAttribute(index,1),pos,nor,soft:new THREE.BufferAttribute(new Float32Array(nor),3)};
}
export const stoneStart=i=>stones.letters[i]?.from??1e9;
// Pose de la piedra en un fotograma; el depósito la arrastra al hundirse.
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
export function poseStone(o,i,frame){const s=stones.letters[i],d=s.data,n=d.length/7,k=Math.min(Math.max(0,frame-s.from),n-1),a=Math.floor(k),b=Math.min(a+1,n-1),t=k-a,A=a*7,B=b*7;
 o.position.set(lerp(d[A],d[B],t),lerp(d[A+1],d[B+1],t)+binSink(selection[i].gate,frame)*smoothstep(frame-s.from,5,9),lerp(d[A+2],d[B+2],t));
 o.quaternion.copy(qa.set(d[A+3],d[A+4],d[A+5],d[A+6]).normalize()).slerp(qb.set(d[B+3],d[B+4],d[B+5],d[B+6]).normalize(),t);
 const g=smoothstep(frame-s.from,-1,7),e=stoneScale(i);o.scale.set(lerp(1,e[0],g),lerp(1,e[1],g),lerp(1,e[2],g));}
export function binSink(gate,frame){const s=stones.sink[gate-1],f=Math.min(Math.max(0,frame),s.length-1),a=Math.floor(f);return lerp(s[a],s[Math.min(a+1,s.length-1)],f-a);}
export const stoneColors={piedra0:'--poetica-piedra-granito',piedra1:'--poetica-piedra-marmol',piedra2:'--poetica-piedra-pizarra',piedra3:'--poetica-piedra-arenisca',piedra4:'--poetica-piedra-basalto',piedra5:'--poetica-piedra-malaquita'};
export function stoneMaterial(u,noiseGLSL,own,i,floor){
 const kind=stoneKind(i);
 return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...u,...own,stone:u['piedra'+kind],floorY:floor},defines:{KIND:kind},
 vertexShader:`varying vec3 p,e;varying float dep,wy;void main(){vec4 q=modelViewMatrix*vec4(position,1.);dep=-q.z;e=q.xyz;p=position;wy=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*q;}`,
 fragmentShader:noiseGLSL+grano+`uniform vec3 ink,light,dark,paper,stone;uniform float glyph,core,seed,set,near,far,floorY;varying vec3 p,e;varying float dep,wy;
 void main(){
  float d=look(glyph,p.xy).r,k=clamp(d/core,0.,1.);
  float grow=set*1.12-(.60*(1.-k)+.46*noise(vec3(p.xy*62.,p.z*40.+seed*50.)));if(grow<0.&&set<.995)discard;
  vec3 n=normalize(cross(dFdx(e),dFdy(e)));                                    // faceta de cincel
  vec3 q=p+seed*9.;float px=fwidth(p.x)+fwidth(p.y),fine=1.-smoothstep(.003,.008,px),g=noise(q*150.);vec3 c=stone;float gloss=0.;
#if KIND==0
  float a=noise(q*95.),b=noise(q*130.+5.);c=mix(c,ink,smoothstep(.60,.70,a)*.55);c=mix(c,dark,smoothstep(.62,.70,b)*.80);
#elif KIND==1
  float w=noise(q*14.)*2.2+noise(q*33.)*.9,ve=abs(sin(q.x*17.+q.y*11.+w*3.6));c=mix(mix(c,dark,.58),c,smoothstep(.0,.16,ve));c=mix(c,c*.86,noise(q*22.));gloss=.35;
#elif KIND==2
  float l=(q.z*2.6+q.y*.35)*46.+noise(q*26.)*2.6;c*=.84+.30*noise(vec3(l,q.x*22.,3.))+.10*g;c=mix(c,dark,(1.-smoothstep(.0,.09,abs(fract(l*.5)-.5)))*.55*noise(q*30.+4.));
#elif KIND==3
  float l=q.y*30.+q.x*9.+noise(q*16.)*2.;c*=.80+.30*noise(vec3(l*1.7,1.,2.))+.16*sin(l*2.3);c*=.88+.26*g;
#elif KIND==4
  float a=noise(q*78.);c=mix(c,dark,smoothstep(.63,.70,a)*.95);c=mix(c,light,smoothstep(.55,.62,a)*(1.-smoothstep(.62,.66,a))*.7);
#else
  float a=length(q.xy-floor(q.xy*7.+.5)/7.+(noise(q*12.)-.5)*.10)*150.;c*=.70+.46*smoothstep(.1,.9,.5+.5*sin(a))+.12*g;gloss=.35;
#endif
  n=normalize(n+(vec3(g,noise(q*150.+9.),noise(q*150.+17.))-.5)*.30*fine);
  float v=dot(n,normalize(vec3(-.5,.75,1.))),shade=smoothstep(-.35,.85,v);
  c*=.34+1.02*shade;
  c=mix(c,dark,.22);c=mix(c,mix(stone,ink,.35),.16*shade);
  c=mix(c,mix(c,ink,.55),(1.-smoothstep(.001,.008,abs(d)))*.60*shade);         // canto gastado
  c+=ink*gloss*pow(max(v,0.),22.)*.5;
  c*=mix(.50,1.,smoothstep(-.32,.22,wy-floorY));                                 // sombra al fondo del montón
  c=mix(c,ink,(1.-smoothstep(0.,.06,grow))*step(set,.985)*.8);
  gl_FragColor=vec4(mix(c,paper,.25*smoothstep(near,far,dep)),1.);
#include <colorspace_fragment>
}`});}
// Contorno a tinta, como en el resto de la máquina, para que cada piedra se distinga dentro del montón.
export const stoneEdge=u=>new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexShader:`attribute vec3 soft;void main(){vec4 q=modelViewMatrix*vec4(position+soft*.0030,1.);gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 ink,paper;void main(){gl_FragColor=vec4(mix(paper,ink,.72),1.);
#include <colorspace_fragment>
}`});
export function createDust(u){
 const birth=[],from=[],dir=[],tint=[];const c=new THREE.Color();
 const list=stones.impacts;list.forEach(([f,i,x,y,z,J],m)=>{const n=Math.round((5+Math.min(J,4)*3.2)*cantera.polvo);for(let k=0;k<n;k++){const r=q=>h3(m,k,q,3),a=r(1)*6.283,chip=k%4===0?1:0;birth.push(f+r(2)*1.5,chip,r(5),J);from.push(x+(r(6)-.5)*.16,y-.05,z+(r(7)-.5)*.16);const v=(chip?.75:.26)*(.4+r(3))*Math.min(1.4,J/2.4);dir.push(Math.cos(a)*v,(chip?1.5:.42)*(.35+r(4)*.8)*Math.min(1.3,J/2.6),Math.sin(a)*v);tint.push(stoneKind(i));}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(from,3));g.setAttribute('dir',new THREE.Float32BufferAttribute(dir,3));g.setAttribute('b',new THREE.Float32BufferAttribute(birth,4));g.setAttribute('kind',new THREE.Float32BufferAttribute(tint,1));
 const uni={frame:{value:0},px:{value:900}};
 const mesh=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...u,...uni},vertexShader:`attribute vec3 dir;attribute vec4 b;attribute float kind;uniform float frame,px;uniform vec3 piedra0,piedra1,piedra2,piedra3,piedra4,piedra5;varying vec3 c;varying float o,chip,r;
 void main(){float t=(frame-b.x)/30.,life=b.y>.5?.55:1.25;chip=b.y;r=b.z;vec3 q=position;float drag=(1.-exp(-t*3.4))/3.4;q+=b.y>.5?dir*t+vec3(0.,-4.9*t*t,0.):dir*drag*1.6+vec3(0.,.05*t,0.);
  o=t<=0.||t>life?0.:(b.y>.5?1.:.20*smoothstep(0.,.05,t))*(1.-smoothstep(life*.35,life,t));
  c=kind<.5?piedra0:kind<1.5?piedra1:kind<2.5?piedra2:kind<3.5?piedra3:kind<4.5?piedra4:piedra5;vec4 v=modelViewMatrix*vec4(q,1.);
  gl_PointSize=px*projectionMatrix[1][1]*(b.y>.5?.008+.012*b.z:.04+.115*sqrt(max(t,0.)))/-v.z;gl_Position=o<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
 fragmentShader:`uniform vec3 ink;varying vec3 c;varying float o,chip,r;void main(){vec2 w=gl_PointCoord*2.-1.;float a;
  if(chip>.5){float s=r*6.;w=mat2(cos(s),sin(s),-sin(s),cos(s))*w;a=step(abs(w.x)+abs(w.y)*1.5,.9);}
  else{float l=length(w)+.10*sin(atan(w.y,w.x)*5.+r*30.);a=(1.-smoothstep(.1,1.,l))*(.55+.45*smoothstep(.35,.7,abs(fract(l*3.5)-.5)*2.));}
  if(a*o<.01)discard;gl_FragColor=vec4(mix(c,ink,chip>.5?.15:.35),a*o);
#include <colorspace_fragment>
}`}));mesh.frustumCulled=false;mesh.renderOrder=8;
 return {mesh,update(frame,height){uni.frame.value=frame;uni.px.value=height;}};
}
