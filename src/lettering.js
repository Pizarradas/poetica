import * as THREE from 'three';
import {stoneMaterial,stoneStart} from './stones.js';
import {alphabet,glyphSize,glyphDepth,glyphBevel,letterStream,selection,releaseTime,approachTime,travelTime,branchStart} from './machine-path.js';
import {metalGLSL} from './final.js';
import {nobleKind} from './noble-types.js';
// La letra tiene estados. Entra como humo grabado (curvas de nivel y zarcillos), cada filtro la condensa
// —primero cuaja el eje del trazo, como un hueso— y al salir del tubo es una letra maciza tallada a bisel.
// La silueta es la de «Ruido y Verso» (carpeta tipografia/), la misma que usa la simulación: si cambia la fuente, npm run fonts y npm run bake.
export const letra={
 filtro1:.34,filtro2:.24, // cuánto condensa cada filtro (0–1)
 tramoFinal:.24,          // cuánto cuaja en el último tramo; el resto, al salir
 humo:1,                  // intensidad del estado etéreo
 mirada:.80,              // cuánto se vuelve hacia la cámara mientras es humo
 tamano:1.18,             // tamaño de la letra de humo; al cuajar vuelve a 1
 zarcillos:1              // longitud de los trazos caligráficos (0 = sin zarcillos)
};
const COLS=8,PX=192,CELL=glyphSize*2.3,FAR=-.05;
const ss=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);
// Atlas por letra: distancia al contorno, distancia al zarcillo y posición a lo largo de él.
async function atlas(font,hueco){
 const ROWS=Math.ceil(alphabet.length/COLS);
 const w=COLS*PX,h=ROWS*PX,data=new Uint16Array(w*h*4),half=THREE.DataUtils.toHalfFloat,core=[],empty=half(FAR);
 for(let i=0;i<data.length;i+=4){data[i]=data[i+1]=empty;}
 for(const [n,ch] of [...alphabet].entries()){await hueco();
  const segs=[],pts=[];for(const s of font.generateShapes(ch,glyphSize)){const e=s.extractPoints(8);for(const c of [e.shape,...e.holes])for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];if(a.distanceToSquared(b)<1e-12)continue;segs.push([a.x,a.y,b.x,b.y]);pts.push(a);}}
  const box=new THREE.Box2().setFromPoints(pts),m=box.getCenter(new THREE.Vector2()),ox=(n%COLS)*PX,oy=Math.floor(n/COLS)*PX,at=v=>(v/CELL+.5)*PX-.5,un=i=>((i+.5)/PX-.5)*CELL;
  const hx=(box.max.x-box.min.x)/2,hy=(box.max.y-box.min.y)/2,x0=Math.max(0,Math.floor(at(-hx+FAR))),x1=Math.min(PX-1,Math.ceil(at(hx-FAR))),y0=Math.max(0,Math.floor(at(-hy+FAR))),y1=Math.min(PX-1,Math.ceil(at(hy-FAR)));let top=0;
  // Cada trazo salpica solo los píxeles a los que llega su distancia; dentro o fuera se decide fila a fila.
  const best=new Float32Array(PX*PX).fill(FAR*FAR),uno=CELL/PX;
  for(const [ax,ay,bx,by] of segs){const ex=bx-ax,ey=by-ay,L=1/(ex*ex+ey*ey),i0=Math.max(x0,Math.floor(at(Math.min(ax,bx)-m.x+FAR))),i1=Math.min(x1,Math.ceil(at(Math.max(ax,bx)-m.x-FAR))),j0=Math.max(y0,Math.floor(at(Math.min(ay,by)-m.y+FAR))),j1=Math.min(y1,Math.ceil(at(Math.max(ay,by)-m.y-FAR)));
   for(let j=j0;j<=j1;j++){const py=un(j)+m.y-ay;for(let i=i0,px=un(i0)+m.x-ax,z=j*PX+i0;i<=i1;i++,px+=uno,z++){let t=(px*ex+py*ey)*L;t=t<0?0:t>1?1:t;const dx=px-t*ex,dy=py-t*ey,d=dx*dx+dy*dy;if(d<best[z])best[z]=d;}}}
  for(let j=y0;j<=y1;j++){const y=un(j)+m.y,cruces=[];for(const [ax,ay,bx,by] of segs)if((ay>y)!==(by>y))cruces.push(ax+(y-ay)/(by-ay)*(bx-ax));cruces.sort((a,b)=>a-b);
   for(let i=x0,c=0;i<=x1;i++){const x=un(i)+m.x;while(c<cruces.length&&cruces[c]<=x)c++;const d=Math.sqrt(best[j*PX+i])*((cruces.length-c)%2?1:-1);if(d>top)top=d;data[((oy+j)*w+ox+i)*4]=half(d);}}
  core.push(top);
  // Zarcillos: espirales de curvatura creciente que nacen de los extremos del trazo.
  const flour=new Float32Array(PX*PX).fill(FAR),along=new Float32Array(PX*PX);
  [[-.7,-1,Math.PI,1],[.7,1,0,1],[1,-.8,-.15,n%2?1:-1]].forEach(([dx,dy,heading,turn],k)=>{
   if(k===2&&n%3===0)return;
   const p=pts.reduce((a,b)=>b.x*dx+b.y*dy>a.x*dx+a.y*dy?b:a);let x=p.x-m.x,y=p.y-m.y;
   const L=(k===2?.17:.27)+.05*((n*7+k*5)%4)/3,N=180,spin=4.6+1.7*((n*5+k*3)%5)/4;
   for(let i=0;i<=N;i++){const t=i/N,a=heading-turn*.35+turn*(t*.7+t*t*t*spin),r=t>.965?.0085:.0068*(1-t*.72)*Math.min(1,.5+t*6);
    x+=Math.cos(a)*L/N;y+=Math.sin(a)*L/N;const cx=at(x),cy=at(y),q=7;
    for(let v=Math.max(0,Math.floor(cy-q));v<=Math.min(PX-1,cy+q);v++)for(let s=Math.max(0,Math.floor(cx-q));s<=Math.min(PX-1,cx+q);s++){const d=r-Math.hypot(s-cx,v-cy)*CELL/PX,z=v*PX+s;if(d>flour[z]){flour[z]=d;along[z]=t;}}}});
  for(let j=0;j<PX;j++)for(let i=0;i<PX;i++){const z=((oy+j)*w+ox+i)*4;data[z+1]=half(flour[j*PX+i]);data[z+2]=half(along[j*PX+i]);}
 }
 const tex=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,THREE.HalfFloatType);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;return {tex,core,filas:ROWS};
}
const common=`
precision highp sampler3D;uniform sampler2D atlas;uniform sampler3D azar;uniform float filas;
vec4 look(float g,vec2 p){vec2 q=clamp(p/${CELL.toFixed(5)}+.5,.006,.994);return texture2D(atlas,(vec2(mod(g,${COLS}.),floor(g/${COLS}.))+q)/vec2(${COLS}.,filas));}
// Ruido de valores: la tabla de azar está en una textura y la gráfica hace la mezcla. Cuatro ruidos distintos en una lectura.
vec4 noise4(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(azar,(i+f+.5)/32.);}
float noise(vec3 x){return noise4(x).r;}
`;
const azar=(()=>{const d=new Uint8Array(32*32*32*4);let s=90210;for(let i=0;i<d.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;d[i]=s>>>24;}
 const t=new THREE.Data3DTexture(d,32,32,32);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t;})();
