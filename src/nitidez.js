// Nitidez a la medida del equipo. Cada zona de la obra aprende su nivel: si el tubo, que mezcla muchas capas, no llega
// a tiempo, baja la densidad de píxeles; el corazón y el papel tienen la suya, casi siempre la máxima.
// Nunca baja de un píxel por punto de pantalla. Si después va sobrado, vuelve a subir un nivel; si ese ya falló, no insiste.
export const nitidez={
 maxima:1.7,                       // densidad máxima, aunque la pantalla ofrezca más
 niveles:[[1,1],[.84,1],[.71,1],[.59,.8],[.59,.6]], // [parte de la densidad máxima, resolución de las tintas]
 limite:21.5,                      // milisegundos por fotograma a partir de los que se considera que no llega
 paciencia:36                      // fotogramas seguidos de media antes de decidir
};
export function createSharpness(renderer,reaction,alCambiar){
 const tope=()=>Math.min(devicePixelRatio,nitidez.maxima),nivel=[0,0],fallos=[{},{}];let zona=0,media=14,cuenta=0,antes=0,puesto='',mejor=1e3;
 const densidad=n=>Math.max(Math.min(1,tope()),tope()*nitidez.niveles[n][0]);
 const poner=()=>{const n=nivel[zona],d=densidad(n),k=d+'|'+n;cuenta=-10;media=mejor<30?mejor:14;if(k===puesto)return;puesto=k;reaction.calidad=nitidez.niveles[n][1];if(Math.abs(renderer.getPixelRatio()-d)>.001){renderer.setPixelRatio(d);alCambiar(d);}};
 return {update(t,p,pausa){const z=p<.80?0:1;if(z!==zona){zona=z;poner();}
  const dt=t-antes;antes=t;if(pausa){cuenta=-30;return;}if(dt<=0||dt>120){cuenta=Math.min(cuenta,0);return;} // un tropiezo suelto no cuenta
  if(++cuenta<=0)return;media+=(dt-media)*.05;mejor=Math.min(mejor,media);const n=nivel[zona];
  if(cuenta>=nitidez.paciencia&&media>nitidez.limite&&n<nitidez.niveles.length-1){fallos[zona][n]=(fallos[zona][n]??0)+1;nivel[zona]++;poner();}
  else if(cuenta>150&&n&&media<mejor*1.25&&(fallos[zona][n-1]??0)<2){nivel[zona]--;poner();}}};
}
