import gsap from 'gsap';
// La partitura: traduce el scroll en tiempo de máquina. El scroll recorre «compases» (1 = una pantalla de scroll);
// cada uno lleva la máquina hasta un punto p (0–1). Cambiar el ritmo es cambiar los compases: las físicas,
// las letras y la cámara siguen escritas en p y no se enteran.
export const compases=[
 {hasta:.12, pantallas:1.00},                      // la tapa se abre
 {hasta:.36, pantallas:1.70},                      // entran las letras; primer filtro
 {hasta:.64, pantallas:1.95},                      // segundo filtro
 {hasta:.83, pantallas:2.30,ease:'sine.out'},      // caen en el crisol
 {hasta:.862,pantallas:2.20,corazon:true},         // pausa: la cámara se acerca al corazón, que aviva el fuego
 {hasta:.905,pantallas:1.30,ease:'sine.inOut'}     // se funden
];
// El desenlace va en segundos, no en scroll. Son dos actos: el lingote (se cuela, se enfría y cae al cofre) y la apertura (el oro se vuelve tinta y sale el pliego).
export const final={
 lingote:8.2,    // segundos del primer acto; empieza al llegar a la colada
 espera:1.00,    // pantallas de scroll con el cofre cerrado, hasta el gesto que lo abre
 abrir:7.0,      // segundos del segundo acto; empieza en el último tramo de scroll
 reposo:.40,     // pantallas de scroll que quedan después
 deshacer:2.6    // cuántas veces más rápido se deshace al subir
};
// Volver al inicio: toda la obra pasa hacia atrás, del poema al ruido.
export const rebobinado={
 segundos:5.5,   // desde el final; desde más arriba, proporcionalmente menos
 minimo:1.4,     // duración más corta
 desenlace:.42,  // parte de ese tiempo que se dedica a deshacer el cofre y el lingote
 reloj:1.6       // cuánto más deprisa giran al revés el pulso y la relojería
};
// Cambiar de poema no es volver atrás: la máquina se apaga, se vacía a oscuras y arranca de cero con el nuevo.
export const reseteo={
 deshace:.6,     // segundos en que el mar de palabras se retira mientras llega el poema nuevo
 apagar:.9,      // la máquina pierde fuerza y se va a negro (en poetica.css, --poetica-apagado dura lo mismo)
 encender:3.2,   // la cámara llega y el corazón recobra el pulso (--poetica-apertura es el fundido desde negro)
 mar:1.4,        // lo que tarda en volver el mar, ya con las palabras nuevas
 espera:1.5      // pausa ante la máquina en reposo antes de que la obra empiece sola
};
// Al elegir un poema, la obra se interpreta sola. Cualquier gesto de scroll la detiene donde esté.
export const interpreta={
 compas:2.8,     // segundos por pantalla de scroll
 arranque:1.6,   // segundos en coger velocidad
 aliento:.6      // pausa entre un acto y el siguiente
};
export const colada=compases.at(-1).hasta,duracion=final.lingote+final.abrir;
// Segundo del desenlace que corresponde a un punto p, y al revés.
export const segundo=p=>(p-colada)/(1-colada)*duracion;
export const punto=s=>colada+(1-colada)*s/duracion;
export const total=compases.reduce((n,c)=>n+c.pantallas,0)+final.espera+final.reposo;
export function createPartitura(reduced,directo=reduced){ // directo: sin transición, cada acto aparece ya terminado
 const m={p:0,foco:0},acto={t:0},tl=gsap.timeline({paused:true,defaults:{ease:'none'}});
 for(const c of compases){const at=tl.duration(),d=c.pantallas;
  tl.to(m,{p:c.hasta,duration:d,ease:c.ease??'none'},at);
  if(c.corazon)tl.to(m,{foco:1,duration:d*.40,ease:'sine.inOut'},at).to(m,{foco:0,duration:d*.32,ease:'sine.inOut'},at+d*.68);
 }
 const fin=tl.duration(),llave=fin+final.espera;tl.to({},{duration:final.espera+final.reposo},fin);
 let meta=0,cinta=null,marcha=null;const corte=fin/tl.duration();const sube=gsap.parseEase('sine.inOut');
 // El arranque suave va aparte y hay que pararlo también: si no, GSAP devuelve a la vida una interpretación ya detenida.
 const callar=()=>{if(!marcha)return;gsap.killTweensOf(marcha);marcha.kill();marcha=null;};
 return {
  ir(progreso){tl.progress(progreso);if(cinta)return;const x=tl.time()+.01,a=x>=llave?duracion:x>=fin?final.lingote:0;if(a===meta)return;meta=a;
   gsap.killTweensOf(acto);if(directo)acto.t=a;else gsap.to(acto,{t:a,duration:Math.abs(a-acto.t)/(a>acto.t?1:final.deshacer),ease:'none'});},
  get rebobinando(){return Boolean(cinta);},
  // Una sola posición «f» recorre las dos partes, la que va en segundos y la que va en scroll, para que no haya parón entre ellas.
  // mover(progreso) coloca el scroll. Devuelve la función que lo interrumpe.
  rebobinar(desde,mover,listo){if(cinta)return;callar();const k=1-rebobinado.desenlace,t0=acto.t,f0=t0>.01?k+(1-k)*t0/duracion:k*Math.min(1,desde/corte),v={f:f0};if(f0<=0)return listo?.();
   gsap.killTweensOf(acto);
   cinta=gsap.to(v,{f:0,duration:Math.max(rebobinado.minimo,rebobinado.segundos*f0),ease:'sine.inOut',
    onUpdate(){acto.t=Math.max(0,(v.f-k)/(1-k))*duracion;mover(v.f>k?corte+(Math.max(desde,corte)-corte)*(v.f-k)/Math.max(f0-k,.001):corte*v.f/k);},
    onComplete(){cinta=null;meta=0;acto.t=0;mover(0);listo?.();}});},
  // Todo a cero, sin recorrido: ni cinta, ni interpretación, ni desenlace a medias.
  vaciar(){callar();cinta?.kill();cinta=null;gsap.killTweensOf(acto);meta=0;acto.t=0;tl.progress(0);},
  get sonando(){return Boolean(marcha);},
  // Recorre los compases a ritmo constante, espera a que caiga el lingote y abre el cofre.
  reproducir(desde,mover){callar();const D=tl.duration(),v={x:desde*D},va=()=>mover(v.x/D),a=fin+.03,b=llave+.03;
   marcha=gsap.timeline({onUpdate:va,onComplete(){marcha=null;}}).to(v,{x:a,duration:Math.max(0,a-v.x)*interpreta.compas,ease:'none'}).to(v,{x:b,duration:(b-a)*1.2,ease:'sine.inOut'},'+='+(final.lingote-.2)).to(v,{x:D,duration:final.abrir,ease:'none'},'+='+interpreta.aliento);gsap.fromTo(marcha,{timeScale:.05},{timeScale:1,duration:interpreta.arranque,ease:'sine.in'});},
  parar(progreso){callar();if(!cinta)return;cinta.kill();cinta=null;meta=-1;this.ir(progreso);},
  // Punto de la máquina. Si se retrocede muy deprisa, el desenlace se recoge antes de que las letras vuelvan al tubo.
  get p(){return m.p+(1-colada)*Math.min(acto.t/duracion,sube(gsap.utils.clamp(0,1,(m.p-.845)/(colada-.845))));},
  get foco(){return reduced?+(m.foco>.5):m.foco;}
 };
}
