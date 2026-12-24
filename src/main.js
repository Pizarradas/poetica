import {boceto,grano,sketchUniforms,outlineMaterial,sketchEdges} from './sketch.js';
import {createTension} from './tension.js';
import {createHeart,latido} from './heart.js';
import {createFinal,poseNoble,nobleFirst,nobleColors} from './final.js';
import {salida,nobleScale} from './noble-types.js';
import * as THREE from 'three';
import { FontLoader,Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import fontData from './fonts/ruido.json';
import poemas from './poemas.json';
import {clip,datos,usar,desempaquetar} from './poema.js';
import {createMachinePath,radius,letterStream,glyphSize,glyphDepth,glyphBevel,selection,createBranches,gatePositions,clipFrame,releaseTime} from './machine-path.js';
import {loadMachine,createSteam,latente} from './machine.js';
import {createFluid} from './fluid.js';
import {stoneGeometry,olvidarTalla,stoneStart,poseStone,binSink,stoneColors,stoneEdge,createDust} from './stones.js';
import {inflar} from './modelo.js';
import {createReaction} from './reaction.js';
import {createLight} from './luz.js';
import {createSharpness,nitidez} from './nitidez.js';
import {createLettering} from './lettering.js';
import {createBackdrop} from './backdrop.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {createPartitura,punto,reseteo} from './partitura.js';
import {camara,pose} from './camara.js';
import { initMenus } from 'syx-design-system/js/syx-menu.js';
import { resolveColor } from 'syx-design-system/js/syx-colors.js';
gsap.registerPlugin(ScrollTrigger);
// Las descargas salen a la vez, antes de preparar nada.
const modelo=fetch('./machine.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(inflar);modelo.catch(()=>{});
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'); let canvas=$('#scene'); const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer,software=false;
try {renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,stencil:true});}catch(e){
 software=true;const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;
}
if(!software){renderer.setPixelRatio(Math.min(devicePixelRatio,nitidez.maxima));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;}
const scene=new THREE.Scene(), root=new THREE.Group(); scene.add(root);
const camera=new THREE.PerspectiveCamera(36,1,.05,100);
const V=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI, TAU=PI*2;
const sceneOptions={classic:{hatch:.46,edge:1.04},avant:{hatch:0,edge:1.25},minimal:{hatch:0,edge:.78}};
const sceneRoles={paper:'--poetica-paper',ink:'--poetica-ink',metal:'--poetica-metal',accent:'--poetica-accent',light:'--poetica-light',dark:'--poetica-dark',tintaA:'--poetica-tinta-a',tintaB:'--poetica-tinta-b',tintaC:'--poetica-tinta-c',tintaFinal:'--poetica-tinta-final',tintaPoso:'--poetica-tinta-poso',papelA:'--poetica-pliego',papelB:'--poetica-pliego-sombra',...stoneColors,...nobleColors};
let scenePalette;
function readScenePalette(){return Object.fromEntries(Object.entries(sceneRoles).map(([key,role])=>[key,resolveColor(role)]))}
const u={ink:{value:new THREE.Color()},metal:{value:new THREE.Color()},accent:{value:new THREE.Color()},light:{value:new THREE.Color()},dark:{value:new THREE.Color()},paper:{value:new THREE.Color()},tintaA:{value:new THREE.Color()},tintaB:{value:new THREE.Color()},tintaC:{value:new THREE.Color()},tintaFinal:{value:new THREE.Color()},tintaPoso:{value:new THREE.Color()},papelA:{value:new THREE.Color()},papelB:{value:new THREE.Color()},...Object.fromEntries(Object.keys({...stoneColors,...nobleColors}).map(k=>[k,{value:new THREE.Color()}])),hatch:{value:0},fuego:{value:new THREE.Vector3()},lumbre:{value:0},edge:{value:1},near:{value:5},far:{value:20},...sketchUniforms(software?1:renderer.getPixelRatio())};
const shared=type=>new THREE.ShaderMaterial({uniforms:{...u,type:{value:type}},vertexShader:`
attribute vec2 trazo;varying float tz;varying vec3 vp;varying vec3 n; varying vec3 localN; varying float dep;
#include <morphtarget_pars_vertex>
void main(){vec3 transformed=position;
#include <morphtarget_vertex>
vec4 q=modelViewMatrix*vec4(transformed,1.);dep=-q.z;vp=q.xyz;n=normalize(normalMatrix*normal);localN=normal;tz=trazo.x;gl_Position=projectionMatrix*q;}
`,fragmentShader:grano+`
varying float tz;varying vec3 vp;uniform vec3 ink,metal,accent,light,dark,paper,tintaA,tintaC,fuego;uniform float type,hatch,near,far,lumbre;varying float dep;varying vec3 n;varying vec3 localN;
void main(){float v=dot(normalize(n),normalize(vec3(-.5,.75,1.))); float shade=smoothstep(-.4,.75,v),luz=shade;
// Aguada: dos tonos planos con el borde irregular, en vez de un degradado de 3D.
if(type<2.3||type>3.5)shade=mix(shade,.16+.60*smoothstep(-.03,.03,luz-.50+(sk_n(gl_FragCoord.xy/px*.035+tz*40.)-.5)*.16),clamp(hatch*1.6,0.,.74));
vec3 base=type<.5?metal:type<1.5?accent:type<2.5?light:ink;
vec3 c=mix(mix(base,dark,.45),mix(base,light,.38),shade);c=mix(c,ink,.12*pow(max(v,0.),5.));
if(type>2.5&&type<3.5){
 float face=smoothstep(.72,.97,abs(normalize(localN).z));
 vec3 side=mix(mix(light,dark,.22),mix(light,ink,.53),shade);
 vec3 front=mix(ink,light,.10+.16*(1.-shade));
 c=mix(side,front,face);
}
// Matte rubber: diffuse grey shoulders with dark valleys, no metallic hatching.
if(type>3.5)c=mix(mix(dark,metal,.22),mix(metal,light,.72),shade);
if(type<2.3||type>3.5){
 c*=mix(1.,.80+.34*fract(tz*5.1),vario*hatch*1.6);c=mix(c,dark,.18*hatch);
 // Lumbre: el plasma del corazón enciende las caras que lo miran, y late con él.
 vec3 L=fuego-vp;float d=length(L),cara=max(dot(normalize(n),L/d),0.);float k=cara*lumbre/(1.+d*d*2.4);c=c*(1.-min(k*1.1,.8))+mix(tintaA*.80,tintaC*.95,.50*smoothstep(.25,.8,k))*k;}
c=mix(c,paper,(type>2.5&&type<3.5?.25:.62)*smoothstep(near,far,dep));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
const metal=shared(0),accent=shared(1),light=shared(2),ink=shared(3),rubber=shared(4);
const outline=outlineMaterial(u,1),outlineFine=outlineMaterial(u,boceto.fino);
const edgeMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75});
const edgeHand=new THREE.LineBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:.9});
const faintMat=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.22,depthWrite:false});
const tubeMat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.FrontSide,vertexShader:`
varying vec3 n;varying vec3 v;
void main(){vec4 pos=modelViewMatrix*vec4(position,1.); v=normalize(-pos.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*pos;}`,fragmentShader:grano+`
uniform vec3 ink,accent; uniform float edge; varying vec3 n,v;
void main(){float f=abs(dot(normalize(n),normalize(v)));float rim=1.-smoothstep(.035,.31*edge,f);
 float bevel=1.-smoothstep(.08,.38,abs(f-.22));
 float band=1.-smoothstep(.025,.11,abs(f-.56));
 vec3 c=mix(mix(accent,ink,.23*bevel),ink,rim);
 gl_FragColor=vec4(c,.10+rim*(.60+.22*sk_n(gl_FragCoord.xy/px*.03))+bevel*.12+band*.10);
#include <colorspace_fragment>
}`});
function solid(o,edges=true,fine=false,fuerza=1){const g=o.geometry,shell=new THREE.Mesh(g,fine?outlineFine:outline);shell.morphTargetInfluences=o.morphTargetInfluences;shell.matrixAutoUpdate=false;o.add(shell);if(edges){const l=new THREE.LineSegments(edges.isBufferGeometry?edges:sketchEdges(g,fine?50:28,fuerza),edgeHand);l.matrixAutoUpdate=false;o.add(l);}return o;}
function line(points,m=edgeMat,parent=root){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),m);parent.add(l);return l}
const path=createMachinePath(),branches=createBranches(path);
const frames=path.computeFrenetFrames(220,false);
for(let j=0;j<4;j++){const phase=j*PI/2;const pts=frames.normals.map((n,i)=>path.getPointAt(i/220).addScaledVector(n,Math.cos(phase)*radius).addScaledVector(frames.binormals[i],Math.sin(phase)*radius));line(pts,faintMat)}
const serif=new FontLoader().parse(fontData);
// Geometría de la máquina: blender/poetica.blend → machine.glb
const inner=metal.clone();inner.uniforms={...u,type:{value:4}};inner.side=THREE.BackSide;
// El corazón de fuego: lo único de la máquina, fuera de los tubos, que tiene color propio.
const heart=software?null:createHeart(u);
const traidos=new Map(),traer=id=>{if(!traidos.has(id))traidos.set(id,fetch('./poemas/'+id+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(desempaquetar).catch(e=>{traidos.delete(id);throw e;}));return traidos.get(id);};
const pedido=new URLSearchParams(location.search).get('poema');// Sin enlace, el poema se abre en el idioma de quien visita; si no está, en español.
const suyo=navigator.languages.map(l=>poemas.find(p=>p.lang.split('-')[0]===l.split('-')[0])).find(Boolean);
let actual=poemas.find(p=>p.id===pedido)??suyo??poemas[0];
// Si la descarga falla al abrir: se reintenta una vez, luego el poema de la máquina y, si tampoco llega, se avisa.
const otra=()=>new Promise(r=>setTimeout(r,600)).then(()=>traer(actual.id));
const primero=traer(actual.id);primero.catch(()=>{});
const machine=await loadMachine({modelo,root,solid,ember:heart,materials:{metal,accent,light,ink,rubber},glass:tubeMat,inner,merge:!software}).catch(e=>{document.querySelector('#error').hidden=false;throw e});
if(heart){machine.part('corazon').add(heart.glow);}
const tubes=[path,...branches].map((curve,i)=>({curve,mesh:machine.tubes[i]}));
// En las curvas cerradas la pared interior del vidrio se cruza consigo misma y dibuja un pico: fuera los triángulos que quedan dentro del propio tubo.
for(const {curve,mesh} of tubes){const g=mesh.geometry,at=g.attributes.position,ix=g.index,pts=curve.getSpacedPoints(360),q=new THREE.Vector3(),d=new Float32Array(at.count),keep=[];
 for(let i=0;i<at.count;i++){q.fromBufferAttribute(at,i).applyMatrix4(mesh.matrixWorld);let m=9;for(const c of pts){const k=c.distanceToSquared(q);if(k<m)m=k;}d[i]=Math.sqrt(m);}
 const r=[...d].sort((a,b)=>a-b)[at.count>>1]*.97;for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(t.every(k=>d[k]>r))keep.push(...t);}
 g.setIndex(keep);}
const filters=machine.bins.map(bin=>({bin}));
const fluid=createFluid(u,serif);if(!software)scene.add(fluid.group);
const reaction=software?null:createReaction(u,fluid,[path,...branches]);if(reaction)scene.add(reaction.group);
const interior=software?null:createLight(u,fluid,reaction.tubos);if(interior)scene.add(interior.group);
const steam=createSteam(u,machine.vents,reduced);if(!software)scene.add(steam.mesh);
// Boca del fuelle: de ella cuelga el crisol.
const OUTLET=V(-1.43,-3.88,-.43);
const tubeTip=path.getPointAt(1),tubeDirection=path.getTangentAt(1),bellowsStart=tubeTip.clone().addScaledVector(tubeDirection,.10);
const bellowsRest=OUTLET.clone().add(V(0,.085,0)),bellowsEnd=bellowsRest.clone();
const bellowsCurve=new THREE.CubicBezierCurve3(bellowsStart,bellowsStart.clone().addScaledVector(tubeDirection,.29),bellowsEnd.clone().add(V(0,.24,0)),bellowsEnd);
const glyphs=new Map();const getGlyph=(s,font)=>{const k=s;if(!glyphs.has(k)){
 const g=new TextGeometry(s,{font,size:glyphSize,depth:glyphDepth,curveSegments:5,bevelEnabled:true,bevelSegments:1,bevelSize:glyphBevel,bevelThickness:glyphBevel});
 g.computeBoundingBox();const center=g.boundingBox.getCenter(V(0,0,0));g.translate(-center.x,-center.y,-center.z);glyphs.set(k,g);
}return glyphs.get(k)};
const final=createFinal(u,{font:serif,solid,metal,glass:tubeMat,software,machine,ink});root.add(final.group);
const edgeOfStone=stoneEdge(u);
// — El poema en curso: lo único de la escena que cambia al elegir otra lengua —
let letters=[],lettering=null,dust=null,backdrop=null;
// Trabaja a ratos cortos para que la máquina no se detenga mientras talla las letras nuevas.
let turno=0,cambiando=false;const hueco=()=>performance.now()-turno<(cambiando?16:7)?null:new Promise(r=>requestAnimationFrame(()=>{turno=performance.now();r();}));
async function montar(pausa=()=>{}){
 for(const l of letters){root.remove(l.o);if(l.gate)l.o.geometry.dispose();}for(const g of glyphs.values())g.dispose();glyphs.clear();olvidarTalla();
 if(lettering){root.remove(lettering.mesh);lettering.soltar();}if(dust){root.remove(dust.mesh);dust.mesh.geometry.dispose();dust.mesh.material.dispose();}
 letters=[];lettering=dust=null;const font=datos.fuente?new Font(datos.fuente):serif;
 // Sin WebGL las letras son siempre sólidas; con él pasan de humo a piedra tallada.
 const nueva=software?null:await createLettering(u,font,[path,...branches],machine.bins.map(b=>({value:b.position.y})),pausa),lista=[];
 for(const [i,ch] of letterStream.entries()){await pausa();const o=new THREE.Mesh(getGlyph(ch,font),nueva?nueva.solids[i]:ink);o.visible=false;
  if(selection[i].gate){o.geometry=stoneGeometry(ch,i,font);if(nueva){const canto=new THREE.Mesh(o.geometry,edgeOfStone);canto.matrixAutoUpdate=false;o.add(canto);}}
  root.add(o);lista.push({o,ch,i,...selection[i]});}
 if(nueva)root.add(nueva.mesh);const polvo=software?null:createDust(u);if(polvo)root.add(polvo.mesh);
 final.poner(datos);const vela=backdrop?.vela.value??1;if(backdrop){scene.remove(backdrop.mesh);backdrop.soltar();}backdrop=createBackdrop(u,datos,datos.unido);backdrop.vela.value=vela;scene.add(backdrop.mesh);
 if(pausa===hueco)await renderer.compileAsync(scene,camera).catch(()=>{});
 letters=lista;lettering=nueva;dust=polvo;
}
usar(await primero.catch(otra).catch(()=>{actual=poemas[0];return traer(actual.id);}).catch(e=>{const a=$('#error');a.textContent='No se ha podido cargar el poema. Recarga la página.';a.hidden=false;throw e;}));
const quatA=new THREE.Quaternion(),quatB=new THREE.Quaternion();
const intakeOut=path.getTangentAt(0).negate(),intakeSide=V(0,0,1).cross(intakeOut).normalize();
function samplePhysics(p){
 const stride=clip.count*8,frame=clipFrame(p,clip.frames),a=Math.floor(frame),b=Math.min(a+1,clip.frames-1),mix=frame-a;
 let count=0, discarded=[0,0],arrived=0;
 const settled=new THREE.Quaternion();
 for(const l of letters){const {o,i,gate,slot}=l,x=a*stride+i*8,y=b*stride+i*8,d=clip.data,exit=clip.exits[i];
  o.scale.setScalar(1);
  if(gate&&frame>=stoneStart(i)){o.visible=true;discarded[gate-1]++;poseStone(o,i,frame);continue;}
  if(d[x+7]){o.visible=true;count++;const m=d[y+7]?mix:0;
   o.position.set(THREE.MathUtils.lerp(d[x],d[y],m),THREE.MathUtils.lerp(d[x+1],d[y+1],m),THREE.MathUtils.lerp(d[x+2],d[y+2],m));
   quatA.set(d[x+3],d[x+4],d[x+5],d[x+6]).normalize();quatB.set(d[y+3],d[y+4],d[y+5],d[y+6]).normalize();o.quaternion.copy(quatA).slerp(quatB,m);
  }else if(frame<exit.frame&&frame>releaseTime(i)*clip.fps-28){
   // Antes de la simulación: la letra cae desde el mar de palabras hacia la boca de la tolva.
   const q=Math.max(0,releaseTime(i)*clip.fps-frame),away=.042*q+.0078*q*q;o.visible=true;
   o.position.set(d[x],d[x+1],d[x+2]).addScaledVector(intakeOut,away).addScaledVector(intakeSide,Math.sin(i*2.4)*q*q*.0016);
   o.quaternion.set(d[x+3],d[x+4],d[x+5],d[x+6]).normalize().multiply(quatB.setFromAxisAngle(intakeSide,q*.07*(i%2?1:-1)));o.scale.setScalar(1-THREE.MathUtils.smoothstep(q,14,28));
  }else if(exit.frame>=0&&frame>exit.frame){
   o.visible=true;const j=(Math.max(0,exit.frame)*clip.count+i)*8;
   const start=V(d[j],d[j+1],d[j+2]);quatA.set(d[j+3],d[j+4],d[j+5],d[j+6]).normalize();
   arrived++;const q=frame-exit.frame;let hot=0;
   // Cruza el fuelle, que es opaco, y sale convertida en metal: a partir de ahí manda la caída horneada.
   if(q<salida){const t=q/salida;nobleFirst(i,o);o.position.y-=dropNow;o.position.lerp(bellowsCurve.getPointAt(t),1-THREE.MathUtils.smoothstep(t,.6,1));o.position.lerp(start,1-THREE.MathUtils.smoothstep(t,0,.2));
    quatB.copy(o.quaternion);o.quaternion.copy(quatA).slerp(quatB,t);o.scale.set(...nobleScale.map(k=>THREE.MathUtils.lerp(1,k,t)));}
   else hot=poseNoble(o,i,frame,p,dropNow);
   if(lettering){const m=lettering.solids[i].uniforms;m.oro.value=q>salida*.6?1:0;m.calor.value=hot;}
  }else{o.visible=false;}
 }
 return {count,discarded,arrived};
}
const matColors=[edgeMat,edgeHand,faintMat];let theme='classic';
let frameDirty=true,dropNow=0;
function applyStyle(name){frameDirty=true;theme=name;document.documentElement.dataset.style=name;scenePalette=readScenePalette();const p={...scenePalette,...sceneOptions[name]};for(let key of Object.keys(sceneRoles))u[key].value.set(p[key]);u.hatch.value=p.hatch;u.edge.value=p.edge;matColors.forEach(m=>m.color.set(p.ink));faintMat.opacity=name==='minimal'?.28:.16;edgeMat.opacity=name==='avant'?.98:.90;}
scene.fog=new THREE.Fog(0x000000,5,20);
applyStyle('classic');scene.fog.color.copy(u.paper.value);await montar();
// Capítulos: con movimiento reducido la obra se ve como estas seis láminas.
const capitulos=[0,.17,.36,.64,.83,1];
const partitura=createPartitura(reduced,reduced||software),state={scroll:0};
function capitulo(p){return capitulos.reduce((best,x,i)=>Math.abs(x-p)<Math.abs(capitulos[best]-p)?i:best,0)}
history.scrollRestoration='manual'; // recargar también es empezar de cero
const lenis=new Lenis({duration:reduced?0:1.05,smoothWheel:!reduced,autoRaf:false});
lenis.on('scroll',ScrollTrigger.update);gsap.ticker.lagSmoothing(0);
const trigger=ScrollTrigger.create({trigger:'#story',start:'top top',end:'bottom bottom',onUpdate:self=>{state.scroll=self.progress;partitura.ir(self.progress);}});
const sections=$$('.poetica-chapter');
const mover=x=>lenis.scrollTo(trigger.start+(trigger.end-trigger.start)*x,{immediate:true,force:true});
$('.poetica-brand').addEventListener('click',e=>{e.preventDefault();if(cambiando)return;
 if(reduced||software)return mover(0);
 partitura.rebobinar(trigger.progress,mover);});
// — Selector. Volver atrás en un poema es rebobinar: la misma materia, al revés. Elegir otro es resetear: la máquina se
// apaga, se vacía a oscuras y arranca de cero. Elegir el que ya está puesto lo rebobina y lo interpreta otra vez —
const boton=$('.poetica-lengua'),opciones=$$('.poetica-idioma'),aviso=$('#aviso');initMenus();
const lista=$('#idiomas'),alinear=()=>{if(boton.getAttribute('aria-expanded')==='true')lista.style.left=Math.max(8,boton.getBoundingClientRect().right-lista.offsetWidth)+'px';};lista.addEventListener('toggle',alinear);addEventListener('resize',alinear);
function rotular(){
 boton.querySelector('.poetica-lengua__nombre').textContent=actual.nombre;boton.lang=actual.lang;boton.setAttribute('aria-label','Idioma del poema: '+actual.nombre);
 for(const o of opciones)o.setAttribute('aria-checked',String(o.dataset.poema===actual.id));
 const t=$('#verso');t.lang=actual.lang;t.dir=actual.dir??'ltr';t.textContent=actual.versos.join(' ')+(actual.autor?' ('+actual.autor+', '+actual.titulo+')':'');
 $('#cuenta').textContent=letterStream.length+' letras caen, chocan y giran.';backdrop.measure();}
rotular();
const quieto=reduced||software,barra=$('#progress');let telon=null,siguiente=null;
const mar=(meta,s)=>{gsap.killTweensOf(backdrop.vela);return quieto?(backdrop.vela.value=meta,null):gsap.to(backdrop.vela,{value:meta,duration:s,ease:'sine.inOut'});};
async function apagar(){canvas.classList.remove('is-lista');telon?.kill();if(quieto)return;
 telon=gsap.timeline().to(tension,{fuerza:0,duration:reseteo.apagar,ease:'sine.in'},0).to(apertura,{lejos:.05,duration:reseteo.apagar,ease:'sine.in'},0).to(barra,{value:0,duration:reseteo.apagar,ease:'sine.inOut'},0);await telon;}
function encender(){canvas.classList.add('is-lista');$('#avance').classList.remove('is-cargando');telon?.kill();if(quieto)return;
 telon=gsap.timeline().fromTo(apertura,{lejos:.09},{lejos:0,duration:reseteo.encender,ease:'power2.out'},0).fromTo(tension,{fuerza:0},{fuerza:1,duration:reseteo.encender*.7,ease:'sine.inOut'},0);}
// Nada del poema anterior pasa al siguiente: ni el punto, ni la inercia de la cámara, ni el pulso.
function vaciar(){partitura.vaciar();tension.vaciar();viaje=grua();acerca=grua();mover(0);partitura.ir(0);contado=-1;frameDirty=true;}
async function elegir(p){
 if(cambiando){siguiente=p;return;}if(p.id===actual.id){if(!quieto)partitura.rebobinar(trigger.progress,mover,()=>partitura.reproducir(0,mover));else mover(0);return;}
 cambiando=true;siguiente=null;aviso.textContent='';const vuelve=actual;partitura.parar(trigger.progress);lenis.stop();
 try{
  const carga=traer(p.id);carga.catch(()=>{});actual=p;rotular();
  // Mientras llega, la obra espera donde estaba: si la descarga falla, no se ha perdido el sitio.
  let [paquete]=await Promise.all([carga,mar(0,reseteo.deshace)]);await apagar();
  // Si entretanto se ha pedido otra lengua, se va directamente a la última.
  while(siguiente){p=actual=siguiente;siguiente=null;rotular();paquete=await traer(p.id);}
  usar(paquete);turno=performance.now();await montar(quieto?undefined:hueco);vaciar();
  const url=new URL(location);url.searchParams.set('poema',p.id);history.replaceState(null,'',url);
  rotular();aviso.lang=p.lang;aviso.textContent=[p.nombre,p.autor,p.titulo].filter(Boolean).join('. ');cambiando=false;lenis.start();
  if(siguiente&&siguiente.id!==actual.id)return elegir(siguiente);
  encender();mar(1,reseteo.mar);if(quieto)return;
  const mio=actual;gsap.delayedCall(reseteo.espera,()=>{if(!cambiando&&actual===mio&&!partitura.sonando&&trigger.progress<.004)partitura.reproducir(trigger.progress,mover);});
 }catch(e){console.error(e);actual=vuelve;rotular();aviso.lang='es';aviso.textContent='No se ha podido cargar el poema. Vuelve a intentarlo.';aviso.classList.remove('syx-sr-only');setTimeout(()=>aviso.classList.add('syx-sr-only'),6000);cambiando=false;siguiente=null;lenis.start();if(!canvas.classList.contains('is-lista'))encender();mar(1,.6);}
}
for(const o of opciones)o.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();elegir(poemas.find(p=>p.id===o.dataset.poema));});
// Quien mira manda: la rueda, el dedo o una tecla de desplazamiento interrumpen el rebobinado allí donde esté.
const soltar=e=>{if(cambiando||e.target.closest?.('.mol-menu'))return;partitura.parar(trigger.progress);};
for(const tipo of ['wheel','touchstart','pointerdown'])addEventListener(tipo,soltar,{passive:true,capture:true});
addEventListener('keydown',e=>{if(/^(Arrow|Page|Home|End| |Escape)/.test(e.key))soltar(e);},{capture:true});
let ancho=1,alto=1;const nitido=software?null:createSharpness(renderer,reaction,d=>{u.px.value=d;frameDirty=true;});
function resize(){const w=ancho=stage.clientWidth,h=alto=stage.clientHeight;frameDirty=true;if(software){canvas.width=w;canvas.height=h;}else renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();ScrollTrigger.refresh()}
new ResizeObserver(resize).observe(stage);resize();

const clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
let chapterIndex=-1;
// Peso de la grúa: la cámara persigue a la acción con un muelle crítico, que llega sin pasarse.
const grua=()=>{let x=null,v=0;return (meta,dt)=>{if(x===null||reduced||software||!camara.peso){x=meta;v=0;return x;}const w=2/camara.peso,n=Math.ceil(dt/.01),h=dt/(n||1);for(let i=0;i<n;i++){v+=((meta-x)*w*w-2*w*v)*h;x+=v*h;}return x;};};let viaje=grua(),acerca=grua();
// Al abrir, la cámara llega de un poco más lejos mientras la escena emerge del negro.
const apertura={lejos:0};let reloj=0;
const tension=createTension(reduced);
let contado=-1,quieta='',quedan=0;
function render(time){const p=reduced?capitulos[capitulo(partitura.p)]:partitura.p,foco=partitura.foco;
// Con movimiento reducido la escena es una lámina: solo se dibuja cuando cambia.
if(reduced&&!software){const k=[p,foco,state.scroll,backdrop.vela.value,ancho,alto].join();if(k!==quieta||frameDirty){quieta=k;frameDirty=false;quedan=4;}if(quedan--<=0){quedan=0;return;}}
if(nitido&&!reduced)nitido.update(time,p,cambiando);
const dt=Math.min(.1,Math.max(0,(time-reloj)/1000));reloj=time;tension.update(time,p,foco,machine.descarte(p,clip),partitura.rebobinando);const vivo=tension.vivo;let idx=capitulo(p);if(idx!==chapterIndex){chapterIndex=idx;sections.forEach((section,i)=>{section.classList.toggle('is-active',i===idx);section.inert=i!==idx;section.setAttribute('aria-hidden',String(i!==idx));});}
if(state.scroll!==contado){contado=state.scroll;barra.value=contado*100;}

const toma=pose(viaje(p,dt),acerca(foco,dt)),angle=toma.angulo,distance=toma.distancia*(1+apertura.lejos);
const target=V(...toma.mira);camera.position.set(...toma.pos).sub(target).multiplyScalar(1+apertura.lejos).add(target);
camera.lookAt(target);camera.fov=toma.fov;
// Center the cinematic composition on the full viewport; widen the lens on narrow screens.
const w=ancho,h=alto;
if(w/h<.85){const a=w/h;camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.max(1,lerp(lerp(.85,1.02,THREE.MathUtils.smoothstep(p,.86,.915)),lerp(.76,.70,THREE.MathUtils.smoothstep(a,.60,.66)),THREE.MathUtils.smoothstep(p,punto(10.2),punto(13)))/a)));}
camera.updateProjectionMatrix();
const span=camera.position.length();u.near.value=Math.max(1,span-2.5);u.far.value=span+3.5;scene.fog.near=u.near.value;scene.fog.far=u.far.value+4;camera.updateMatrixWorld();backdrop.update(p,tension.mar,{angulo:angle,cierre:-TAU,reloj:time,quieto:reduced,camara:camera,distancia:distance,fase:((vivo/latente.tic-.10)%1+1)%1,tension:tension.valor,cerca:foco});
if(heart){heart.update(vivo,tension.poder);camera.updateMatrixWorld();machine.part('corazon').getWorldPosition(u.fuego.value).applyMatrix4(camera.matrixWorldInverse);u.lumbre.value=heart.lumbre;}const live=machine.update(p,clip,vivo,tension.valor,tension.poder);dropNow=live.drop;bellowsEnd.y=bellowsRest.y-live.drop;
live.steam[4]=final.vapor(p);steam.update(live.steam,time/1000);
const now=clipFrame(p,clip.frames);filters.forEach(({bin},i)=>bin.sink(binSink(i+1,now)));if(dust)dust.update(now,canvas.height);
final.update(p,reduced?0:time/1000,canvas.height,dropNow);
samplePhysics(p);if(lettering)lettering.update(letters,clipFrame(p,clip.frames),clip,reduced?0:time/1000,camera);fluid.update(clipFrame(p,clip.frames),vivo,canvas.height);if(reaction){reaction.update(renderer,camera);interior.update(letters,reduced?0:latido(vivo));}
if(software){const k=[p.toFixed(4),foco.toFixed(3),theme].join('|');if(frameDirty||k!==lastFrame){lastFrame=k;frameDirty=false;softwareRender()}}else renderer.render(scene,camera);}
// Software projection retains the same Three.js scene, meshes, camera and depth.
let lastFrame='';
const context=software?canvas.getContext('2d'):null;
const geomCache=new WeakMap();
function meshData(g){
 if(geomCache.has(g))return geomCache.get(g);
 const attr=g.attributes.position,idx=g.index?.array;const v=[],map=new Map(),refs=[];
 for(let i=0;i<attr.count;i++){const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i),k=[x.toFixed(4),y.toFixed(4),z.toFixed(4)].join('/');let j=map.get(k);if(j===undefined){j=v.length;v.push(V(x,y,z));map.set(k,j)}refs.push(j)}
 const tris=[],edges=new Map();const n=idx?idx.length:attr.count;
 for(let i=0;i<n;i+=3){let a=refs[idx?idx[i]:i],b=refs[idx?idx[i+1]:i+1],c=refs[idx?idx[i+2]:i+2];if(a===b||b===c||a===c)continue;let norm=v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a])).normalize();let j=tris.length;tris.push([a,b,c,norm]);for(const [x,y] of [[a,b],[b,c],[c,a]]){let k=x<y?x+','+y:y+','+x;if(!edges.has(k))edges.set(k,[x,y,j,-1]);else edges.get(k)[3]=j;}}
 const result={v,tris,edges:[...edges.values()]};geomCache.set(g,result);return result;
}
const rgb=(hex)=>hex.match(/[0-9a-f]{2}/gi).map(s=>parseInt(s,16));
function blend(a,b,t){a=rgb(a);b=rgb(b);return 'rgb('+a.map((x,i)=>Math.round(lerp(x,b[i],t))).join(',')+')'}
const projected=V(0,0,0),viewed=V(0,0,0);
function project(w){projected.copy(w).project(camera);viewed.copy(w).applyMatrix4(camera.matrixWorldInverse);return [(projected.x*.5+.5)*canvas.width,(-projected.y*.5+.5)*canvas.height,-viewed.z]}
function softwareRender(){
 if(!context)return;const ctx=context,pal=scenePalette;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.lineCap='round';ctx.lineJoin='round';scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const jobs=[];
 const campo=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 function walk(o){if(!o.visible)return;if(o.isMesh&&campo.intersectsObject(o)&&o.material!==outline&&!tubes.some(t=>t.mesh===o)){const pos=o.getWorldPosition(V(0,0,0));const origin=project(pos);if(origin[2]>.05)jobs.push({z:origin[2],o});}o.children.forEach(walk)}
 walk(root);
 // Each glass segment uses the real centers, tangent and camera-facing silhouette.
 for(const {curve} of tubes){
 const rimPts=Array.from({length:141},(_,i)=>{const t=i/140,a=curve.getPointAt(t);const side=curve.getTangentAt(t).cross(camera.position.clone().sub(a).normalize()).normalize().multiplyScalar(radius);return [project(a.clone().add(side)),project(a.clone().sub(side))]});
 for(let i=0;i<140;i++){const a=rimPts[i],b=rimPts[i+1],pts=[a[0],b[0],b[1],a[1]];if(pts.every(p=>p[2]>.05))jobs.push({z:pts.reduce((x,p)=>x+p[2],0)/4,tubePts:pts});}}
 jobs.sort((a,b)=>b.z-a.z);
 const lightDir=V(-.5,.75,1).normalize();
 for(const job of jobs){
 if(job.tubePts){const [a,b,c,d]=job.tubePts;ctx.fillStyle=pal.accent+'29';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.strokeStyle=pal.ink;ctx.lineWidth=theme==='avant'?2.35:theme==='minimal'?1.5:1.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.moveTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke();continue}
 const o=job.o,g=meshData(o.geometry),pts=g.v.map(v=>project(v.clone().applyMatrix4(o.matrixWorld)));const nm=new THREE.Matrix3().getNormalMatrix(new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld));const visible=new Uint8Array(g.tris.length);const buckets=[[],[],[]];
 for(let i=0;i<g.tris.length;i++){const [ia,ib,ic,n]=g.tris[i],a=pts[ia],b=pts[ib],c=pts[ic];if(Math.min(a[2],b[2],c[2])<.06)continue;const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(area>=0)continue;visible[i]=1;const l=n.clone().applyMatrix3(nm).normalize().dot(lightDir);buckets[l<.07?0:l<.74?1:2].push([a,b,c]);}
 const typ=o.material.uniforms?.type?.value??0;const base=typ===0?pal.metal:typ===1?pal.accent:typ===2?pal.light:typ===4?pal.metal:pal.ink;
 for(let i=0;i<3;i++){ctx.beginPath();for(const [a,b,c] of buckets[i]){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath()}ctx.fillStyle=typ===3?(i===0?blend(base,pal.dark,.50):i===1?blend(base,pal.dark,.22):base):i===0?blend(base,pal.dark,.55):i===1?base:blend(base,pal.light,.30);ctx.fill();}
 if(typ!==3){ctx.strokeStyle=pal.ink;ctx.lineWidth=theme==='avant'?1.45:theme==='minimal'?.65:.9;ctx.beginPath();for(const [ia,ib,i,j] of g.edges){if(!visible[i]&&(j<0||!visible[j]))continue;if(j>=0&&visible[i]===visible[j]&&g.tris[i][3].dot(g.tris[j][3])>.82)continue;const a=pts[ia],b=pts[ib];if(a[2]<.06||b[2]<.06)continue;ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);}ctx.stroke();}
 }
}
// Los materiales de toda la obra, también los que aún no se ven, se preparan en paralelo antes del primer fotograma:
// la página responde mientras tanto y nada tropieza al aparecer.
if(!software)await Promise.all([renderer.compileAsync(scene,camera),reaction.preparar(renderer,camera)]).catch(()=>{});
// Un solo reloj: primero el scroll, luego la escena, en el mismo fotograma.
requestAnimationFrame(encender);
gsap.ticker.add(t=>{if(document.hidden)return;lenis.raf(t*1000);render(t*1000);});

