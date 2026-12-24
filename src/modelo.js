// El modelo de la máquina viaja empaquetado (dist/machine.bin): los mismos búferes del .glb en enteros, canal a canal y en
// diferencias, comprimidos con gzip. Ocupa la décima parte y aquí se devuelve a un .glb corriente, que lee GLTFLoader.
// Lo crea scripts/build-front.mjs a partir de src/models/machine.glb: el .glb exportado de Blender sigue siendo la fuente.
const NORMAL=511;
const zigzag=v=>v<0?-v*2-1:v*2,recto=v=>v&1?-(v+1)/2:v/2;
export function empaquetarModelo(glb){
 const V=new DataView(glb.buffer,glb.byteOffset,glb.byteLength),n=V.getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(glb.subarray(20,20+n))),bin=glb.subarray(28+n),altos=[],bajos=[],planos=[];
 const usos=new Map();for(const m of meta.meshes)for(const p of m.primitives){for(const o of [p.attributes,...p.targets??[]])for(const [k,a] of Object.entries(o))usos.set(a,k);usos.set(p.indices,'indice');}
 meta.accessors.forEach((a,i)=>{
  const v=meta.bufferViews[a.bufferView],uso=usos.get(i),ancho=uso==='indice'?1:3;if(!v||v.byteStride||a.sparse||a.byteOffset||!uso)throw Error('búfer inesperado en machine.glb');
  if(a.componentType!==(ancho===1?5123:5126))throw Error('tipo inesperado en machine.glb');
  const at=j=>ancho===1?new DataView(bin.buffer,bin.byteOffset+v.byteOffset+j*2,2).getUint16(0,true):new DataView(bin.buffer,bin.byteOffset+v.byteOffset+j*4,4).getFloat32(0,true);
  const plano={i,uso:ancho===1?0:uso==='NORMAL'?1:2,min:[],paso:[]};
  for(let c=0;c<ancho;c++){let lee;if(plano.uso===2){let lo=1/0,hi=-1/0;for(let k=0;k<a.count;k++){const x=at(k*3+c);lo=Math.min(lo,x);hi=Math.max(hi,x);}const paso=(hi-lo)/32767||1;plano.min.push(lo);plano.paso.push(paso);lee=k=>Math.round((at(k*3+c)-lo)/paso);}
   else lee=plano.uso===1?k=>Math.round(at(k*3+c)*NORMAL):at;
   let antes=0;for(let k=0;k<a.count;k++){const x=lee(k),d=zigzag(x-antes);antes=x;if(d>65535)throw Error('fuera de escala');altos.push(d>>8);bajos.push(d&255);}}
  planos.push(plano);});
 const j=new TextEncoder().encode(JSON.stringify({meta,planos,n:altos.length,bin:bin.length})),out=new Uint8Array(4+j.length+altos.length*2);
 new DataView(out.buffer).setUint32(0,j.length,true);out.set(j,4);out.set(altos,4+j.length);out.set(bajos,4+j.length+altos.length);return out;
}
export function desempaquetarModelo(b){
 const L=new DataView(b).getUint32(0,true),{meta,planos,n,bin}=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L))),A=new Uint8Array(b,4+L,n),B=new Uint8Array(b,4+L+n,n);
 const texto=new TextEncoder().encode(JSON.stringify(meta)),T=texto.length+3&~3,glb=new ArrayBuffer(28+T+bin),H=new DataView(glb),datos=28+T;let q=0;
 [0x46546c67,2,glb.byteLength,T,0x4e4f534a].forEach((v,i)=>H.setUint32(i*4,v,true));new Uint8Array(glb,20,T).fill(32).set(texto);H.setUint32(20+T,bin,true);H.setUint32(24+T,0x004e4942,true);
 for(const {i,uso,min,paso} of planos){const a=meta.accessors[i],de=datos+meta.bufferViews[a.bufferView].byteOffset,ancho=uso?3:1,x=uso?new Float32Array(glb,de,a.count*3):new Uint16Array(glb,de,a.count);
  for(let c=0;c<ancho;c++){let v=0;for(let k=0;k<a.count;k++){v+=recto(A[q]<<8|B[q]);q++;x[k*ancho+c]=uso===2?min[c]+v*paso[c]:v;}}
  if(uso===1)for(let k=0;k<x.length;k+=3){const l=Math.hypot(x[k],x[k+1],x[k+2])||1;x[k]/=l;x[k+1]/=l;x[k+2]/=l;}}
 return glb;
}
export const inflar=bytes=>new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
