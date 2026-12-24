import * as THREE from 'three';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {createMachinePath,createBranches,branchStart,radius,letterStream,releaseTime,approachTime,travelTime} from './machine-path.js';
// Sangre de la máquina: corre con las letras por el tubo y por los dos desvíos.
// Vista al microscopio: discos (glóbulos rojos), células con núcleo (blancos), signos de puntuación (plaquetas) y plasma.
export const sangre={discos:300,celulas:16,signos:90,plasma:1500,
 deriva:.010,   // avance propio cuando no hay scroll (fracción de tubo por segundo)
 latido:1.05};  // segundos entre latidos
const SIGNOS=[',',';','!','?','«','&'],FPS=30;
export function createFluid(u,font){
 const path=createMachinePath(),branches=createBranches(path),routes=[path,...branches],W=512,LO=-.05,HI=1.05;
 // Recorridos en una textura: posición y marco local de cada curva, con un tramo recto antes y después.
 const data=new Float32Array(W*9*4),z=new THREE.Vector3(0,0,1);
 routes.forEach((c,r)=>{for(let i=0;i<W;i++){const t=LO+(HI-LO)*i/(W-1),k=Math.min(1,Math.max(0,t)),p=c.getPointAt(k),d=c.getTangentAt(k);p.addScaledVector(d,(t-k)*c.getLength());
  const n=z.clone().cross(d).normalize(),b=d.clone().cross(n);[p,n,b].forEach((v,j)=>data.set([v.x,v.y,v.z,1],((r*3+j)*W+i)*4));}});
 const tex=new THREE.DataTexture(data,W,9,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
 const uni={ruta:{value:tex},front:{value:-1},tail:{value:-1},flow:{value:0},time:{value:0},px:{value:900}};
 const L=path.getLength();
 const lane=`
 uniform highp sampler2D ruta;uniform float front,tail,flow,time;attribute vec4 a;attribute float rt;
 vec3 pick(float row,float t){float x=clamp((t-(${LO.toFixed(3)}))/${(HI-LO).toFixed(3)},0.,1.)*${(W-1).toFixed(1)};int i=int(x);ivec2 q=ivec2(i,int(row+.5));return mix(texelFetch(ruta,q,0).xyz,texelFetch(ruta,ivec2(min(i+1,${W-1}),q.y),0).xyz,x-float(i));}
 float lane(float edge,out vec3 c,out vec3 T){
  float s=fract(a.x+flow*(1.-.16*a.y*a.y))*1.06-.045,f=front-a.w*.05;
  float k=smoothstep(-.045,-.015,s)*(1.-smoothstep(f-.02,f,s))*smoothstep(tail-a.w*.05,tail-a.w*.05+.02,s),row=0.,v=s;
  float bs=rt<1.5?${branchStart[0].toFixed(4)}:${branchStart[1].toFixed(4)},lb=rt<1.5?${(L/branches[0].getLength()).toFixed(4)}:${(L/branches[1].getLength()).toFixed(4)};
  if(rt>.5&&s>bs){row=rt;v=(s-bs)*lb;k*=1.-smoothstep(.97,1.03,v);}else k*=1.-smoothstep(1.,1.012,s);
  float an=a.z+s*5.+time*(.10+.12*a.w)+sin(time*.7+a.w*30.)*.25,ra=a.y*edge*(1.+.05*sin(time*1.3+a.w*40.));
  c=pick(row*3.,v)+(pick(row*3.+1.,v)*cos(an)+pick(row*3.+2.,v)*sin(an))*ra;T=normalize(pick(row*3.,v+.004)-pick(row*3.,v-.004));return k;}
 mat3 turn(vec3 x,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(x.x*x.x*o+c,x.x*x.y*o+x.z*s,x.x*x.z*o-x.y*s,x.x*x.y*o-x.z*s,x.y*x.y*o+c,x.y*x.z*o+x.x*s,x.x*x.z*o+x.y*s,x.y*x.z*o-x.x*s,x.z*x.z*o+c);}
 vec3 axis(float r){return normalize(vec3(sin(r*91.),cos(r*57.),sin(r*33.+1.)));}
`;
 const tone=`uniform vec3 ink,metal,light,dark,paper;uniform float near,far;varying vec3 n,e,l;varying float dep;
 vec3 haze(vec3 c,float k){return mix(c,paper,k*smoothstep(near,far,dep));}`;
 let seed=911;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const group=new THREE.Group(),all={...u,...uni};
 function scatter(geo,n,out){ // out: reparto radial (exponente bajo = más pegado a la pared)
  const g=geo.isInstancedBufferGeometry?geo:new THREE.InstancedBufferGeometry();if(g!==geo){g.index=geo.index;for(const k of ['position','normal','uv'])if(geo.attributes[k])g.setAttribute(k,geo.attributes[k]);}
  const A=new Float32Array(n*4),R=new Float32Array(n);for(let i=0;i<n;i++){A.set([(i+rnd())/n,Math.pow(rnd(),out),rnd()*6.283,rnd()],i*4);const r=rnd();R[i]=r<.14?1:r<.32?2:0;}
  g.setAttribute('a',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('rt',new THREE.InstancedBufferAttribute(R,1));g.instanceCount=n;return g;}
 const add=(geo,mat,order)=>{const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:all,...mat}));m.frustumCulled=false;m.renderOrder=order;group.add(m);};
 // glóbulos rojos: disco bicóncavo
 const prof=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI,r=Math.sin(t),y=Math.cos(t);prof.push(new THREE.Vector2(Math.max(r,1e-3),y*(.17+.55*r*r*(1-.62*r*r))));}
 const solid=(size,edge,spin,base)=>({vertexShader:lane+`varying vec3 n,e,l;varying float dep;
 void main(){vec3 c,T;float k=lane(${edge.toFixed(3)},c,T)*${size.toFixed(3)}*(.82+.36*a.w);mat3 M=turn(axis(a.w),a.w*20.+flow*${(spin*9).toFixed(1)}*(a.w-.5)*6.+time*${spin.toFixed(2)}*(.3+a.w));
  vec4 q=modelViewMatrix*vec4(c+M*position*k,1.);l=position;n=normalize(normalMatrix*(M*normal));e=normalize(-q.xyz);dep=-q.z;gl_Position=k<.002?vec4(2.,2.,2.,1.):projectionMatrix*q;}`,
  fragmentShader:tone+`void main(){float v=smoothstep(-.4,.9,dot(normalize(n),normalize(vec3(-.5,.75,1.)))),f=abs(dot(normalize(n),normalize(e)));${base}
 gl_FragColor=vec4(haze(c,.6),1.);
#include <colorspace_fragment>
}`});
 add(scatter(new THREE.LatheGeometry(prof,16),sangre.discos,.30),solid(.064,.54,.35,`float hole=1.-smoothstep(.15,.62,length(l.xz));vec3 c=mix(mix(dark,metal,.35),mix(metal,light,.55),v);c=mix(c,dark,hole*.55);c=mix(c,ink,(1.-smoothstep(.16,.40,f))*.36);`),1);
 // plaquetas: signos de puntuación extruidos
 for(const ch of SIGNOS){const g=new TextGeometry(ch,{font,size:1,depth:.24,curveSegments:4,bevelEnabled:false});g.computeBoundingBox();const m=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-m.x,-m.y,-m.z);
  add(scatter(g,Math.round(sangre.signos/SIGNOS.length),.35),solid(.105,.52,.5,`vec3 c=mix(mix(light,ink,.18),mix(light,ink,.62),v);`),1);}
 // glóbulos blancos: membrana translúcida que rueda por la pared, con núcleo lobulado
 add(scatter(new THREE.IcosahedronGeometry(1,4),sangre.celulas,.22),{transparent:true,depthWrite:false,vertexShader:lane+`varying vec3 n,e,l;varying float dep;
 void main(){vec3 c,T;float k=lane(.47,c,T)*.122*(.85+.3*a.w);float t=time*.5+a.w*40.;float w=1.+.07*sin(position.x*4.+t)+.06*sin(position.y*5.-t*1.2)+.05*sin(position.z*6.+t*.8);
  mat3 M=turn(axis(a.w),a.w*20.+flow*9.);vec4 q=modelViewMatrix*vec4(c+M*position*w*k,1.);l=position+a.w*7.;n=normalize(normalMatrix*(M*position));e=normalize(-q.xyz);dep=-q.z;gl_Position=k<.002?vec4(2.,2.,2.,1.):projectionMatrix*q;}`,
  fragmentShader:tone+`float b(vec3 p,vec3 o){return length(p-o);}
 void main(){float f=abs(dot(normalize(n),normalize(e)));float rim=1.-smoothstep(.18,.50,f);
 float g=sin(l.x*17.)*sin(l.y*19.)*sin(l.z*15.);float gran=smoothstep(.45,.62,g)*.35;
 float lobes=sin(l.x*3.1)*.5+sin(l.y*3.7+1.)*.5+sin(l.z*2.9)*.4;float nuc=smoothstep(.50,.62,f+lobes*.13)*.62;
 vec3 c=mix(light,ink,clamp(rim+gran+nuc*.35,0.,1.));gl_FragColor=vec4(haze(c,.5),clamp(.16+rim*.72+gran+nuc,0.,.95));
#include <colorspace_fragment>
}`},5);
 // plasma: polvo finísimo, atenuado, que hace visible la corriente
 const n=sangre.plasma,pg=new THREE.BufferGeometry(),pa=new Float32Array(n*4),pr=new Float32Array(n);for(let i=0;i<n;i++){pa.set([rnd(),Math.sqrt(rnd()),rnd()*6.283,rnd()],i*4);const r=rnd();pr[i]=r<.14?1:r<.32?2:0;}
 pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));pg.setAttribute('a',new THREE.BufferAttribute(pa,4));pg.setAttribute('rt',new THREE.BufferAttribute(pr,1));
 const dust=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:all,transparent:true,depthWrite:false,vertexShader:lane+`uniform float px;varying float o;
 void main(){vec3 c,T;float k=lane(.56,c,T);vec4 q=modelViewMatrix*vec4(c,1.);o=k*(.22+.4*a.w);gl_PointSize=max(1.,px*projectionMatrix[1][1]*(.010+.016*a.w)/-q.z);gl_Position=k<.01?vec4(2.,2.,2.,1.):projectionMatrix*q;}`,
  fragmentShader:`uniform vec3 light,ink;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(light,ink,.6),o*(1.-smoothstep(.55,1.,r)));
#include <colorspace_fragment>
}`}));dust.frustumCulled=false;dust.renderOrder=6;group.add(dust);
 // entra con la primera letra y se vacía tras la última
 const first=(releaseTime(0)+approachTime*.5)*FPS,step=1/(travelTime*FPS);
 return {group,uni,width:W,range:[LO,HI],update(frame,time,height){
  const last=(releaseTime(letterStream.length-1)+approachTime)*FPS;uni.front.value=(frame-first)*step-.03;uni.tail.value=(frame-last)*step-.06;
  const beat=(time/sangre.latido)%1,pulse=Math.exp(-beat*7)+.55*Math.exp(-Math.max(0,beat-.28)*9)*(beat>.28?1:0); // «lub-dub»
  uni.flow.value=frame*step+time*sangre.deriva+pulse*.0035;uni.time.value=time;uni.px.value=height;
  group.visible=uni.front.value>-.045&&uni.tail.value<1.06;}};
}
