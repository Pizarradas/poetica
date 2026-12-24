import * as THREE from 'three';
// El trazo de toda la máquina: contorno con presión y aristas que se pasan un poco, como en un dibujo a mano.
// No hay rayado: el volumen lo dan el claroscuro y la luz del corazón sobre lo que tiene cerca.
export const boceto={
 pulso:1,        // temblor de la mano en el contorno (0 = regla)
 fino:.55,       // grosor del contorno en las piezas pequeñas (corazón, manómetro)
 variedad:1,     // diferencias entre piezas: gris y grosor de línea (0 = todas iguales)
 sobra:.030      // cuánto se pasan de la esquina las aristas largas
};
export const sketchUniforms=px=>({px:{value:px},mano:{value:boceto.pulso},vario:{value:boceto.variedad}});
export const grano=`
uniform float px,mano,vario;
float sk_h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sk_n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sk_h(i),sk_h(i+vec2(1,0)),f.x),mix(sk_h(i+vec2(0,1)),sk_h(i+vec2(1,1)),f.x),f.y);}
`;
export const outlineMaterial=(u,grosor)=>new THREE.ShaderMaterial({uniforms:{...u,grosor:{value:grosor}},side:THREE.BackSide,vertexShader:`
attribute vec2 trazo;uniform float edge,grosor,mano,vario;varying float dep;
#include <morphtarget_pars_vertex>
void main(){vec3 transformed=position;
#include <morphtarget_vertex>
float t=.5+.5*sin(position.x*6.3+position.z*5.1+2.*sin(position.y*4.7));
// La línea engorda por abajo a la derecha, en el lado de la sombra, y adelgaza donde da la luz.
vec3 vn=normalize(normalMatrix*normal);float som=smoothstep(-.7,.8,dot(vn.xy,vec2(.55,-.83)));
float w=mix(1.,.45+.85*t,mano)*mix(1.,(.55+.80*som)*trazo.y,vario);
// La línea es tinta, no volumen: de cerca no engorda.
w*=clamp(-(modelViewMatrix*vec4(transformed,1.)).z/(projectionMatrix[1][1]*3.),.40,1.15);
vec4 q=modelViewMatrix*vec4(transformed+normal*.011*edge*grosor*w,1.);dep=-q.z;gl_Position=projectionMatrix*q;}
`,fragmentShader:`uniform vec3 ink,paper;uniform float near,far;varying float dep;void main(){gl_FragColor=vec4(mix(ink,paper,.72*smoothstep(near,far,dep)),1.);
#include <colorspace_fragment>
}`});
// Peso de cada pieza en el dibujo. linea: grosor de la silueta · arista: fuerza de las líneas interiores.
export const jerarquia=[
 [/^(columna|tolva|prensa_cuerpo)$/,{linea:1.25,arista:.75}],                       // masas
 [/^engranaje_a$/,{linea:1.25,arista:.55}],                                         // protagonista
 [/^(tolva_tapa|fuelle|rodillo_|engranaje_[bc]$|soplador_fuelle)/,{linea:1.05,arista:.42}], // su forma ya las dibuja
 [/^(collarin|aro_|corona|filtro|deposito|soportes|vapor_tubo)/,{linea:1,arista:.38}],      // finas: solo silueta
 [/^(lingotera_[ab]$|cofre_)/,{linea:1.05,arista:.32}],                                // lingotera, tapa y cierre: silueta limpia
 [/^corazon_placa/,{linea:1,arista:.34}],                                            // chapas: la junta encendida las recorta
 [/./,{linea:.8,arista:.30}]                                                          // detalle
];
export const papel=nombre=>jerarquia.find(([r])=>r.test(nombre))[1];
// Cada pieza lleva en sus vértices: un número propio entre 0 y 1 (su gris) y el grosor de su línea.
export function marcar(g,nombre){let h=2166136261;for(const c of nombre)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822519);const v=((h^h>>>13)>>>0)/4294967296,{linea}=papel(nombre),n=g.attributes.position.count,a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=v;a[i*2+1]=linea;}g.setAttribute('trazo',new THREE.BufferAttribute(a,2));}
// Lo mismo que THREE.EdgesGeometry, con claves numéricas en vez de textos: varias veces más rápido.
function aristas(g,angle){
 const P=g.attributes.position.array,ix=g.index?.array,n=ix?ix.length:P.length/3,ids=new Map(),id=new Uint32Array(P.length/3),lim=Math.cos(angle*Math.PI/180),out=[];
 for(let i=0,k=0;i<id.length;i++,k+=3){const x=Math.round(P[k]*1e4)+131072,y=Math.round(P[k+1]*1e4)+131072,z=Math.round(P[k+2]*1e4)+65536;if(x<0||x>262143||y<0||y>262143||z<0||z>131071)return new THREE.EdgesGeometry(g,angle).attributes.position.array;
  const q=x+y*262144+z*68719476736;let j=ids.get(q);if(j===undefined)ids.set(q,j=ids.size);id[i]=j;}
 const caras=new Map(),V=ids.size,v=[0,0,0];
 for(let i=0;i<n;i+=3){for(let j=0;j<3;j++)v[j]=ix?ix[i+j]:i+j;const [a,b,c]=v,A=id[a],B=id[b],C=id[c];if(A===B||B===C||C===A)continue;
  const ux=P[c*3]-P[b*3],uy=P[c*3+1]-P[b*3+1],uz=P[c*3+2]-P[b*3+2],wx=P[a*3]-P[b*3],wy=P[a*3+1]-P[b*3+1],wz=P[a*3+2]-P[b*3+2];let X=uy*wz-uz*wy,Y=uz*wx-ux*wz,Z=ux*wy-uy*wx;const l=Math.hypot(X,Y,Z)||1;X/=l;Y/=l;Z/=l;
  for(let j=0;j<3;j++){const p=v[j],q=v[(j+1)%3],r=id[q]*V+id[p],o=caras.get(r);if(o){if(X*o[2]+Y*o[3]+Z*o[4]<=lim)out.push(P[p*3],P[p*3+1],P[p*3+2],P[q*3],P[q*3+1],P[q*3+2]);caras.set(r,null);}else{const h=id[p]*V+id[q];if(!caras.has(h))caras.set(h,[p,q,X,Y,Z]);}}}
 for(const o of caras.values())if(o){const [p,q]=o;out.push(P[p*3],P[p*3+1],P[p*3+2],P[q*3],P[q*3+1],P[q*3+2]);}
 return out;
}
export function sketchEdges(g,angle,fuerza=1){
 const e=new THREE.BufferGeometry(),a=aristas(g,angle),out=[],A=new THREE.Vector3(),B=new THREE.Vector3(),d=new THREE.Vector3(),s=new THREE.Vector3(),h=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)-.5;};
 for(let i=0;i<a.length;i+=6){A.fromArray(a,i);B.fromArray(a,i+3);d.subVectors(B,A);const L=d.length();
  if(L>.13&&boceto.sobra&&fuerza>.5){d.divideScalar(L);const k=boceto.sobra*Math.min(1,L*2.2);
   s.set(h(i),h(i+1),h(i+2)).multiplyScalar(.014);out.push(...A.clone().addScaledVector(d,-k*(.5-h(i+3))).add(s).toArray(),...B.clone().addScaledVector(d,k*.4).sub(s).toArray());   // segunda pasada
   A.addScaledVector(d,-k*.5);B.addScaledVector(d,k*(.6+h(i+4)));}
  out.push(...A.toArray(),...B.toArray());}
 // Presión del lápiz: cada arista es más o menos blanca según el sitio.
 const col=new Float32Array(out.length);for(let i=0;i<out.length;i+=3){const x=out[i],y=out[i+1],z=out[i+2],v=.5+.5*Math.sin(x*4.1+z*3.3+2.2*Math.sin(y*3.7+x)),c=fuerza*(1-boceto.variedad*.45*v);col[i]=col[i+1]=col[i+2]=c;}
 e.setAttribute('position',new THREE.Float32BufferAttribute(out,3));e.setAttribute('color',new THREE.BufferAttribute(col,3));return e;
}
