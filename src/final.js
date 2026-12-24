import * as THREE from 'three';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {Font} from 'three/addons/loaders/FontLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {marcar} from './sketch.js';
import {crisol as K,perfil,nobleKind,nobleScale} from './noble-types.js';
import {nobles} from './poema.js';
import {final,segundo} from './partitura.js';
import {createPliego} from './pliego.js';
// Final: la fundición. Las letras elegidas salen del fuelle hechas de oro, plata, oro rosa y platino, se amontonan en un
// crisol de cuarzo y se funden. La criba reparte el metal en treinta hilos que bajan por un arpa de alambres; la garganta la
// retuerce, como quien escurre un paño, y abajo sale un solo chorro de oro. Llena una lingotera; el lingote cae en un cofre, que se cierra.
// A través de la tapa de vidrio se ve cómo el oro se deshace en luz; al abrirse sube un pliego de papel con el poema.
// Todo es función de p; en el desenlace, p avanza en segundos (partitura.js). El tiempo solo mueve reflejos, chispas y colada.
export const obra={
 fundir:[.866,.904],   // tramo (p) en que se funden las letras
 // Primer acto, en segundos desde que empieza la colada:
 tuerce:[0,1.15],      // la garganta gira y retuerce el arpa
 hilos:[.18,.85],      // los hilos bajan por los alambres
 vaciar:[.25,3.15],    // baja el nivel del crisol
 chorro:[.95,3.62],    // nace y se corta el chorro único
 colar:[1.05,3.65],    // se llena la lingotera
 gota:3.86,            // se desprende la última gota
 enfriar:[3.9,6.2],    // el lingote pasa del blanco al rojo
 mandibulas:[5.3,5.7], // se abre la lingotera
 caer:5.44,            // se suelta el lingote; la caída es la de un peso real
 cerrar:[6.65,7.25],   // baja la tapa
 // Segundo acto, en segundos desde que empieza la apertura:
 disolver:[.10,1.75],  // el lingote se deshace en luz detrás del vidrio
 volante:[1.15,1.85],  // gira la corona del cierre
 abrir:[1.75,3.05],    // sube la tapa
 papel:[2.35,4.65],    // sube el pliego
 escribir:[3.75,6.0],  // el poema aparece en oro líquido
 secar:1.15,           // segundos que tarda cada verso en volverse tinta
 eco:[5.2,6.9],        // responden los versos del domo
 aura:1,chispas:1
};
const {smoothstep:ss,lerp,clamp}=THREE.MathUtils,qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
const A2=final.lingote,desde2=(s,[a,b])=>ss(s,A2+a,A2+b);
export const nobleColors={noble0:'--poetica-noble-oro',noble1:'--poetica-noble-plata',noble2:'--poetica-noble-rosa',noble3:'--poetica-noble-platino'};
const N0=y=>K.c[1]+y;
// Metal pulido: refleja un estudio imaginario (cielo claro, horizonte oscuro, una ventana a un lado).
export const metalGLSL=`
vec3 metalDe(vec3 n,vec3 v,vec3 t){vec3 r=reflect(-v,n);float h=r.y;
 float b=.16+.70*smoothstep(-.34,.26,h)*(1.-.55*smoothstep(.50,.95,h))+.60*smoothstep(.40,.50,h)*(1.-smoothstep(.62,.74,h));
 b+=.42*smoothstep(-.62,-.50,r.x)*(1.-smoothstep(-.34,-.24,r.x))+.20*smoothstep(-.35,-.8,h);
 float f=pow(1.-clamp(dot(n,v),0.,1.),3.);return mix(t*(.06+1.02*b),ink,clamp(smoothstep(.80,1.35,b)*.75+f*.35,0.,1.));}
vec3 brasaDe(float h){return mix(mix(tintaA*.55,tintaC*1.15,smoothstep(.10,.55,h)),mix(tintaFinal,ink,smoothstep(.75,1.,h))*1.1,smoothstep(.45,.85,h));}
`;
const ruido=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
export const nobleFirst=(i,o)=>{const d=nobles.letters[i].data;o.position.set(d[0],d[1],d[2]);o.quaternion.set(d[3],d[4],d[5],d[6]).normalize();};
const azar=i=>(i*.61803)%1;
// Pose de una letra de metal: caída horneada y, después, se hunde en la colada. Devuelve cuánto arde.
export function poseNoble(o,i,frame,p,drop){const s=nobles.letters[i],d=s.data,n=d.length/7,k=clamp(frame-s.from,0,n-1),a=Math.floor(k),b=Math.min(a+1,n-1),t=k-a,A=a*7,B=b*7,[f0,f1]=obra.fundir,w=f1-f0;
 const hot=ss(p,f0+azar(i)*w*.35,f0+w*(.40+azar(i)*.35)),sink=ss(p,f0+w*(.30+azar(i)*.25),f0+w*(.80+azar(i)*.2)),y=lerp(d[A+1],d[B+1],t);
 o.position.set(lerp(d[A],d[B],t),lerp(y,N0(.10),sink)-drop,lerp(d[A+2],d[B+2],t));
 o.position.x=lerp(o.position.x,K.c[0],sink*.4);o.position.z=lerp(o.position.z,K.c[2],sink*.4);const m=1-.9*sink; // mengua al hundirse: nunca toca el fondo
 o.quaternion.copy(qa.set(d[A+3],d[A+4],d[A+5],d[A+6]).normalize()).slerp(qb.set(d[B+3],d[B+4],d[B+5],d[B+6]).normalize(),t);
 o.scale.set(nobleScale[0]*m,nobleScale[1]*m,nobleScale[2]*m);o.visible=sink<.999;return hot;}
