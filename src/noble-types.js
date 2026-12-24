// Las letras elegidas salen del fuelle convertidas en metal precioso y caen en el crisol.
// Si cambias algo de aquí, repite la caída: node scripts/bake-nobles.mjs
export const nobles=[
 {nombre:'oro',densidad:19.3,rebote:.10},
 {nombre:'plata',densidad:10.5,rebote:.18},
 {nombre:'rosa',densidad:15.0,rebote:.14},
 {nombre:'platino',densidad:21.4,rebote:.08}
];
export const nobleKind=i=>[0,1,0,2,0,3,2,0,1][(i*5+Math.floor(i/7))%9];
export const nobleScale=[.78,.78,.95];  // algo más pequeñas que en el tubo
export const salida=11;                  // fotogramas que tarda cada letra en cruzar el fuelle
// Crisol: centro del fondo, radio del fondo y de la boca, y altura.
export const crisol={c:[-1.43,-5.04,-.43],fondo:.36,boca:.75,alto:.62};
export const perfil=y=>{const k=1-Math.min(1,Math.max(0,y/crisol.alto));return crisol.fondo+(crisol.boca-crisol.fondo)*Math.sqrt(1-k*k);};
