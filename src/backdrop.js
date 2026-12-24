import * as THREE from 'three';
import {eco} from './final.js';
import {trazar} from './trazo.js';
// Fondo «Ruido y verso»: un mar de letras que orbita la máquina. Las corrientes las llevan, a ratos se juntan
// en palabras del poema y se deshacen; con el scroll, esas mismas letras se calman y forman los versos.
// Todo ocurre sobre la cara interior de un domo que no se dibuja: las letras se apoyan en él con su curvatura,
// las palabras corren por sus paralelos y en el suelo se tumban en anillos alrededor de la máquina.
// El domo responde a la cámara: al girar esta, cada cáscara y cada paralelo giran a su ritmo, y encajan al cerrar la vuelta.
// El tiempo mueve el mar; el progreso decide cuánto queda de él (reversible).
export const mar={
 palabras:.18,   // proporción de palabras del poema que flotan antes de llegar al verso
 sueltas:80,    // letras que nunca forman palabra; desaparecen al final
 ciclo:17,       // segundos entre que una palabra se forma, se deshace y vuelve a formarse
 corriente:1,    // velocidad de las órbitas
 oleaje:1        // altura de las olas
};
export const domo={
 radio:25,       // distancia de la máquina a la pared (la cámara llega a 15,4: siempre queda dentro)
 suelo:-8.4,       // altura del suelo
 cima:68,        // hasta qué latitud suben las letras, en grados
 claro:8,        // radio libre de letras en el suelo, alrededor de la máquina
 capas:[.66,1,1.5], // cáscaras concéntricas: cerca (grandes y rápidas), pared y lejos (menudas y lentas)
 letra:1.24,     // tamaño
 estira:1.9      // las letras del suelo se alargan, como la señalización pintada en el asfalto, para leerse en escorzo
};
// La mirada ordena el caos: donde mira la cámara las letras se juntan en palabras y los versos se tensan; al salir de su
// campo se deshilachan. Depende solo de hacia dónde mira, así que es reversible.
export const mirada={
 campo:[12,27],    // hasta qué distancia del centro de la vista aguanta entera cada palabra (cada una, la suya)
 borde:3.5,        // ancho de la franja donde se forma o se deshace
 deshecho:.80,     // cuánto se dispersan las letras de un verso roto
 retraso:5,        // en los giros, el orden llega tarde: las palabras se forman tras el paso de la cámara
 destello:.35,      // brillo de una palabra en el instante de formarse
 penumbra:.40,     // luz de lo que queda fuera de la mirada
 versos:[.12,1.25], // unos versos se encienden y otros se apagan; el giro pasa la luz de uno a otro
 corazon:.25,      // luz del fondo durante el primer plano del corazón
 silueta:.08,      // luz de las palabras detrás de la máquina (1 = no se apartan)
 hueco:[.22,.95],  // de dónde a dónde, desde el centro de la pantalla, vuelve su luz: las palabras enmarcan, no tapan
 presencia:.72     // luz de todo el fondo. Es acompañamiento: la máquina manda
};
// Inercia: lo que las letras tardan en alcanzar a la cámara es el viento que sienten.
export const giro={
 capas:[.55,.20,-.38], // cuánto gira cada cáscara por cada vuelta de cámara: + en contra (pasa más deprisa), − la acompaña (parece más lejos)
 anillos:.42,      // lo mismo para los versos: cada paralelo, a su ritmo y en su sentido; en el poema todos están en su sitio
 arrastre:.24,     // radianes que el giro se lleva a las letras antes de que se asienten
 subida:3.2,       // lo mismo cuando la cámara baja o sube
 empuje:4.5,       // cuánto se abren desde el centro cuando se acerca (y se cierran si se aleja)
 cursiva:.42,      // inclinación que les da el viento del giro (0 = siempre redondas)
 estela:.055,      // rastro que deja cada letra al pasar deprisa
 separa:.30,       // cuánto se abren las palabras al pasar
 suelta:[.25,1.4], // segundos que tarda el mar en despertar con el movimiento y en volver a calmarse
 luz:.25,          // brillo que ganan en movimiento
 muelle:[4.0,.88]  // rapidez con que se asientan y amortiguación (1 = llegan sin pasarse)
};
// Cada latido del corazón cruza el domo como una onda en el agua: levanta las letras y las enciende. Crece con la tensión.
export const onda={alcance:46,ancho:3.6,levanta:1.1,luz:.7};
// El cursor abre un claro: las letras se apartan, se encienden y se ordenan a su alrededor.
export const cursor={radio:.34,aparta:1.2,luz:.8};
export function createBackdrop(u,{mar:letras,dir:sentido},unido){
 const progress={value:0},time={value:0},brand={value:new THREE.Vector2(-1,1)},lengua={value:new THREE.Vector2(1,1)},vuelta={value:0},viento={value:0},orden={value:0},vela={value:1},alza={value:0},zoom={value:0},foco={value:new THREE.Vector2()},golpe={value:new THREE.Vector2()},raton={value:new THREE.Vector4(0,0,0,1)},lejania={value:20},plano={value:0};
 // Esquinas de la marca y del selector en coordenadas de pantalla: ahí el mar se apaga para que se lean.
 const measure=()=>{const b=document.querySelector('.poetica-brand')?.getBoundingClientRect(),l=document.querySelector('.poetica-lengua')?.getBoundingClientRect();if(b)brand.value.set(b.right/innerWidth*2-1,1-b.bottom/innerHeight*2);if(l)lengua.value.set(l.left/innerWidth*2-1,1-l.bottom/innerHeight*2);};measure();addEventListener('resize',measure);document.fonts.ready.then(measure);
 // Las piezas vienen dibujadas: letras sueltas o, en las escrituras ligadas, la forma exacta que toma cada una en su palabra.
 const P=letras.piezas,cols=Math.ceil(Math.sqrt(P.length)),cell=128,c=document.createElement('canvas');c.width=c.height=cols*cell;const x=c.getContext('2d');x.fillStyle='#fff';
 P.forEach((p,i)=>{if(!p.o)return;const k=84/1000,ox=(i%cols+.5)*cell-p.a/2*k,oy=(Math.floor(i/cols)+.5)*cell+(sentido==='rtl'?230:350)*k;x.beginPath();trazar(x,p.o,v=>ox+v*k,v=>oy-v*k);x.fill();});
 const tex=new THREE.CanvasTexture(c);
 const RD=domo.radio,top=domo.cima*Math.PI/180*RD,low=domo.claro-RD,step=domo.letra*1.52,em=84/cell*domo.letra;let s=77;const rnd=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 const aire=(unido?1:1.12)*em/1000,blanco=em*.78;
 // «v» recorre el perfil del domo: negativo en el suelo (0 = zócalo), positivo pared arriba.
 const ring=v=>v>0?RD*Math.cos(v/RD):RD+v;
 const chaos=[],verse=[],glyph=[],word=[],flow=[];
 let turno=0;const centre=forms=>{const c=rnd(),shell=domo.capas[c<.10?0:c<.66?1:2],a=rnd(),v=a<.26?low+(1-Math.pow(rnd(),1.5))*-low:Math.pow(rnd(),1.25)*top;
  return {az:forms?(turno++*2.39996+rnd()*.5)%(Math.PI*2):rnd()*Math.PI*2,v:forms?(Math.round(v/step/1.5)+.35)*step*1.5:v,shell,phase:rnd(),speed:(shell<1?1.5:shell>1?-.7:1)*(.010+rnd()*.010)};}; // cada cáscara gira a su ritmo; la lejana, al revés
 const add=(id,z,visible,k,offset,forms)=>{
  const a=rnd()*Math.PI*2,d=1.6+rnd()*4.2;chaos.push(Math.cos(a)*d,Math.sin(a)*d*.8,rnd(),(rnd()-.5)*2.6);
  verse.push(z.az,z.v,visible,forms);glyph.push(id,rnd());word.push(k.az,k.v,k.shell,offset);flow.push(k.phase,k.speed);};
 for(let r=0,v=low+step/2;v<top;v+=v<-step?step*1.75:step,r++){ // cada anillo repite un verso real alrededor de la máquina
  const turn=Math.PI*2*ring(v),n=letras.versos.length,verso=letras.versos[(n*9-r%(n*9))%n],len=verso.w*aire+blanco,times=Math.max(1,Math.floor(turn/len)),k=unido?1:turn/(times*len);let at=r*5.3;
  for(let t=0;t<times;t++,at+=turn/times)for(const palabra of verso.p){
   const visible=rnd()<mar.palabras?1:0,forms=palabra.length>1?1:0,own=centre(1),a=palabra[0],z=palabra.at(-1),medio=(Math.min(a[1],z[1])+Math.max(a[1],z[1]))/2;
   for(const [id,px] of palabra)add(id,{az:Math.PI*2-(at+px*aire*k)/ring(v),v},visible,forms?own:centre(0),forms?(px-medio)*aire:0,forms);}}
 for(let i=0;i<mar.sueltas;i++)add(letras.sueltas[Math.floor(rnd()*letras.sueltas.length)],{az:rnd()*Math.PI*2,v:rnd()*top},-1,centre(0),0,0);
 const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 for(const [n,a,z] of [['chaos',chaos,4],['verse',verse,4],['glyph',glyph,2],['word',word,4],['flow',flow,2]])g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(a),z));
 g.instanceCount=glyph.length/2;
 const resuena={value:0};
 const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...u,progress,time,eco:resuena,lejania,plano,brand,alza,zoom,foco,golpe,raton,lengua,vela,cols:{value:cols},vuelta,viento,orden,map:{value:tex}},transparent:true,depthWrite:false,
 defines:{RD:RD.toFixed(3),LOW:low.toFixed(3),TOP:top.toFixed(3),SUELO:domo.suelo.toFixed(3),TAM:domo.letra.toFixed(3),ESTIRA:domo.estira.toFixed(3)},
 vertexShader:`attribute vec4 chaos,verse,word;attribute vec2 glyph,flow;uniform float lejania,plano,progress,time,eco,vuelta,viento,orden,vela,cols,alza,zoom;uniform vec2 brand,lengua,foco,golpe;uniform vec4 raton;varying vec2 w,celda;varying float o,oro,velo,rastro;
 float anillo(float v){return v>0.?RD*cos(v/RD):RD+v;}
 float gira(float a){return a-6.28319*floor(a/6.28319+.5);}
 // Distancia, sobre el domo, entre un punto y el centro de la vista.
 vec2 desde(float az,float v){return vec2(gira(az-foco.x)*max(anillo(v),9.),v-foco.y);}
 float entera(vec2 q,float azar){float u=mix(${mirada.campo[0].toFixed(1)},${mirada.campo[1].toFixed(1)},azar);q.x+=viento*${mirada.retraso.toFixed(1)};return 1.-smoothstep(u-${mirada.borde.toFixed(1)},u+${mirada.borde.toFixed(1)},length(q*vec2(.85,1.15)));}
 vec3 punto(vec2 dir,float v,float k){float la=max(v,0.)/RD;return vec3(dir.x*anillo(v)*k,SUELO+RD*sin(la)*k,dir.y*anillo(v)*k);}
 void main(){
  float seed=glyph.y,loose=step(verse.z,-.5),fuerza=abs(viento),mueve=min(1.,fuerza+abs(alza)+abs(zoom));
  float llega=smoothstep(seed*.33+.27,seed*.33+.64,progress),oculta=1.-step(.5,abs(verse.z)),calm=max(llega,oculta); // las ocultas ya están en su verso
  float poema=smoothstep(.90,.965,progress),cerca=step(word.z,.9),lejos_=step(1.1,word.z);                          // ante el poema todo está en su sitio
  // — Mar: la palabra recorre su paralelo; la cáscara tiene su engranaje y el viento se la lleva entera (o letra a letra, si va suelta)
  float shell=word.z,az=word.x+time*flow.y*${mar.corriente.toFixed(2)};
  az-=vuelta*(cerca>.5?${giro.capas[0].toFixed(3)}:lejos_<.5?${giro.capas[1].toFixed(3)}:${giro.capas[2].toFixed(3)});
  float peso=mix(seed,flow.x,verse.w),toca=(.35+.9*peso)*(1.+.7*cerca-.5*lejos_);
  az+=viento*${giro.arrastre.toFixed(3)}*toca;
  float vm=word.y+alza*${giro.subida.toFixed(2)}*toca;
  // Se forma a su tiempo cuando la cámara descansa, y donde ella mira cuando se mueve. El cursor también la llama.
  float ph=fract(time/${mar.ciclo.toFixed(1)}+flow.x+(seed-.5)*.07),ciclo=smoothstep(.04,.30,ph)*(1.-smoothstep(.60,.90,ph));
  vec4 cp=projectionMatrix*modelViewMatrix*vec4(punto(vec2(sin(az),cos(az)),clamp(vm,LOW,TOP),shell),1.);vec2 dc=(cp.xy/max(cp.w,.01)-raton.xy)*vec2(raton.w,1.);
  float llama=raton.z*step(.01,cp.w)*exp(-dot(dc,dc)/${(cursor.radio**2*2.2).toFixed(4)});
  float vista=entera(desde(az,vm),clamp(fract(flow.x*7.3)+(seed-.5)*.16,0.,1.));
  float form=verse.w*max(mix(ciclo,vista,orden),llama);
  float sw=time*(.08+seed*.10)*sign(flow.y)+seed*6.283;vec2 e=chaos.xy;e=vec2(e.x*cos(sw)-e.y*sin(sw),e.x*sin(sw)+e.y*cos(sw));
  float tilt=sin(flow.x*40.+time*.22)*.05;
  vec2 d=mix(e,vec2(word.w*(1.+${giro.separa.toFixed(3)}*fuerza),word.w*tilt),form);
  float wave=(sin(az*2.+time*.42+shell*9.)*.8+sin(az*5.-time*.31+shell*4.)*.35)*${mar.oleaje.toFixed(2)}*smoothstep(-6.,4.,word.y)*(1.+.8*fuerza);
  float v=clamp(vm+d.y+wave,LOW,TOP);az-=d.x/(max(anillo(v),5.)*shell);
  float spin=mix(chaos.w+sin(time*(.14+seed*.2)+seed*20.)*.55,tilt,form);
  // — Verso: cada paralelo gira a su ritmo; se tensa donde se mira y se deshilacha en los bordes, y ondea con el viento
  vec2 an=vec2(sin(verse.y*2.399),fract(verse.y*3.17));
  float va=verse.x-vuelta*${giro.anillos.toFixed(3)}*an.x+viento*${giro.arrastre.toFixed(3)}*(.25+.6*an.y),vv0=verse.y;
  float sana=max(entera(desde(va,vv0),clamp(.38+.62*fract(verse.y*5.7+floor(verse.x*2.5)*.37)+(seed-.5)*.34,0.,1.)),poema),roto=(1.-sana)*${mirada.deshecho.toFixed(2)};
  float olas=(sin(va*5.+time*.55+verse.y)*(.22+1.1*mueve)+alza*${(giro.subida*.55).toFixed(2)}*(.4+.9*an.y))*(1.-poema)*smoothstep(-4.,3.,verse.y);
  va-=e.x*roto/max(anillo(vv0),7.);vv0=clamp(vv0+e.y*roto+olas,LOW,TOP);
  float asoma=smoothstep(an.y*.45,an.y*.45+.55,orden)*sana;
  // Se mezclan por dirección para no atravesar nunca la máquina.
  vec2 dir=normalize(mix(vec2(sin(az),cos(az)),vec2(sin(va),cos(va)),calm)+vec2(1e-4,0.));
  float vv=mix(v,vv0,calm),k=mix(shell*(1.-chaos.z*.07*(1.-form)),1.,calm),ro=mix(spin,(chaos.w+sin(time*.2+seed*20.)*.4)*roto,calm);
  // Acercarse abre el mar desde el centro de la vista; cada latido lo levanta al pasar.
  float ang=atan(dir.x,dir.y);vec2 q0=desde(ang,vv);float dq=length(q0);vec2 fuera=q0/max(dq,1.);
  float cresta=exp(-pow((dq-golpe.x)/${onda.ancho.toFixed(2)},2.))*golpe.y*(1.-poema);
  vec2 abre=fuera*(zoom*${giro.empuje.toFixed(2)}*(.5+.7*seed)*smoothstep(0.,14.,dq)*(1.-poema)+cresta*${onda.levanta.toFixed(2)});
  ang+=abre.x/max(anillo(vv),7.);dir=vec2(sin(ang),cos(ang));vv=clamp(vv+abre.y,LOW,TOP);
  // Apoyo en el domo: T sigue el paralelo y B sube por el meridiano (en el suelo, se aleja del centro).
  float la=max(vv,0.)/RD;vec3 T=vec3(-dir.y,0.,dir.x),B=vv>0.?vec3(-sin(la)*dir.x,cos(la),-sin(la)*dir.y):vec3(dir.x,0.,dir.y),c3=punto(dir,vv,k);
  vec4 mid=modelViewMatrix*vec4(c3,1.),c=projectionMatrix*mid;vec2 m=c.xy/max(c.w,.001),dr=(m-raton.xy)*vec2(raton.w,1.);
  float claro=raton.z*step(.01,c.w)*exp(-dot(dr,dr)/${(cursor.radio**2).toFixed(4)});
  vec2 huye=normalize(dr+vec2(1e-3))*claro*${cursor.aparta.toFixed(2)}*-mid.z/30.*(1.-.6*max(form*(1.-calm),0.));
  c3+=huye.x*vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])+huye.y*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);mid.xy+=huye;
  vec2 q=position.xy*TAM*mix(.80+.45*seed*(1.-form)+.20*form,1.+.12*cresta,calm);q.y*=1.+.35*abs(alza)*(1.-poema);q=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*q;q.x+=q.y*viento*${giro.cursiva.toFixed(3)}*mix(.6+.8*seed,1.,max(form,calm));
  vec4 p=modelViewMatrix*vec4(c3+T*q.x+B*q.y*mix(ESTIRA,1.,smoothstep(-2.5,.0,vv)),1.);
  float fila=floor((glyph.x+.5)/cols);celda=vec2(glyph.x-fila*cols,cols-1.-fila);w=uv;
  // — Luz: cae con la distancia, sigue a la mirada y se aparta de la silueta de la máquina
  float near=1.-smoothstep(20.,68.,-mid.z),suelo=1.-smoothstep(-2.5,0.,vv);
  float sea=abs(verse.z)*mix((.04+.20*near)*(.45+.55*seed),.16+.74*near,form*form)*(1.-.38*cerca-.25*lejos_)*${unido?'.78':'1.'};
  float turno=.5+.5*sin(verse.y*2.1+vuelta*2.6+time*.10),verso=mix(mix(${mirada.versos[0].toFixed(2)},${mirada.versos[1].toFixed(2)},smoothstep(.45,.95,turno)),1.,poema);
  float fijo=(.08+.24*near)*(1.-loose)*verso*${unido?'.80':'1.'}*mix(1.,.50,roto);
  o=mix(sea,fijo,calm)*mix(1.,max(llega,asoma*.75),oculta);
  o*=1.+.55*suelo;o*=smoothstep(LOW,LOW+4.,vv)*(1.-.6*smoothstep(TOP-8.,TOP,vv));
  float mira=exp(-dq*dq/480.),nace=mix(form*(1.-form)*orden,sana*(1.-sana)*mueve,calm)*4.;
  o*=mix(mix(${mirada.penumbra.toFixed(2)},1.15,mira),1.,poema)*(1.+${giro.luz.toFixed(3)}*mueve*mira+${mirada.destello.toFixed(2)}*nace+${onda.luz.toFixed(2)}*cresta+${cursor.luz.toFixed(2)}*claro);
  o*=${mirada.presencia.toFixed(2)}*mix(${mirada.silueta.toFixed(2)},1.,max(smoothstep(${mirada.hueco[0].toFixed(2)},${mirada.hueco[1].toFixed(2)},length(m*vec2(1.,.55))),poema));
  o*=mix(smoothstep(lejania-1.,lejania+6.,-mid.z),smoothstep(3.,9.,-mid.z),suelo)*mix(1.,${mirada.corazon.toFixed(2)},plano); // nada cruza por delante de la máquina
  // eco: el oro del poema se propaga por los versos del domo desde detrás de la hoja, y luego respira
  float lejos=length(vec2(acos(clamp(dot(dir,vec2(-.1197,-.9928)),-1.,1.))*RD,vv-1.)),frente=eco*62.-4.;
  float viva=exp(-pow((lejos-mod(time*5.,75.))/5.,2.))*smoothstep(.9,1.,eco),cima=exp(-pow((lejos-frente)/4.5,2.));
  oro=(1.-loose)*calm*smoothstep(0.,.05,eco)*smoothstep(frente+3.,frente-3.,lejos);
  o*=1.+oro*(-.42+.55*viva)+.9*cima*(1.-loose)*calm*step(.001,eco)*(1.-eco);oro*=.62+.38*viva;
  o*=1.-.9*(1.-smoothstep(brand.x+.02,brand.x+.16,m.x))*smoothstep(brand.y-.14,brand.y-.04,m.y);
  o*=1.-.9*smoothstep(lengua.x-.16,lengua.x-.02,m.x)*smoothstep(lengua.y-.14,lengua.y-.04,m.y);
  o*=smoothstep(seed*.6,seed*.6+.4,vela); // al cambiar de lengua, el mar se deshace letra a letra y vuelve en la nueva
  // detrás del cofre, el fondo calla
  vec2 z=(m-vec2(0.,-.08))/vec2(.62,.62);o*=1.-.88*smoothstep(.951,.969,progress)*(1.-smoothstep(.55,1.25,length(z)));
  // Enfoque: la pared está nítida; lo que pasa cerca se ve borroso, y lo lejano, algo velado. El movimiento deja rastro.
  velo=(1.-calm)*(1.7*cerca+.5*lejos_)*(1.-.5*form);rastro=viento*${giro.estela.toFixed(3)}*(1.+.8*cerca*(1.-calm))*(1.-poema);
  gl_Position=o<.004?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
 fragmentShader:`uniform sampler2D map;uniform float cols;uniform vec3 light,ink,tintaC,tintaFinal;varying vec2 w,celda;varying float o,oro,velo,rastro;
 float ve(float x){vec2 q=vec2(clamp(w.x+x,.01,.99),clamp(w.y,.01,.99));return texture2D(map,(celda+q)/cols,velo).a;}
 void main(){float m=abs(rastro)<.004?ve(0.):ve(0.)*.46+ve(rastro*.5)*.32+ve(rastro)*.22;if(m*o<.004)discard;gl_FragColor=vec4(mix(mix(light,ink,.35),mix(tintaC,tintaFinal,.35),oro),min(m*o,.92));
#include <colorspace_fragment>
}`}));mesh.frustumCulled=false;mesh.renderOrder=-5;
 // Un muelle persigue cada movimiento de la cámara; lo que le falta por alcanzarla es el viento que sienten las letras.
 const muelle=ganancia=>{let sigue=null,vel=0;return (meta,dt,quieto)=>{if(sigue===null||quieto){sigue=meta;vel=0;return 0;}const [w,z]=giro.muelle,n=Math.ceil(dt/.012),h=dt/(n||1);for(let i=0;i<n;i++){vel+=((meta-sigue)*w*w-2*z*w*vel)*h;sigue+=vel*h;}return Math.tanh((sigue-meta)*ganancia);};};
 const enGiro=muelle(4.2),enAlto=muelle(1.1),enZoom=muelle(.55),dir=new THREE.Vector3(),dedo={x:0,y:0,f:0,meta:0};let antes=0;
 const mueve=e=>{if(e.pointerType!=='mouse')return;dedo.meta=1;dedo.tx=e.clientX/innerWidth*2-1;dedo.ty=1-e.clientY/innerHeight*2;if(dedo.f<.02){dedo.x=dedo.tx;dedo.y=dedo.ty;}},sale=()=>{dedo.meta=0;};
 addEventListener('pointermove',mueve,{passive:true});document.documentElement.addEventListener('pointerleave',sale);
 return {mesh,vela,soltar(){removeEventListener('resize',measure);removeEventListener('pointermove',mueve);document.documentElement.removeEventListener('pointerleave',sale);tex.dispose();g.dispose();mesh.material.dispose();},measure,
 update(p,t,{angulo=0,cierre=0,reloj=0,quieto=true,camara,distancia=0,fase=0,tension=0,cerca=0}={}){
  const dt=Math.min(.1,Math.max(0,(reloj-antes)/1000));antes=reloj;vuelta.value=angulo-cierre;lejania.value=distancia;plano.value=cerca;
  viento.value=enGiro(angulo,dt,quieto);alza.value=enAlto(camara.position.y,dt,quieto);zoom.value=enZoom(distancia,dt,quieto);
  const vivo=Math.max(Math.abs(viento.value),Math.abs(alza.value),Math.abs(zoom.value)),meta=quieto?1:THREE.MathUtils.smoothstep(vivo,.08,.45);orden.value+=(meta-orden.value)*(quieto?1:1-Math.exp(-dt/giro.suelta[meta>orden.value?0:1]));
  // Dónde cae la mirada: el punto de la pared del domo que queda en el centro de la vista.
  camara.getWorldDirection(dir);const o=camara.position,a=dir.x*dir.x+dir.z*dir.z||1e-6,b=o.x*dir.x+o.z*dir.z,c=o.x*o.x+o.z*o.z-RD*RD,k=(-b+Math.sqrt(Math.max(0,b*b-a*c)))/a,y=(o.y+dir.y*k-domo.suelo)/RD;
  foco.value.set(Math.atan2(o.x+dir.x*k,o.z+dir.z*k),THREE.MathUtils.clamp(y>0?Math.asin(Math.min(1,y))*RD:y*RD,-6,top));
  golpe.value.set(fase*onda.alcance,quieto?0:Math.pow(tension,1.6)*THREE.MathUtils.smoothstep(fase,0,.05)*(1-fase));
  const s=1-Math.exp(-dt*9);dedo.x+=((dedo.tx??0)-dedo.x)*s;dedo.y+=((dedo.ty??0)-dedo.y)*s;dedo.f+=((quieto?0:dedo.meta)-dedo.f)*(1-Math.exp(-dt*5));raton.value.set(dedo.x,dedo.y,dedo.f*(1-THREE.MathUtils.smoothstep(p,.93,.97)),camara.aspect);
  progress.value=p;resuena.value=eco(p);time.value=t;}};
}