export async function createLettering(v,font,routes,floors,hueco=()=>{}){
 const {tex,core,filas}=await atlas(font,hueco),u={...v,filas:{value:filas},azar:{value:azar}},time={value:0},ids=letterStream.map(c=>alphabet.indexOf(c));
 // Estado sólido: cuaja desde el eje del trazo; caras talladas en dos planos con trama de buril.
 const solids=letterStream.map((c,i)=>selection[i].gate?stoneMaterial(u,common,{atlas:{value:tex},glyph:{value:ids[i]},core:{value:core[ids[i]]},seed:{value:i*.618%1},set:{value:0},flat_:{value:0}},i,floors[selection[i].gate-1]):new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...u,atlas:{value:tex},type:{value:3},glyph:{value:ids[i]},core:{value:core[ids[i]]},seed:{value:i*.618%1},set:{value:0},flat_:{value:0},oro:{value:0},calor:{value:0},noble:u['noble'+nobleKind(i)],time},
 vertexShader:`uniform float calor,seed;varying vec3 n,p,ln,ep;varying float dep;void main(){vec3 P=position+calor*.011*vec3(sin(position.y*52.+seed*40.),sin(position.x*47.+seed*20.),0.); // al fundirse, la letra pierde el pulso
  vec4 q=modelViewMatrix*vec4(P,1.);ep=-q.xyz;dep=-q.z;p=position;ln=normal;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,
 fragmentShader:common+`uniform mat3 normalMatrix;uniform vec3 ink,light,dark,paper,metal,noble,tintaA,tintaC,tintaFinal,tintaPoso;uniform float glyph,core,seed,set,flat_,near,far,oro,calor,time;varying vec3 n,p,ln,ep;varying float dep;${metalGLSL}
 void main(){
  float d=look(glyph,p.xy).r,k=clamp(d/core,0.,1.);
  float grow=set*1.12-(.60*(1.-k)+.46*noise(vec3(p.xy*62.,p.z*40.+seed*50.)));
  if(grow<0.)discard;
  float e=.0022;vec2 g=vec2(look(glyph,p.xy+vec2(e,0.)).r-look(glyph,p.xy-vec2(e,0.)).r,look(glyph,p.xy+vec2(0.,e)).r-look(glyph,p.xy-vec2(0.,e)).r)/(2.*e);
  float face=smoothstep(.72,.97,abs(normalize(ln).z)),px=fwidth(p.x)+fwidth(p.y);
  vec3 L=normalize(vec3(-.5,.75,1.)),cut=normalize(normalMatrix*vec3(-g*1.15,sign(p.z)*1.));if(cut.z<0.)cut=-cut;
  float v=dot(cut,L),shade=smoothstep(.05,.92,v);
  vec3 front=mix(mix(dark,light,.62),ink,shade);
  float fine=1.-smoothstep(.0025,.0065,px);
  float line=smoothstep(.45,.62,abs(fract((p.x*.8+p.y)*95.)-.5)*2.);front=mix(front,dark,line*(1.-shade)*.55*fine);
  front=mix(front,ink,(1.-smoothstep(.0025,.0050,d))*.9);                                   // canto vivo
  front=mix(front,dark,(1.-smoothstep(.0008,.0022,abs(d-.0072)))*.55*fine);                 // filete grabado
  float sv=smoothstep(-.4,.75,dot(normalize(n)*(gl_FrontFacing?1.:-1.),L));
  vec3 side=mix(mix(light,dark,.35),mix(light,ink,.45),sv);
  front=mix(front,mix(ink,light,.10),flat_);
  vec3 c=mix(side,front,face);
  // Metal precioso: cara tallada a bisel que refleja; en el crisol se pone al rojo, y luego al blanco.
  if(oro>.5){vec3 vv=normalize(ep),q=mix(normalize(n)*(gl_FrontFacing?1.:-1.),cut,face*.75);c=metalDe(normalize(q),vv,noble);c=mix(c,c*.35,(1.-smoothstep(.0008,.0030,abs(d-.0072)))*.6*fine*face);float lu=dot(normalize(q),normalize(vec3(-.5,.75,1.)))*.5+.5;c=mix(c,brasaDe(clamp(calor*(.38+.55*lu*lu+.18*k),0.,1.))*(.55+.6*lu),smoothstep(0.,.45,calor)*.94);}
  c=mix(c,ink,(1.-smoothstep(0.,.05,grow))*(1.-flat_)*step(set,.985));          // frente de cuajado
  gl_FragColor=vec4(mix(c,paper,.25*smoothstep(near,far,dep)),1.);
#include <colorspace_fragment>
}`}));
 // Estado etéreo: tres láminas de humo por letra, en una sola llamada de dibujo.
 const q=new THREE.PlaneGeometry(CELL,CELL),pos=[],uv=[],lay=[],idx=[];[0,-1,1].forEach((z,l)=>{for(let i=0;i<4;i++){pos.push(q.attributes.position.getX(i),q.attributes.position.getY(i),z*glyphDepth*.75);lay.push(z);}for(const a of q.index.array)idx.push(a+l*4);});
 const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('lay',new THREE.Float32BufferAttribute(lay,1));
 const N=letterStream.length,info=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),mid=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),dir=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);
 for(const a of [info,mid,dir])a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('info',info);g.setAttribute('mid',mid);g.setAttribute('dir',dir);
 const mesh=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...u,atlas:{value:tex},time},
 vertexShader:`attribute vec4 info,mid;attribute vec3 dir;attribute float lay;varying vec2 p;varying vec4 k;varying float z,dep;varying vec4 c;varying vec3 T,w;
 void main(){vec4 a=instanceMatrix*vec4(position,1.);vec4 v=modelViewMatrix*a;p=position.xy;k=info;z=lay;c=mid;T=dir;w=a.xyz;dep=-v.z;gl_Position=info.w<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
 fragmentShader:common+`uniform vec3 ink,light,paper;uniform float time,near,far;varying vec2 p;varying vec4 k;varying float z,dep;varying vec4 c;varying vec3 T,w;
 void main(){
  float s=k.z,free=1.-s,seed=k.y*40.+z*3.,t=time*.35,body=0.;
  if(c.w>.5){vec3 r=w-c.xyz;r-=T*dot(r,T);if(dot(r,r)>.3661)discard;}
  vec2 warp=noise4(vec3(p*13.,t+seed)).xy-.5;
  vec2 fine=noise4(vec3(p*34.,t*1.6+seed)).zw-.5;
  float amp=free*(z==0.?1.:2.1);vec2 q=p+(warp*.030+fine*.007)*amp;
  float d=look(k.x,q).r,px=max(fwidth(d),.0006),o=0.;
  float in_=smoothstep(-px,px,d);
  if(z==0.){
   float fade=1.-smoothstep(.0035,.0080,px);
   float rings=1.-smoothstep(.10,.34,abs(fract(d*120.-time*.12+k.y)-.5)*2.);
   body=in_;o=in_*(.12+.46*rings*fade+.16*(1.-fade));                                 // cuerpo: curvas de nivel que fluyen
   o=max(o,(1.-smoothstep(px*.6,px*2.,abs(d)))*(.88+.24*warp.x));             // contorno
   vec4 f=look(k.x,p+(warp*.034+fine*.004)*free);float reach=${letra.zarcillos.toFixed(2)}*(1.-smoothstep(.1,.75,s));
   float fx=max(fwidth(f.g),.0006),th=smoothstep(-fx,fx,f.g)*(1.-smoothstep(reach-.12,reach,f.b))*step(d,.002);
   o=max(o,th*mix(.80,.42,c.w)*(1.-.4*f.b));                                                 // zarcillos
  }else{
   float m=noise(vec3(p*24.+z*5.,t*1.3+seed));
   o=in_*.10+smoothstep(-.034,-.002,d)*(1.-in_)*(1.-smoothstep(.09,.30,abs(fract(d*85.+time*.10+m*1.3)-.5)*2.))*mix(.34,.13,c.w)*smoothstep(.34,.72,m);  // volutas
  }
  float keep=1.;if(c.w>.5){vec3 r=w-c.xyz;r-=T*dot(r,T);keep=1.-smoothstep(.555,.605,length(r));}           // el vidrio las contiene
  float all=keep*k.w*(1.-smoothstep(.70,1.,s))*${letra.humo.toFixed(2)}*(1.-.30*smoothstep(near,far,dep));o*=all;float A=max(o,body*.80*all);if(A<.01)discard;   // el cuerpo oculta lo que queda detrás, como en un grabado
  gl_FragColor=vec4(mix(paper,mix(light,ink,z==0.?.86:.55),clamp(o/A,0.,1.)),min(A,1.));
#include <colorspace_fragment>
}`}),N);mesh.frustumCulled=false;mesh.renderOrder=-1;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 // Eje del tubo más cercano: evita que el humo asome fuera del vidrio.
 const axis=routes.map((r,j)=>{const n=j?70:180;return Array.from({length:n+1},(_,i)=>({p:r.getPointAt(i/n),t:r.getTangentAt(i/n)}))});
 const largo=routes.map(r=>r.getLength());
 const off=new THREE.Vector3(),look=new THREE.Quaternion(),roll=new THREE.Quaternion(),zed=new THREE.Vector3(0,0,1);
 function state(i,frame,clip){const {gate}=selection[i],a=(frame/clip.fps-releaseTime(i)-approachTime)/travelTime,out=frame-clip.exits[i].frame,f1=letra.filtro1*ss(a,branchStart[0]+.03,branchStart[0]+.12);
  if(gate){const s=gate===1?0:f1;return s+(1-s)*ss(frame-stoneStart(i),-13,1);} // se petrifica justo antes de caer
  const f2=letra.filtro2*ss(a,branchStart[1]+.03,branchStart[1]+.12),f3=letra.tramoFinal*ss(a,.74,.98);
  return f1+f2+f3+(1-f1-f2-f3)*ss(out,-3,16);}
 return {mesh,solids,soltar(){tex.dispose();g.dispose();mesh.material.dispose();mesh.dispose();for(const m of solids)m.dispose();},update(letters,frame,clip,now,camera){time.value=now;
  // De lejos a cerca: las letras próximas tapan a las de detrás.
  for(const l of letters)l.far=l.o.position.distanceToSquared(camera.position);
  [...letters].sort((a,b)=>b.far-a.far).forEach((l,n)=>{const {o,i}=l,s=state(i,frame,clip),m=solids[i].uniforms,k=n*4,smoke=o.visible&&s<.999;
   m.set.value=s;m.flat_.value=1-ss(o.scale.x,.3,.7);o.material.visible=s>.03;for(const x of o.children)x.visible=s>.97;
   info.array[k]=ids[i];info.array[k+1]=m.seed.value;info.array[k+2]=s;info.array[k+3]=smoke?1:0;
   l.tubo=null;if(!smoke)return;
   const airy=1-ss(s,.05,.95);look.copy(camera.quaternion).multiply(roll.setFromAxisAngle(zed,Math.sin(i*2.4+now*.25)*.45));o.quaternion.slerp(look,airy*letra.mirada);o.scale.multiplyScalar(1+(letra.tamano-1)*airy);
   o.updateMatrix();mesh.setMatrixAt(n,o.matrix);
   let best=1e9,hit=null,row=0,at=0;for(const j of selection[i].gate?[0,selection[i].gate]:[0]){const A=axis[j];for(let v=0;v<A.length;v++){const d=A[v].p.distanceToSquared(o.position);if(d<best){best=d;hit=A[v];row=j;at=v;}}}
   const end=at===0||at===axis[row].length-1;
   const outside=end&&Math.abs(off.copy(o.position).sub(hit.p).dot(hit.t))>.04;
   hit.p.toArray(mid.array,k);mid.array[k+3]=outside?0:1;
   if(!outside)l.tubo={row,v:at/(axis[row].length-1)+off.copy(o.position).sub(hit.p).dot(hit.t)/largo[row],peso:1};hit.t.toArray(dir.array,n*3);});
  mesh.instanceMatrix.needsUpdate=info.needsUpdate=mid.needsUpdate=dir.needsUpdate=true;}};
}
