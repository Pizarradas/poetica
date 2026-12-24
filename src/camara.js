import {punto} from './partitura.js';
// La cámara. Un solo plano secuencia con una sola lente: sostiene cada plano y viaja entre ellos con peso, sin arrancar ni frenar en seco.
// Todo está escrito en p (0–1), así que es reversible. «giro» son grados alrededor de la máquina; nunca cambia de sentido.
export const camara={
 lente:32,       // grados; una focal larga y constante da escala de objeto real. No se hace zoom: se mueve la cámara
 peso:.42,       // segundos que tarda en alcanzar a la acción: el peso de la grúa (0 = pegada al scroll)
 corazon:{mira:[-.02,-2.44,-.1],distancia:3.35,altura:.16,deriva:.16} // primer plano; «deriva» es lo que se acerca mientras lo sostiene
};
// Cada plano tiene un protagonista. Dos claves seguidas con casi el mismo valor son un plano sostenido.
export const planos=[
 // 1 · El ruido. La máquina entera, quieta y lejana.
 {p:0,         mira:[0,.10,0],          distancia:22.6,altura:2.0,giro:6},
 {p:.045,      mira:[0,.30,0],          distancia:21.6,altura:2.1,giro:0},
 // 2 · La entrada. Las letras caen en la tolva.
 {p:.15,       mira:[-1.55,2.75,-.45],  distancia:12.6,altura:2.7,giro:-40},
 {p:.215,      mira:[-1.35,2.55,-.55],  distancia:11.9,altura:2.5,giro:-58},
 // 3 · El primer filtro aparta lo que sobra.
 {p:.335,      mira:[.10,1.20,-.75],    distancia:11.6,altura:1.9,giro:-116},
 {p:.41,       mira:[.35,.95,-.65],     distancia:11.2,altura:1.7,giro:-134},
 // 4 · El segundo filtro, y la caída hacia el fuego.
 {p:.56,       mira:[1.05,-.75,1.0],    distancia:11.4,altura:1.6,giro:-222},
 {p:.645,      mira:[.95,-1.20,1.0],    distancia:10.8,altura:1.6,giro:-256},
 {p:.725,      mira:[-.35,-3.10,.25],   distancia:10.8,altura:1.5,giro:-312}, // el giro pasa abierto, lejos de la cesta
 // 5 · El crisol recoge lo que queda.
 {p:.805,      mira:[-1.30,-4.35,-.30], distancia:7.6, altura:1.35,giro:-354},
 {p:.862,      mira:[-1.38,-4.55,-.36], distancia:6.6, altura:1.6,giro:-356},
 // 6 · Se funde y se cuela: la cámara baja con el metal.
 {p:.892,      mira:[-1.43,-4.86,-.38], distancia:4.7, altura:1.75,giro:-356.6},
 {p:punto(2.4),mira:[-1.43,-5.66,-.42], distancia:4.5, altura:1.35,giro:-357},
 {p:punto(4.3),mira:[-1.43,-5.95,-.42], distancia:4.6, altura:1.45,giro:-357.4},
 // 7 · El cofre.
 {p:punto(6.5),mira:[-1.43,-7.45,-.43], distancia:5.6, altura:1.75,giro:-357.8},
 {p:punto(9.0),mira:[-1.43,-7.62,-.43], distancia:5.0, altura:1.85,giro:-358.2},
 // 8 · El poema.
 {p:punto(12.6),mira:[-1.43,-7.32,-.40],distancia:3.80,altura:.88,giro:-359.6},
 {p:1,         mira:[-1.43,-7.30,-.40], distancia:3.62,altura:.78,giro:-360}
];
// Curva cúbica monótona (Fritsch–Carlson): pasa por las claves con velocidad continua y no se pasa nunca de ellas.
const P=planos.map(k=>k.p),filas=planos.map(k=>[...k.mira,Math.log(k.distancia),k.altura,k.giro*Math.PI/180]),N=P.length,C=filas[0].length;
const paso=P.slice(1).map((x,i)=>x-P[i]),cuerda=paso.map((h,i)=>filas[i].map((v,c)=>(filas[i+1][c]-v)/h));
const tangente=filas.map((_,i)=>Array.from({length:C},(_,c)=>{if(!i||i===N-1)return 0;const a=cuerda[i-1][c],b=cuerda[i][c];if(a*b<=0)return 0;const h=paso[i-1],k=paso[i],u=2*k+h,v=k+2*h;return (u+v)/(u/a+v/b);}));
function curva(p){let i=0;while(i<N-2&&p>P[i+1])i++;const h=paso[i],t=Math.min(1,Math.max(0,(p-P[i])/h)),t2=t*t,t3=t2*t;return filas[i].map((v,c)=>v*(2*t3-3*t2+1)+tangente[i][c]*h*(t3-2*t2+t)+filas[i+1][c]*(3*t2-2*t3)+tangente[i+1][c]*h*(t3-t2));}
const mezcla=(a,b,t)=>a+(b-a)*t,suave=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
// Pose para un punto p y un grado de primer plano del corazón (foco, 0–1).
export function pose(p,foco=0){
 const [x,y,z,ld,al,g]=curva(p),K=camara.corazon,mira=[x,y,z].map((v,i)=>mezcla(v,K.mira[i],foco));
 const distancia=Math.exp(mezcla(ld,Math.log(K.distancia-K.deriva*suave(p,.838,.86)),foco)),angulo=g,altura=mezcla(al,K.altura,foco);
 // Al principio gira alrededor de la columna; al bajar al crisol, alrededor de lo que mira.
 const q=Math.max(suave(p,.62,.80),foco),c=[mira[0]*q,mira[1],mira[2]*q];
 return {mira,pos:[c[0]+Math.sin(angulo)*distancia,c[1]+altura,c[2]+Math.cos(angulo)*distancia],fov:camara.lente,angulo,distancia};
}