export const eco=p=>desde2(segundo(p),obra.eco);
// Cuánto lleva escrito cada verso (0–1); se solapan para que la luz no se detenga.
const turno=n=>.66/Math.max(1,n-1),avance=(r,s,n)=>{const [a,b]=obra.escribir,w=b-a,at=A2+a+r*w*turno(n);return clamp((s-at)/(w*.34),0,1);};
export function createFinal(u,{font,solid,metal,glass,software,machine,ink}){
 const group=new THREE.Group(),base=new THREE.Group();group.add(base);base.position.set(K.c[0],K.c[1],K.c[2]);
 const uni={time:{value:0},nivel:{value:0},calor:{value:0},luz:{value:0},tuerce:{value:0},giro:{value:0},hoyo:{value:0},golpe:{value:0}};
 // — Crisol —
 const add=(g,m=metal,edges=false,fine=false)=>{if(m===metal)marcar(g,'crisol');const o=new THREE.Mesh(g,m);base.add(o);return m===metal?solid(o,edges,fine):o;};
 const lathe=(pts,seg=64)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);
 const wall=[];for(let j=0;j<=18;j++){const y=j/18*K.alto;wall.push([perfil(y)+.012,y]);}
 const ring=(r,y,t,h)=>lathe([[r-t,y-h],[r+t,y-h],[r+t+.008,y-h+.01],[r+t+.008,y+h-.01],[r+t,y+h],[r-t,y+h],[r-t,y-h]],72);
 add(ring(K.boca+.02,K.alto,.028,.030));add(ring(perfil(.10)+.03,.10,.018,.018),metal,false,true);
 // Filtro: un disco con agujeros por los que cae la colada.
 const disk=new THREE.Shape().absarc(0,0,K.fondo+.05,0,Math.PI*2),holes=[];for(const [r,n,o] of [[0,1,0],[.12,6,0],[.235,12,.26],[.335,18,0]])for(let i=0;i<n;i++){const a=o+i/n*Math.PI*2;holes.push([Math.cos(a)*r,Math.sin(a)*r]);const h=new THREE.Path();h.absarc(holes.at(-1)[0],holes.at(-1)[1],.024,0,Math.PI*2);disk.holes.push(h);}
 const plate=new THREE.ExtrudeGeometry(disk,{depth:.035,bevelEnabled:false,curveSegments:40});plate.rotateX(Math.PI/2);plate.translate(0,.0,0);add(plate,metal,true,true);
 add(lathe([[K.fondo-.03,-.035],[K.fondo+.07,-.035],[K.fondo+.085,-.02],[K.fondo+.085,.03],[K.fondo+.04,.05],[K.fondo+.02,.02],[K.fondo-.03,-.035]],72));
 // Suspensión: aro en la boca del fuelle y tres tirantes, como un incensario.
 const top=1.21,neck=.37;add(ring(neck,top,.045,.045));
 for(let i=0;i<3;i++){const a=.95+i/3*Math.PI*2,c=Math.cos(a),s=Math.sin(a),curve=new THREE.CatmullRomCurve3([[neck+.03,top],[neck+.20,top-.10],[K.boca+.10,K.alto+.22],[K.boca+.045,K.alto],[perfil(.34)+.05,.34],[perfil(.10)+.04,.10],[K.fondo+.05,-.01]].map(([r,y])=>new THREE.Vector3(c*r,y,s*r)));
  add(new THREE.TubeGeometry(curve,48,.020,10,false),metal,false,true);
  const knob=new THREE.SphereGeometry(.05,18,12);knob.translate(c*(K.boca+.06),K.alto,s*(K.boca+.06));add(knob,metal,false,true);}
 if(!software){const q=add(lathe(wall,72),glass);q.renderOrder=12;}
 // — Arpa: un alambre por agujero, de la criba a la garganta. La garganta dentada gira y la retuerce —
 const Y1=-.02,Y2=-.655,R2=.072,garganta=new THREE.Group();base.add(garganta);
 {const T=18,sh=new THREE.Shape();for(let i=0;i<T*4;i++){const a=i/(T*4)*Math.PI*2,r=i%4===1||i%4===2?.192:.164;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
  const ho=new THREE.Path();ho.absarc(0,0,.092,0,Math.PI*2);sh.holes.push(ho);const g=new THREE.ExtrudeGeometry(sh,{depth:.036,bevelEnabled:false,curveSegments:24});g.rotateX(Math.PI/2);g.translate(0,Y2+.012,0);garganta.add(add(g,metal,true,true));
  garganta.add(add(lathe([[.088,Y2-.03],[.118,Y2-.03],[.118,Y2+.034],[.106,Y2+.044],[.088,Y2+.044],[.088,Y2-.03]],40),metal,false,true));}
 add(lathe([[.100,Y2-.034],[.176,Y2-.034],[.184,Y2-.044],[.184,Y2-.078],[.176,Y2-.088],[.112,Y2-.088],[.074,Y2-.150],[.056,Y2-.150],[.090,Y2-.080],[.100,Y2-.034]].reverse(),48),metal,false,true); // cojinete y boquilla
 for(const x of [-1,1])for(const z of [-1,1]){const A=new THREE.Vector3(x*.155,Y2-.060,z*.097),B=new THREE.Vector3(x*.80,Y2-.065,z*.50);add(new THREE.TubeGeometry(new THREE.LineCurve3(A,B),1,.013,10,false),metal,false,true);}
 const agujeros=holes.slice(7).map(([x,y],i)=>({a:Math.atan2(y,x),r:Math.hypot(x,y),i})),ARPA=`uniform float tuerce;vec3 alambre(float a,float r,float t){return mix(vec3(cos(a)*r,${Y1.toFixed(3)},sin(a)*r),vec3(cos(a+tuerce)*${R2.toFixed(3)},${Y2.toFixed(3)},sin(a+tuerce)*${R2.toFixed(3)}),t);}`;
 let hilos,chorro,gota;
 if(!software){
  // Los alambres: trazo de pluma, una línea recta cada uno. Al girar la garganta dibujan un hiperboloide.
  const at=[];for(const h of agujeros)at.push(h.a,h.r,0,h.a,h.r,1);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(at,3));
  const cuerdas=new THREE.LineSegments(lg,new THREE.ShaderMaterial({transparent:true,uniforms:{...u,...uni},vertexShader:ARPA+`varying float t;void main(){t=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(alambre(position.x,position.y,t),1.);}`,fragmentShader:`uniform vec3 ink;varying float t;void main(){gl_FragColor=vec4(ink,mix(.42,.72,t));
#include <colorspace_fragment>
}`}));cuerdas.frustumCulled=false;base.add(cuerdas);
  // Los hilos: cada uno con su metal; se vuelven oro al bajar. Corren en cuentas, como el agua por un hilo de lana.
  const SEG=26,pos=[],dat=[],ix=[];agujeros.forEach((h,n)=>{for(let j=0;j<=SEG;j++)for(const l of [-1,1]){pos.push(h.a,h.r,j/SEG);dat.push(l,(n*.61803)%1,nobleKind(n*7+3));}
   const b=n*(SEG+1)*2;for(let j=0;j<SEG;j++){const k=b+j*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}});
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));hg.setAttribute('dat',new THREE.Float32BufferAttribute(dat,3));hg.setIndex(ix);
  hilos=new THREE.Mesh(hg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...u,...uni,corte:{value:new THREE.Vector2()}},vertexShader:ARPA+`attribute vec3 dat;uniform vec2 corte;varying float a,t,s,o;varying vec3 tin;uniform vec3 noble0,noble1,noble2,noble3;
void main(){t=position.z;a=dat.x;s=dat.y;tin=dat.z<.5?noble0:dat.z<1.5?noble1:dat.z<2.5?noble2:noble3;
 vec4 p=modelViewMatrix*vec4(alambre(position.x,position.y,t),1.),d=modelViewMatrix*vec4(alambre(position.x,position.y,t+.02),1.);vec2 k=normalize(d.xy-p.xy+vec2(0.,-1e-5));
 float ini=corte.x*1.35-s*.35,fin=corte.y*1.35-s*.35;o=step(ini,t)*step(t,fin)*step(.001,corte.y);p.xy+=vec2(-k.y,k.x)*a*.030;p.z+=.004;gl_Position=projectionMatrix*p;}`,fragmentShader:`
uniform vec3 ink,noble0,tintaA,tintaC,tintaFinal,tintaPoso;uniform float time;varying float a,t,s,o;varying vec3 tin;${metalGLSL}
void main(){if(o<.5)discard;float f=fract(t*(2.2+s)-time*(1.5+.5*s)+s*7.),cu=smoothstep(.0,.62,f)*(1.-smoothstep(.72,.95,f)),w=.11+.25*cu,r=abs(a)/w,px=fwidth(a)/w,core=1.-smoothstep(1.-px,1.+px,r),halo=pow(max(1.-abs(a),0.),2.6)*(.16+.26*cu);
 vec3 n=normalize(vec3(a/w*.95,.35,sqrt(max(1.-r*r,.02)))),c=metalDe(n,vec3(0.,0.,1.),mix(tin,noble0,smoothstep(.15,.75,t)));c=mix(c,mix(tintaC,tintaFinal,.10+.55*cu),.62);
 gl_FragColor=vec4(mix(tintaC,c,core),max(core,halo));
#include <colorspace_fragment>
}`}));hilos.frustumCulled=false;hilos.renderOrder=6;base.add(hilos);
  // El chorro: sale trenzado de la garganta y se alisa al caer. Es la voz.
  const oroGLSL=`uniform vec3 ink,noble0,tintaA,tintaC,tintaFinal,tintaPoso;uniform float time;varying vec3 n,e;varying float k;${metalGLSL}
void main(){vec3 v=normalize(e),m=normalize(n);float f=clamp(dot(m,v),0.,1.);vec3 c=mix(metalDe(m,v,noble0),brasaDe(.60+.34*f),.44);c+=tintaFinal*pow(f,6.)*.22;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
  chorro=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,36,56,true),new THREE.ShaderMaterial({uniforms:{...u,...uni,corte:{value:new THREE.Vector2()},hasta:{value:-1.3}},vertexShader:`uniform vec2 corte;uniform float hasta,time;varying vec3 n,e;varying float k;
