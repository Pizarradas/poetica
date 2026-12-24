import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {marcar,papel,sketchEdges} from './sketch.js';
import {clipFrame} from './machine-path.js';
import {desempaquetarModelo} from './modelo.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// La geometría vive en blender/poetica.blend. Aquí solo se le asigna material por rol
// (rol_metal, rol_accent…) y se mueven, por nombre, las piezas que trabajan.
const MOVILES=/^(engranaje_[abc]|corona_\d|soplador_(fuelle|tapa)_\d|valvula_tapa_\d|fuelle$|prensa$|rodillo_[ab]|regulador$|regulador_(brazo|biela|collar)|manometro_aguja|tolva$|tolva_tapa|corazon$|corazon_(placa|piston|turbina|pinon)|deposito_\d$|lingote$|lingotera_(a|b|marco)|cofre_)/;
// Vida latente: la máquina está encendida aunque no procese nada. Todo nace de la caldera.
export const latente={
 tic:1.15,       // segundos entre dos pasos de la relojería
 paso:.085,      // cuánto gira el engranaje grande en cada paso (radianes)
 presion:6.5,    // segundos que tarda la caldera en cargar y soltar un escape
 respiro:4.6,    // segundos por respiración de los fuelles
 fuerza:1        // intensidad de todo lo anterior salvo la relojería (0 = quieta)
};
// Un golpe del corazón: 1 en la fase «at» de cada paso de la relojería, 0 lejos de ella.
export const pulso=(t,at,w)=>{const k=t/latente.tic,x=k-Math.floor(k);return t?Math.exp(-(((x-at)/w)**2)):0;};
const {smoothstep,lerp,clamp}=THREE.MathUtils,TAU=Math.PI*2,EJE=new THREE.Vector3(0,1,0);
export async function loadMachine({modelo,root,solid,materials,glass,inner,ember,merge}){
 const gltf=await new GLTFLoader().parseAsync(desempaquetarModelo(await modelo),'');const src=gltf.scene;src.updateMatrixWorld(true);
 // Los mecheros también: el calor del corazón está dentro (heart.js).
 // La prensa se retiró del final (ahora hay un crisol, en final.js); sigue en el .blend por si vuelve.
 for(const n of ['prensa_cuerpo','rodillo_a','rodillo_b','prensa_guias','prensa_escape','vapor_tubo_3'])src.getObjectByName(n)?.removeFromParent();
 const role=m=>m.name.replace(/^rol_/,'').replace(/\.\d+$/,'');
 const get=n=>{const o=src.getObjectByName(n);if(!o)throw Error('Falta la pieza «'+n+'» en machine.glb');return o;};
 const mobile=o=>{for(let x=o;x&&x!==src;x=x.parent)if(MOVILES.test(x.name))return true;return false;};
 const lots=new Map(),lines=new Map(),meshes=[];src.traverse(o=>{if(o.isMesh)meshes.push(o)});
 for(const o of meshes){const r=role(o.material),fine=[o.name,o.parent.name].some(n=>/^(corazon|manometro)/.test(n)),lot=r+(fine?'|fino':'');
  const pieza=o.parent.isGroup&&o.parent!==src?o.parent.name:o.name,{arista}=papel(pieza);marcar(o.geometry,pieza);
  if(r==='glass'){o.material=glass;o.renderOrder=/^(tubo|atanor)/.test(o.name)?10:11;continue;}
  if(ember&&o.name==='corazon'){o.material=ember.core;continue;}
  if(merge&&!mobile(o)){const g=new THREE.BufferGeometry();for(const k of ['position','normal','trazo'])g.setAttribute(k,o.geometry.attributes[k].clone());g.setIndex(o.geometry.index.clone());g.applyMatrix4(o.matrixWorld);if(!lots.has(lot))lots.set(lot,[]);const e=sketchEdges(g,fine?50:28,arista);lots.get(lot).push(g);if(e.attributes.position.count){if(!lines.has(lot))lines.set(lot,[]);lines.get(lot).push(e);}o.removeFromParent();continue;}
  o.material=materials[r]??materials.metal;solid(o,r!=='rubber',fine,arista);
  if(/^(tolva|fuelle)$/.test(o.name)||/^(tolva|fuelle)$/.test(o.parent.name))if(r!=='accent'){const back=new THREE.Mesh(o.geometry,inner);back.morphTargetInfluences=o.morphTargetInfluences;o.add(back);}
 }
 for(const [lot,list] of lots){const [r,fine]=lot.split('|'),o=new THREE.Mesh(mergeGeometries(list),materials[r]??materials.metal);root.add(o);solid(o,lines.has(lot)&&mergeGeometries(lines.get(lot)),Boolean(fine));}
 root.add(src);
 const part=n=>{const o=get(n);return {o,q:o.quaternion.clone(),p:o.position.clone(),data:o.userData,
  spin(a){o.quaternion.copy(this.q).multiply(new THREE.Quaternion().setFromAxisAngle(EJE,a))},
  slide(d){o.position.copy(this.p).addScaledVector(EJE.clone().applyQuaternion(this.q),d)},
  morph(v){o.traverse(x=>{if(x.morphTargetInfluences&&x.isMesh)x.morphTargetInfluences[0]=v})}}};
 const gears=['a','b','c'].map(k=>part('engranaje_'+k));
 const units=[1,2].map(k=>({crown:part('corona_'+k),bellow:part('soplador_fuelle_'+k),cap:part('soplador_tapa_'+k),valve:part('valvula_tapa_'+k),vent:get('vapor_'+k)}));
 const press=part('prensa'),bellows=part('fuelle'),needle=part('manometro_aguja'),lid=part('tolva_tapa'),plates=[1,2,3,4,5,6,7,8].map(k=>part('corazon_placa_'+k)),pistons=[1,2,3].map(k=>part('corazon_piston_'+k)),turbine=part('corazon_turbina'),pinion=part('corazon_pinon');
 const gov=part('regulador'),collar=part('regulador_collar'),arms=[1,2].map(k=>part('regulador_brazo_'+k)),links=[1,2].map(k=>part('regulador_biela_'+k));
 // Rendija de la tapa: por ahí escapa la presión cuando la tolva está cerrada.
 const slit=new THREE.Object3D(),lip=new THREE.Object3D();slit.position.copy(lid.p);slit.quaternion.copy(lid.q);lip.position.set(1.93,0,-.03);lip.quaternion.setFromUnitVectors(EJE,new THREE.Vector3(1,0,-.45).normalize());slit.add(lip);lid.o.parent.add(slit);
 // Boca de la lingotera: por ahí humea el metal al enfriarse (lo mueve final.js).
 const mold=new THREE.Object3D();mold.position.set(-1.43,-5.84,-.43);src.add(mold);
 // Chimenea del corazón: pita cuando la máquina va al límite.
 const whistle=new THREE.Object3D();whistle.position.set(-0.021,-1.799,0.073);src.add(whistle);
 const curves=new Map();
 function analyse(clip){ // golpes y vapor salen de los fotogramas reales de rechazo y llegada
  if(curves.has(clip))return curves.get(clip);const n=clip.frames;
  const gate=[1,2].map(g=>{const ev=clip.exits.filter(e=>e.gate===g).map(e=>e.gateFrame+5),hit=new Float32Array(n),steam=new Float32Array(n);
   for(let f=0;f<n;f++){let h=0,s=0;for(const e of ev){const d=f-e;h=Math.max(h,d<-3||d>11?0:d<0?smoothstep(d,-3,0):1-smoothstep(d,0,11));if(d>=0)s+=Math.exp(-d/16);}hit[f]=h;steam[f]=Math.min(1,s*.75);}
   return {hit,steam};});
  const kept=clip.exits.filter(e=>!e.gate).map(e=>e.frame),out={gate,from:Math.min(...kept)+6,to:Math.max(...kept)+30};curves.set(clip,out);return out;
 }
 const at=(a,f)=>{const i=Math.floor(f),j=Math.min(i+1,a.length-1);return lerp(a[i],a[j],f-i)};
 const world=new THREE.Vector3();
 return {part:get,pieza:part,
  bins:[1,2].map(k=>{const all=[part('deposito_'+k),part('deposito_vidrio_'+k)];return {position:get('deposito_'+k).getWorldPosition(new THREE.Vector3()),sink(d){for(const x of all){x.o.position.copy(x.p);x.o.position.y+=d;}}};}),
  tubes:['tubo_principal','tubo_descarte_1','tubo_descarte_2'].map(get),
  vents:[...units.map(x=>x.vent),get('vapor_3'),lip,mold,whistle],
  descarte(p,clip){const c=analyse(clip),f=clipFrame(p,clip.frames);return Math.max(at(c.gate[0].steam,f),at(c.gate[1].steam,f));},
  update(p,clip,time,T=0,poder=0){
   const c=analyse(clip),f=clipFrame(p,clip.frames),flow=smoothstep(p,.0,.22)*(1-smoothstep(p,.70,.88)),idle=Math.sin(time*1.7);
   // Reposo: máximo sin letras; se retira cuando la máquina trabaja y ante el poema apenas se nota.
   const rest_=latente.fuerza*(1-flow),calm=rest_*(1-.75*smoothstep(p,.80,.95));
   const n=time/latente.tic,step=Math.floor(n)+smoothstep(n-Math.floor(n),.0,.42),kick=n-Math.floor(n),recoil=time?Math.sin(clamp((kick-.42)/.3,0,1)*TAU)*(1-clamp((kick-.42)/.3,0,1))*.10:0,tick=(step+recoil)*latente.paso;
   // La presión carga despacio y se suelta por turnos: válvula I, tapa, válvula II.
   const cyc=time/latente.presion,turn=Math.floor(cyc)%3,x=cyc-Math.floor(cyc),press_=x<.78?smoothstep(x,0,.78):1-smoothstep(x,.78,.94),puff=smoothstep(x,.77,.80)*(1-smoothstep(x,.84,.97)),fuga=clamp(calm*.55+T*T*.85,0,1),leak=k=>turn===k?puff*fuga:0;
   gears[0].spin(p*TAU*4+tick);gears[1].spin(-p*TAU*7.333-tick*7.333/4);gears[2].spin(p*TAU*8.8+tick*8.8/4);
   // La tapa se abre antes de la primera letra y se cierra tras la última, con un pequeño rebote.
   const abre=smoothstep(f,3,29),cierra=smoothstep(f,256,290),tope=Math.sin(clamp((f-29)/16,0,1)*Math.PI*2)*(1-clamp((f-29)/16,0,1))*.05;
   // Cerrada, la tapa tiembla según carga la caldera y da un salto cuando le toca soltar.
   const shut=(1-smoothstep(f,0,5))+smoothstep(f,288,296),rattle=shut*clamp(calm*.5+T*T*1.1,0,1.2)*(press_*press_*.45*Math.abs(Math.sin(time*23))*(.5+.5*Math.sin(time*3.1))+(turn===1?puff*(3.2+1.6*Math.abs(Math.sin(time*19))):0));
   lid.spin(THREE.MathUtils.degToRad(lid.data.apertura*(abre*(1-cierra)-tope)+rattle));
   // El blindaje se abre con cada golpe: primero las aurículas (placas 1-4), después los ventrículos (5-8).
   const lub=pulso(time,.10,.075),dub=pulso(time,.33,.10),wide=.35+.65*press_;
   plates.forEach((x,i)=>x.slide((i?1:.48)*(.006+.032*poder*poder+(.026+.030*poder)*(i<4?lub*.75+dub*.25:lub*.25+dub)*wide)));
   pistons.forEach((x,i)=>x.slide(-(.022+.026*poder)*(i===1?dub:lub)));const cuerda=tick*3+p*TAU*6;turbine.spin(cuerda);pinion.spin(-cuerda*2); // engranados: 24 dientes contra 12
   const steam=[];
   units.forEach((x,i)=>{const lung=.5-.5*Math.cos(time*TAU/latente.respiro+i*Math.PI),h=clamp(Math.max(at(c.gate[i].hit,f)*.97,lung*(.20*calm+.34*T*T))+.015+.015*idle,0,1),s=Math.max(at(c.gate[i].steam,f),leak(i*2)*.62);
    x.crown.spin(p*TAU*(i?8:-6)+tick*(i?1.4:-1.4));x.bellow.morph(h);x.cap.slide(-x.cap.data.recorrido*h);x.valve.slide(x.valve.data.recorrido*Math.min(1,s*1.25)*(.88+.12*Math.sin(time*9+i)));steam.push(s);});
   const u=(f-c.from)/(c.to-c.from),work=Math.max(u>0&&u<1?.5-.5*Math.cos(u*TAU*7):0,(.5-.5*Math.cos(time*TAU/latente.respiro/1.5))*.10*calm*(1-smoothstep(p,.30,.36))),drop=press.data.recorrido*work;
   press.o.position.copy(press.p);press.o.position.y-=drop;bellows.morph(work);steam.push(work>.12?work*work*.9:0);steam.push(leak(1)*shut*.7);
   const open=lerp(.36,1.16,T)+.012*idle,K=gov.data.biela,rest=2*K;gov.spin(p*TAU*22+time*.7);
   arms[0].spin(open);arms[1].spin(-open);links[0].spin(-open);links[1].spin(open);collar.slide(rest-2*K*Math.cos(open));
   // El manómetro marca la tensión de verdad: sube con el proceso, tiembla al límite y vuelve a cero con el poema.
   needle.spin(lerp(2.12,-2.10,clamp(.03+.98*T+.05*(1-T)*press_+.022*T*T*Math.sin(time*31)+.03*T*lub,0,1)));steam.push(0,smoothstep(poder,.80,1)*(.55+.45*Math.max(lub,dub)));
   return {drop,steam};
  }};
}
export function createSteam(u,vents,still){
 const per=26,n=per*vents.length,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.instanceCount=n;
 const id=new Float32Array(n*3);for(let i=0;i<n;i++){id[i*3]=Math.floor(i/per);id[i*3+1]=(i%per)/per;id[i*3+2]=(i*.61803)%1;}g.setAttribute('id',new THREE.InstancedBufferAttribute(id,3));
 const uni={time:{value:0},power:{value:vents.map(()=>0)},from:{value:vents.map(()=>new THREE.Vector3())},dir:{value:vents.map(()=>new THREE.Vector3(0,1,0))}},N=vents.length;
 const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...u,...uni},transparent:true,depthWrite:false,vertexShader:`
attribute vec3 id;uniform float time,power[${N}];uniform vec3 from[${N}],dir[${N}];varying vec2 w;varying float a,s;
void main(){int k=int(id.x+.5);float t=fract(id.y+time*.30),pw=power[k];s=id.z*17.;
 vec3 c=from[k]+dir[k]*(1.-exp(-t*3.2))*.62*(.55+.45*pw)+vec3(0.,t*t*.75,0.);
 float sw=t*t*.34+.02;c.x+=sin(s*2.1+t*3.+time*.4)*sw;c.z+=cos(s*3.7+t*2.6)*sw;
 a=smoothstep(0.,.07,t)*pow(1.-t,1.5)*smoothstep(id.z*.55,id.z*.55+.4,pw*1.1);
 vec4 p=modelViewMatrix*vec4(c,1.);p.xy+=position.xy*(.13+t*.82);w=uv*2.-1.;gl_Position=projectionMatrix*p;}`,fragmentShader:`
uniform vec3 ink,light;uniform float time,hatch;varying vec2 w;varying float a,s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(w);vec2 q=w*1.6+s;float n=ns(q+vec2(0.,-time*.35))*.65+ns(q*2.3+4.)*.35;
 float body=smoothstep(1.,.15,r+(n-.5)*.9);
 float l=(body+n*.35)*7.;float line=1.-smoothstep(.0,fwidth(l)*1.3+.06,abs(fract(l)-.5)-.02);
 float o=a*(body*.30+line*body*.34*step(.01,hatch));if(o<.004)discard;gl_FragColor=vec4(mix(light,ink,.72),o);
#include <colorspace_fragment>
}`}));mesh.frustumCulled=false;mesh.renderOrder=20;
 const turn=new THREE.Quaternion();
 return {mesh,update(power,time){uni.time.value=still?0:time;vents.forEach((v,i)=>{uni.power.value[i]+=(power[i]-uni.power.value[i])*(still?1:.07);v.getWorldPosition(uni.from.value[i]);v.getWorldQuaternion(turn);uni.dir.value[i].set(0,1,0).applyQuaternion(turn);});mesh.visible=uni.power.value.some(x=>x>.01);}};
}
