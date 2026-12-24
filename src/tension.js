import * as THREE from 'three';
import {punto,final,rebobinado} from './partitura.js';
// La tensión: cuánto aprieta la máquina en cada punto del proceso, de 0 (dormida) a 1 (al límite).
// Sube con cada filtro, llega al máximo ante el corazón y se va soltando hasta el poema. De ella salen el pulso,
// la relojería, los fuelles, el vapor, el manómetro, la sangre y el mar de palabras.
export const curva=[
 [0,.10],                              // encendida, en reposo
 [.12,.20],                            // se abre la tapa
 [.36,.44],                            // primer filtro
 [.64,.68],                            // segundo filtro
 [.83,.86],                            // caen los metales
 [.846,.95],                           // la cámara va hacia el corazón (allí la lleva a 1 el primer plano)
 [.862,.84],                           // el fuego ya está dado
 [.905,.70],                           // metal fundido
 [punto(3.9),.58],                     // lingotera llena
 [punto(6.3),.46],                     // cae el lingote
 [punto(final.lingote),.22],           // cofre cerrado
 [punto(final.lingote+1.6),.30],       // un último latido al abrirlo
 [1,.05]                               // el poema: calma
];
export const ritmo={
 maquina:[.70,2.50],  // velocidad del pulso y la relojería, en calma y al límite
 mar:[.70,1.90],      // velocidad del mar de palabras
 golpe:.12,           // tirón que añade cada letra descartada
 inercia:.35          // segundos que tarda en notarse un cambio brusco
};
const {smoothstep:ss,lerp,clamp}=THREE.MathUtils;
export const tensionBase=p=>{let i=1;while(i<curva.length-1&&p>curva[i][0])i++;const [a,x]=curva[i-1],[b,y]=curva[i];return lerp(x,y,ss(p,a,b));};
// El tiempo de la máquina se acumula a la velocidad que marca la tensión: así acelera y frena sin saltos.
export function createTension(quieto){
 let antes=null,valor=null;const e={valor:0,poder:0,vivo:0,mar:0};
 return Object.assign(e,{fuerza:1, // 0 = máquina apagada; solo baja al cambiar de poema
  vaciar(){antes=valor=null;e.vivo=e.mar=0;},update(time,p,foco,golpe=0,atras=false){const dt=antes===null?0:clamp((time-antes)/1000,0,.1);antes=time;
  const meta=clamp(lerp(tensionBase(p),1,foco)+ritmo.golpe*golpe*(1-foco),0,1);valor=valor===null||quieto?meta:valor+(meta-valor)*(1-Math.exp(-dt/ritmo.inercia));
  e.valor=valor;e.poder=clamp(lerp(valor*.70,1,foco),0,1)*e.fuerza; // el corazón guarda el 30 % para el primer plano
  // Al rebobinar, el tiempo de la máquina corre al revés.
  const paso=dt*(atras?-rebobinado.reloj:1);if(!quieto){e.vivo=Math.max(.01,e.vivo+paso*lerp(...ritmo.maquina,valor));e.mar=Math.max(.01,e.mar+paso*lerp(...ritmo.mar,valor));}}});
}