float radio(float a,float k){float z=1.-smoothstep(0.,.85,k);return (.047-.014*sqrt(k)+.0022*sin(k*26.-time*15.))*(1.+.24*z*cos(3.*a+k*11.-time*5.))+.055*smoothstep(.955,1.,k)*step(.995,corte.y);}
void main(){k=mix(corte.x,corte.y,1.-uv.y);float a=uv.x*6.28319,r=radio(a,k),d=(radio(a+.05,k)-r)/.05,cap=min(smoothstep(0.,.05,uv.y+step(.995,corte.y)),smoothstep(0.,.05,1.-uv.y+step(corte.x,.005)));r*=sqrt(cap);
 vec3 R=vec3(cos(a),0.,sin(a)),T=vec3(-sin(a),0.,cos(a));n=normalMatrix*normalize(R*max(r,.004)-T*d+vec3(0.,.004,0.));vec4 v=modelViewMatrix*vec4(R.x*r,mix(${(Y2-.135).toFixed(3)},hasta,k),R.z*r,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}`,fragmentShader:oroGLSL}));chorro.frustumCulled=false;chorro.material.side=THREE.DoubleSide;base.add(chorro);
  // La última gota: la misma con que acaban las letras.
  const dg=lathe(Array.from({length:22},(_,j)=>{const q=j/21,a=q*Math.PI;return [Math.max(.0001,.044*Math.sin(a)*Math.pow(Math.sin(a/2),1.15)),.052*Math.cos(a)+(q<.4?.05*(1-q/.4)**2:0)];}).reverse(),28);dg.computeVertexNormals();
  gota=new THREE.Mesh(dg,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...u,...uni},vertexShader:`varying vec3 n,e;varying float k;void main(){k=0.;n=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}`,fragmentShader:oroGLSL}));gota.visible=false;base.add(gota);
 }
 // — Colada dentro del crisol —
 // Metal líquido: un espejo que ondula, con el rojo por debajo. Los cuatro metales se enroscan en vetas y acaban siendo uno.
 const fuego=ruido+`uniform vec3 ink,dark,noble0,noble1,noble2,tintaA,tintaC,tintaFinal,tintaPoso;uniform float time,nivel,calor,giro,hoyo;uniform mat3 normalMatrix;${metalGLSL}
float onda(vec2 q){vec2 a=vec2(n2(q*2.2+time*.14),n2(q*2.2+7.-time*.12));float x=n2(q*3.4+a*2.6+time*.07)*.62+n2(q*8.+a*4.2-time*.05)*.38;return clamp((x-.5)*1.45+.5,0.,1.);}
// Pliegues: valles de brasa oscura, lomos de metal y un filo de luz en la cresta.
vec3 pliegue(float h,float ve,vec2 g){float junto=clamp(giro*.30,0.,1.),luz=clamp(.5+dot(g,vec2(-.35,.75)),0.,1.);
 vec3 t=mix(noble0,mix(noble2,noble1,smoothstep(.56,.70,ve)),smoothstep(.50,.58,ve)*(1.-junto)),valle=mix(noble0*vec3(.10,.07,.05),noble0*vec3(.30,.19,.12),luz);
 vec3 c=mix(valle,tintaA*.62+noble0*.12,calor*.75*smoothstep(.16,.27,h)*(1.-smoothstep(.27,.40,h)));c=mix(c,t*(.42+.58*luz),smoothstep(.25,.44,h));c=mix(c,mix(t,tintaFinal,.6)*1.05,smoothstep(.50,.72,h)*(.25+.65*luz));
 return mix(c,ink,smoothstep(.72,.86,h+.14*(luz-.5))*.9);}
vec3 fundido(vec2 q){float r=length(q),an=giro*.42/(r+.20),c=cos(an),s=sin(an);q=mat2(c,-s,s,c)*q*1.5;
 float h=onda(q);vec2 g=vec2(onda(q+vec2(.02,0.))-h,onda(q+vec2(0.,.02))-h)*mat2(c,-s,s,c)*9.;return pliegue(h,n2(q*3.+h*2.5+3.),g);}`;
 if(!software){
  const inner=wall.map(([r,y])=>[Math.max(r-.022,0),y+.004]);inner.unshift([0,.004]);
  const body=add(lathe(inner,64),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...u,...uni},vertexShader:`varying vec3 q,n,e;void main(){q=position;n=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}`,fragmentShader:fuego+`varying vec3 q,n,e;
void main(){if(q.y>nivel||nivel<.006)discard;float a=atan(q.x,q.z),k=q.y/max(nivel,.01);vec2 w=vec2(a*.55+giro*.16-q.y*1.2,q.y*3.4);
 float h=onda(w);vec2 g=vec2(onda(w+vec2(.02,0.))-h,onda(w+vec2(0.,.02))-h)*9.;vec3 c=pliegue(h*.94,n2(w*3.+h*2.5+3.),g);
 c*=.55+.45*pow(clamp(dot(normalize(n),normalize(e))*sign(dot(n,e)),0.,1.),.7);c*=.45+.55*smoothstep(0.,.45,k); // el cuarzo oscurece el canto y el fondo
 c+=tintaFinal*smoothstep(nivel-.016,nivel-.003,q.y)*.55;
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));body.renderOrder=1;
  const skin=add(new THREE.RingGeometry(.0001,1,72,14).rotateX(-Math.PI/2),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...u,...uni,radio:{value:1}},vertexShader:`uniform float nivel,radio,time,hoyo;varying vec2 q;varying vec3 e;void main(){q=position.xz*radio;float r=length(q);vec4 v=modelViewMatrix*vec4(q.x,nivel-hoyo*min(.075,nivel*.7)*exp(-r*r*26.),q.y,1.);e=-v.xyz;gl_Position=nivel<.006?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,fragmentShader:fuego+`uniform float radio;varying vec2 q;varying vec3 e;void main(){float r=length(q),b=radio-r;vec3 c=fundido(q);
 // La escoria no pasa la criba: se queda flotando contra la pared.
 float po=n2(q*26.+giro*.2)*.6+n2(q*60.)*.4;c=mix(c,tintaPoso*.35,smoothstep(.10,.0,b+po*.13-.045)*.85);
 c*=1.-hoyo*.55*exp(-r*r*60.);c=mix(c,tintaFinal,(1.-smoothstep(.0,.012,b))*.8);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));skin.frustumCulled=false;group.userData.skin=skin;
 }
 // — Lingotera, lingote y cofre: las piezas vienen de Blender; aquí solo se mueven —
 const pieza=n=>machine.pieza(n),marco=pieza('lingotera_marco'),jaws=[pieza('lingotera_a'),pieza('lingotera_b')],ingot=pieza('lingote'),box=pieza('cofre_caja'),lid=pieza('cofre_tapa'),wheel=pieza('cofre_cierre'),cradle=pieza('cofre_cuna'),glass_=pieza('cofre_vidrio');
 const EX=new THREE.Vector3(1,0,0),gira=(x,a)=>x.o.quaternion.copy(x.q).multiply(qa.setFromAxisAngle(EX,a*Math.PI/180));
 const MED=.12,suelo=cradle.p.y,alturaCaida=ingot.p.y-suelo,G=9.8,toca=obra.caer+Math.sqrt(2*alturaCaida/G),bote=.30,cierre0=lid.p.y;
 if(software){cradle.o.visible=false;ingot.o.material=metal;}
 const pesa=ingot.o,lleno=[...pesa.children];
 // Postura de todas las piezas en el segundo s del desenlace.
 function mover(s,drop){
  for(const x of [marco,...jaws,ingot])x.o.position.copy(x.p);
  for(const x of [marco,...jaws])x.o.position.y-=drop;
  const k=clamp((s-obra.mandibulas[0])/(obra.mandibulas[1]-obra.mandibulas[0]),0,1),e=k*k*(3-2*k),tras=s-obra.mandibulas[1],vibra=tras>0?Math.exp(-tras*5)*Math.sin(tras*26)*7:0,vuelve=ss(s,6.3,7.3),grados=(68*e+vibra)*(1-vuelve);
  gira(jaws[0],-grados);gira(jaws[1],grados);
  // Caída con su gravedad, un bote corto y reposo.
  const t=s-obra.caer,b=s-toca;let y=ingot.p.y-drop,tumbo=0;
  if(t>0)y=Math.max(suelo,ingot.p.y-.5*G*t*t);if(t>0&&b<0)tumbo=Math.sin(Math.PI*t/(toca-obra.caer))*7;
  if(b>=0&&b<bote){y=suelo+.10*4*(b/bote)*(1-b/bote);tumbo=-Math.sin(Math.PI*b/bote)*2.5;}else if(b>=bote)y=suelo;
  
  pesa.position.y=y;pesa.quaternion.copy(ingot.q).multiply(qa.setFromAxisAngle(EX,tumbo*Math.PI/180));
  // Tapa: espera abierta, cae de golpe con un rebote, y en el segundo acto vuelve a subir.
  const q=clamp((s-obra.cerrar[0])/(obra.cerrar[1]-obra.cerrar[0]),0,1),c=s-obra.cerrar[1],reb=c>0&&c<.26?Math.sin(Math.PI*c/.26)*4:0,o=clamp((s-A2-obra.abrir[0])/(obra.abrir[1]-obra.abrir[0]),0,1),abre=(1-(1-o)**3)+Math.sin(o*Math.PI)*.04;
  const tapa=112*(1-q*q)+reb+112*abre;gira(lid,-tapa);gira(glass_,-tapa);
  const v=desde2(s,obra.volante);wheel.spin(-v*1.5*Math.PI);
  // Los golpes sacuden el cofre.
  const golpe=(x,f)=>x>0?Math.exp(-x*11)*Math.sin(x*58)*f:0,sac=golpe(b,.022)+golpe(c,.016);
  for(const x of [box,wheel,lid,glass_]){x.o.position.copy(x.p);x.o.position.y+=sac;}
  pesa.visible=(software?s>obra.colar[1]:s>obra.colar[0])&&s<A2+obra.disolver[1];
  return {b,c,tapa};
 }
 const humo=p=>{const s=segundo(p);return p<.9?0:ss(s,3.0,4.0)*(1-ss(s,5.3,6.0));};
 // — Poema: sale del cofre en un pliego. Sin WebGL, una hoja lisa con las letras recortadas —
 const eje=new THREE.Group(),yRollo=suelo-.02;eje.position.set(K.c[0],yRollo,K.c[2]);group.add(eje);
 const vetasGLSL=ruido+`uniform vec3 ink,dark,noble0,noble1,noble2,noble3,tintaA,tintaC,tintaFinal,tintaPoso;uniform float time;${metalGLSL}
vec3 vetas(vec2 p){float a=n2(p*vec2(3.,6.4)+vec2(3.7,4.)),b=n2(p*vec2(4.6,10.)+vec2(9.,5.1));vec3 t=mix(noble0,noble2,smoothstep(.58,.80,a)*.9);return mix(t,noble1,smoothstep(.64,.82,b)*.8);}`;
 let hoja=null; // el pliego se cambia con cada poema
 if(software){const hojaS=new THREE.Mesh(new THREE.BoxGeometry(1.42,1.16,.004),metal);hojaS.position.set(0,.60,-.20);hojaS.rotation.x=-.17;eje.add(hojaS);let tinta=null;
  const poner=d=>{const L=d.versos,z=Math.min(1.10/Math.max(...L.map(v=>v.w)),.1/1000),sep=L.length>4?.15:.205,rtl=d.dir==='rtl',parts=[];
   L.forEach((v,r)=>{const f=new Font({...font.data,glyphs:{A:{ha:v.w,o:[v.ini,v.resto].filter(Boolean).join(' ')}}}),g=new TextGeometry('A',{font:f,size:z*1000,depth:.001,curveSegments:3,bevelEnabled:false}),s=(r%2)*.10;g.translate(rtl?.60-s-v.w*z:-.60+s,.31-r*sep,0);parts.push(g);});
   if(tinta){hojaS.remove(tinta);tinta.geometry.dispose();}tinta=new THREE.Mesh(mergeGeometries(parts),ink);tinta.position.z=.02;hojaS.add(tinta);};
  return {group,poner,vapor:humo,update(p,t,h,drop){base.position.y=K.c[1]-drop;const s=segundo(p);mover(s,drop);eje.visible=s>A2+obra.papel[1];}};}
 const poner=d=>{const vieja=hoja;hoja=createPliego(u,d,uni,metalGLSL);eje.add(hoja.mesh);if(vieja){eje.remove(vieja.mesh);vieja.soltar();}};eje.rotation.y=.12;
 // — Metal del lingote: se llena, arde, se enfría de fuera adentro y, ya en el cofre, se deshace en luz —
 const cuerpo={fila:{value:0},ardor:{value:1},deshace:{value:0}};
 pesa.material=new THREE.ShaderMaterial({uniforms:{...u,...uni,...cuerpo},vertexShader:`uniform float fila;varying vec3 q,n,e,l;void main(){q=position;l=normal;vec3 c=position;float y=mix(-.115,.12,fila);c.xz*=mix(.93,1.,fila);c.y=min(c.y,y);vec4 v=modelViewMatrix*vec4(c,1.);e=-v.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,
 fragmentShader:vetasGLSL+`uniform float fila,ardor,deshace,golpe;varying vec3 q,n,e,l;
void main(){float hueco=n2(q.xz*6.+q.y*4.)*.62+n2(q.xz*17.+3.)*.38-deshace*1.15+.05;if(deshace>0.&&hueco<0.)discard;vec3 v=normalize(e),m=normalize(n);vec2 f=abs(q.xz)-vec2(.690,.372);float borde=length(max(f,0.))+min(max(f.x,f.y),0.),arriba=smoothstep(.8,.95,l.y),campo=arriba*smoothstep(.006,-.006,borde);
 vec2 w=l.y>.7?q.xz:abs(l.x)>.6?q.zy:q.xy;vec2 on=vec2(n2(w*22.),n2(w*22.+20.))-.5;m=normalize(m+vec3(on*.10+vec2(sin(w.x*3.2-time*.30),cos(w.x*2.+w.y*5.+time*.22))*.12,0.));
 // Oro macizo: una luz ancha y suave, un brillo que lo cruza despacio y vetas muy leves de los otros metales.
 vec3 t=mix(noble0,vetas(w*vec2(.7,1.6)),.16),R=reflect(-v,m);float dif=clamp(dot(m,normalize(vec3(-.30,.70,.65))),0.,1.),cielo=smoothstep(-.35,.75,R.y);
 float barra=q.x*.9+q.z*.8+.55*sin(time*.32),brillo=exp(-pow(barra/.16,2.))+.45*exp(-pow((barra-.34)/.05,2.));
 vec3 c=t*(.16+.62*dif+.42*cielo);c=mix(c,mix(t,ink,.62),clamp(pow(cielo,5.)*.40+brillo*.42*dif,0.,.8));
 // Cara rebajada: el mismo oro, bruñido y en penumbra, para que el poema destaque.
 float lija=n2(w*vec2(3.,90.))-.5;vec3 baja=t*(.105+.05*lija+.13*brillo+.05*cielo);c=mix(c,baja,campo);
 float canto=arriba*(1.-smoothstep(.0,.014,abs(borde)));c=mix(c,mix(t*.02,mix(t,ink,.35),smoothstep(.33,.375,q.z)),canto*.85);
 float frio=smoothstep(.05,-.42,max(abs(q.x)-.75,abs(q.z)-.43)),h=clamp(ardor*(1.05+.30*frio)-.22*(1.-frio)*(1.-ardor)*2.,0.,1.);
 vec2 a=vec2(n2(w*3.+time*.16),n2(w*3.+9.-time*.13));float ne=n2(w*4.2+a*1.8),rr=length(q.xz),an=arriba*golpe*exp(-rr*2.6)*sin(rr*44.-time*15.);h*=.84+.24*ne;
 // Mientras está líquido es un espejo: refleja y ondula desde donde cae el chorro.
 vec3 bra=brasaDe(clamp(h*.92+an*.10,0.,1.)),mo=normalize(m+vec3((ne-.5)*.9+an*q.x/max(rr,.05)*.8,0.,(a.x-.5)*.7+an*.35));bra=mix(bra,metalDe(mo,v,noble0),arriba*.42*smoothstep(.45,.9,ardor));
 c=mix(c,bra,smoothstep(.05,.45,h));c=mix(c,brasaDe(1.-clamp(hueco*5.,0.,1.)),smoothstep(.0,.05,deshace)*smoothstep(.22,.0,hueco));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
 // — Luz: fuego del crisol, calor del lingote, rendija del cofre y rayos al abrirlo —
 const glow=(tam,frag,order)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...u,...uni,k:{value:0},tam:{value:new THREE.Vector2(...tam)}},vertexShader:`uniform vec2 tam;varying vec2 w;void main(){w=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*tam;gl_Position=projectionMatrix*c;}`,fragmentShader:ruido+`uniform vec3 tintaA,tintaC,tintaFinal;uniform float k,time;varying vec2 w;void main(){float r=length(w),f=max(1.-r,0.);${frag}
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=order;group.add(m);return m;},pon=(m,k)=>{m.material.uniforms.k.value=k;m.visible=k>.002;};
 const velos=glow([.62,1.15],`float x=max(1.-abs(w.x),0.),y=smoothstep(1.,.55,abs(w.y));gl_FragColor=vec4(mix(tintaC,tintaFinal,x*x),k*pow(x,3.2)*y*.34);`,5),nudo=glow([1.0,.8],`gl_FragColor=vec4(mix(tintaA,tintaC,f),k*pow(f,2.3)*.60);`,5);
 const tips=Array.from({length:7},()=>glow([.34,.34],`gl_FragColor=vec4(mix(tintaC,tintaFinal,f),k*(pow(f,5.)*.85+pow(f,2.)*.16));`,9));
 const fire=glow([3.1,2.7],`gl_FragColor=vec4(mix(tintaA,tintaC,f),k*pow(f,2.4)*.42);`,-3),calor=glow([3.0,2.0],`gl_FragColor=vec4(mix(tintaA,tintaC,f),k*pow(f,2.2)*.40);`,5);
 const aura=glow([7.4,5.0],`gl_FragColor=vec4(mix(tintaA,tintaC,f),max(k*pow(f,2.)*.17+(h2(gl_FragCoord.xy)-.5)/255.,0.));`,-4);aura.position.set(K.c[0],-7.3,-1.6);
 const velo=glow([2.5,1.7],`gl_FragColor=vec4(mix(tintaC,tintaFinal,f*.6),k*pow(f,1.7)*(.55+.45*n2(w*3.+vec2(0.,-time*.35)))*.62);`,7);velo.position.set(K.c[0],cierre0-.02,K.c[2]);
 // — Chispas: del chorro, del golpe contra el cofre y de la punta que enciende los versos —
 const N=280,seed=new Float32Array(N*4);let s0=11;const R=()=>(s0=(Math.imul(s0,1664525)+1013904223)>>>0)/4294967296;for(let i=0;i<N*4;i++)seed[i]=R();
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('az',new THREE.BufferAttribute(seed,4));const alto={value:900},puntas={value:Array.from({length:4},()=>new THREE.Vector4())};
 const sparks=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...u,...uni,alto,puntas},vertexShader:`attribute vec4 az;uniform vec4 puntas[4];uniform float time,alto;varying float o,b;
void main(){vec4 P=puntas[int(az.w*3.999)];float t=fract(az.x+time*(.5+.7*az.y)),a=az.z*6.283,v=.18+.55*az.y*az.y;vec3 c=P.xyz+vec3(cos(a)*v*t,(sin(a)*.5+.55)*v*t-.55*t*t,(az.y-.3)*.4*t);
 vec4 e=modelViewMatrix*vec4(c,1.);o=P.w*(1.-t)*step(.001,time);b=1.-t;gl_PointSize=alto*(.006+.010*az.y)/-e.z*(1.-.5*t)*1.6;gl_Position=o<.01?vec4(2.,2.,2.,1.):projectionMatrix*e;}`,fragmentShader:`uniform vec3 tintaC,tintaFinal;varying float o,b;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(tintaC,tintaFinal,b),(exp(-r*r*12.)+.15*max(1.-r,0.))*o*${obra.chispas.toFixed(2)});
#include <colorspace_fragment>
}`}));sparks.frustumCulled=false;sparks.renderOrder=10;group.add(sparks);
 const V=new THREE.Vector3();
 return {group,poner,vapor:humo,update(p,t,h,drop){uni.time.value=t;alto.value=h;base.position.y=K.c[1]-drop;const s=segundo(p),{b,tapa}=mover(s,drop);
  const [c0,c1]=obra.colar,[v0,v1]=obra.vaciar,[j0,j1]=obra.chorro,[h0,h1]=obra.hilos,melt=ss(p,obra.fundir[0]+.004,obra.fundir[1]),fila=clamp((s-c0)/(c1-c0),0,1),vacio=clamp((s-v0)/(v1-v0),0,1),level=.27*melt*(1-vacio);
  uni.nivel.value=level;uni.calor.value=clamp(melt*1.15,0,1)*(1+.04*Math.sin(t*2.3));group.userData.skin.material.uniforms.radio.value=lerp(K.fondo-.040,perfil(level)-.012,ss(level,.045,.085));
  const vuelta=.35+2.15*ss(s,...obra.tuerce)-1.6*ss(s,4.2,5.2);uni.tuerce.value=vuelta;garganta.rotation.y=-vuelta;uni.giro.value=Math.max(0,(p-obra.fundir[0])*14)+Math.max(0,Math.min(s,v1))*1.15;uni.hoyo.value=ss(s,.3,1.1)*(1-ss(s,2.7,v1));
  const arde=1-.62*ss(s,...obra.enfriar)-.22*ss(s,6.2,A2);
  cuerpo.fila.value=fila;cuerpo.ardor.value=arde;const des=desde2(s,obra.disolver);cuerpo.deshace.value=des;for(const x of lleno)x.visible=fila>=1&&des<=0;
  pon(fire,melt*(1-.9*ss(s,2.0,3.6))*(1+.06*Math.sin(t*3.1)));
  calor.position.set(K.c[0],pesa.position.y,K.c[2]-.62);pon(calor,(s>c0?1:0)*fila*Math.max(arde,0)*(1-desde2(s,[.2,1.4]))*(1+.08*Math.sin(t*2.7)));
  // Luz dentro del tambor: crece mientras el oro se deshace, sale al abrir y se queda como un rescoldo bajo el papel.
  const dentro=Math.max(.55*ss(b,0,.1)*(1-ss(s,7.2,A2)*.45)*(1-des),1.25*ss(des,.0,.75)*(1-.82*desde2(s,[2.2,4.6])));
  velo.position.z=K.c[2]-.46*desde2(s,[obra.papel[0]-.3,obra.papel[0]+.35]); // cuando sube la hoja, la luz queda detrás
  pon(velo,dentro*(1+.06*Math.sin(t*2.1)));pon(aura,desde2(s,[1.6,5.])*obra.aura*.55*(1+.06*Math.sin(t*.9)));
  // Hilos, chorro y última gota.
  const pie=ingot.p.y-K.c[1]+lerp(-.10,.12,fila),labio=Y2-.135;
  hilos.material.uniforms.corte.value.set(ss(s,v1-.25,v1+.25),ss(s,h0,h1));hilos.visible=s>h0&&s<v1+.25;
  const C=chorro.material.uniforms;C.hasta.value=pie;C.corte.value.set(clamp((s-j1)/.22,0,1)**2,clamp((s-j0)/.20,0,1)**2);chorro.visible=s>j0&&s<j1+.22;
  const crece=ss(s,j1+.02,obra.gota),tg=Math.max(0,s-obra.gota),yg=labio-.045*crece-.5*G*.55*tg*tg,llega=obra.gota+Math.sqrt(Math.max(0,labio-.045-pie)/(.5*G*.55));
  gota.visible=s>j1+.02&&yg>pie-.03;gota.position.y=yg;gota.scale.set(crece*(1-.12*Math.min(1,tg*5)),crece*(1+.35*Math.min(1,tg*5)),crece*(1-.12*Math.min(1,tg*5)));
  const corre=ss(s,j0+.15,j0+.45)*(1-ss(s,j1,j1+.25)),eco_=s>llega?Math.exp(-(s-llega)*2.6):0;uni.golpe.value=Math.max(corre,eco_);
  velos.position.set(K.c[0],K.c[1]-drop+(labio+pie)/2,K.c[2]);pon(velos,corre*(1+.05*Math.sin(t*9)));nudo.position.set(K.c[0],K.c[1]-drop+Y2+.05,K.c[2]);pon(nudo,ss(s,h0+.3,h1+.2)*(1-ss(s,v1,j1+.3)));
  puntas.value.forEach((P,i)=>P.set(K.c[0]+(i-1.5)*.03,K.c[1]-drop+pie+.02,K.c[2],Math.max(corre*.7,s>llega?Math.max(0,1-(s-llega)*2.2):0)));
  if(b>-.02&&b<1){const on=ss(b,-.02,.02)*(1-ss(b,.15,1));puntas.value.forEach((P,i)=>P.set(K.c[0]+(i-1.5)*.42,suelo+.15,K.c[2]+.2,on));}
  // Motas del oro que se deshace.
  if(des>0&&des<1)puntas.value.forEach((P,i)=>P.set(K.c[0]+(i-1.5)*.36,suelo+.10,K.c[2],Math.sin(des*Math.PI)*.9));
  const sube=clamp((s-A2-obra.papel[0])/(obra.papel[1]-obra.papel[0]),0,1),suave=1-(1-sube)**2.4,n=hoja.versos.length,paso=turno(n),k=hoja.versos.map((_,r)=>avance(r,s,n)),[w0,w1]=obra.escribir;
  hoja.mesh.visible=s>A2+obra.disolver[0]+.6;hoja.poner(ss(sube,0,.18)*.02+suave*.98,k,k.map((_,r)=>ss(s,A2+w0+(w1-w0)*(r*paso+.30),A2+w0+(w1-w0)*(r*paso+.30)+obra.secar)),dentro);
  if(s>A2)eje.updateWorldMatrix(true,false);
  if(s>A2+obra.disolver[1])for(const P of puntas.value)P.w=0;for(let r=n;r<tips.length;r++)tips[r].visible=false;
  k.forEach((x,r)=>{const on=ss(x,0,.06)*(1-ss(x,.92,1));pon(tips[r],on*.42);if(on<=0)return;V.copy(hoja.punta(r,x));eje.localToWorld(V);tips[r].position.copy(V);puntas.value[r%4].set(V.x,V.y,V.z,on*.8);});
 }};
}
