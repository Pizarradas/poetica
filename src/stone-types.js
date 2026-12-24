// Las letras descartadas se petrifican: cada una es de una piedra, con su densidad y su dureza.
// Si cambias algo de aquí, repite la caída: node scripts/bake-stones.mjs
export const piedras=[
 {nombre:'granito',densidad:2.70,rebote:.16},
 {nombre:'marmol',densidad:2.71,rebote:.20},
 {nombre:'pizarra',densidad:2.80,rebote:.10},
 {nombre:'arenisca',densidad:2.25,rebote:.05},
 {nombre:'basalto',densidad:3.00,rebote:.14},
 {nombre:'malaquita',densidad:3.90,rebote:.12}
];
export const stoneKind=i=>(i*7+Math.floor(i/5)*3)%piedras.length;
export const stoneScale=i=>{const w=1.0+.14*((i*13)%11)/10;return [w,w,w*1.4];}; // más gruesas: ganan cuerpo
export const engorde=.004; // cuánto engordan los trazos finos al petrificarse
export const binWall={floor:-.315,bottom:.60,top:.315,rim:.76};
