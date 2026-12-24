// El poema en curso. Cada lengua es un único archivo (src/physics/<id>.bin, creado por scripts/hornear.mjs) con sus letras,
// sus versos compuestos y las tres caídas simuladas: tubo, piedras y metales. «usar» lo pone en la máquina.
import {usarPoema} from './machine-path.js';
export let datos=null,clip=null,stones=null,nobles=null;
export function usar(p){({datos,clip,stones,nobles}=p);usarPoema(datos);}
const POS=5000,GIRO=16000,escala=[POS,POS,POS,GIRO,GIRO,GIRO,GIRO];
// Pistas de 7 canales en enteros de 16 bits, canal a canal y en diferencias: así se comprimen a la décima parte.
export function empaquetar({datos,clip,stones,nobles}){
 const ints=[],pista=(at,n)=>{for(let c=0;c<7;c++){let antes=0;for(let f=0;f<n;f++){const v=Math.round(at(f,c)*escala[c]);if(Math.abs(v)>32767)throw Error('fuera de escala');ints.push((v-antes)<<16>>16);antes=v;}}};
 const S=clip.count*8,vis=[];
 for(let i=0;i<clip.count;i++){let a=-1,b=-1;for(let f=0;f<clip.frames;f++)if(clip.data[f*S+i*8+7]){if(a<0)a=f;b=f;}vis.push([a,b]);pista((f,c)=>clip.data[(f?a+f-1:0)*S+i*8+c],b-a+2);}
 const suelta=l=>Object.fromEntries(Object.entries(l).map(([i,s])=>{const n=s.data.length/7;pista((f,c)=>s.data[f*7+c],n);return [i,{from:s.from,n}];}));
 const {data,...c}=clip,meta={datos,clip:{...c,vis},stones:{...stones,letters:suelta(stones.letters)},nobles:{...nobles,letters:suelta(nobles.letters)}};
 const j=new TextEncoder().encode(JSON.stringify(meta)),pad=j.length%2,out=new Uint8Array(4+j.length+pad+ints.length*2);
 new DataView(out.buffer).setUint32(0,j.length,true);out.set(j,4);out.set(new Uint8Array(new Int16Array(ints).buffer),4+j.length+pad);return out;
}
export async function desempaquetar(bytes){
 const b=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),L=new DataView(b).getUint32(0,true),m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L))),ints=new Int16Array(b,4+L+L%2);let k=0;
 const pista=(n,pon)=>{for(let c=0;c<7;c++){let v=0;for(let f=0;f<n;f++){v=(v+ints[k++])<<16>>16;pon(f,c,v/escala[c]);}}};
 const {vis,...clip}=m.clip,S=clip.count*8,D=clip.data=new Float32Array(clip.frames*S);
 vis.forEach(([a,z],i)=>{const q=i*8,P=new Float32Array(7);pista(z-a+2,(f,c,v)=>{if(f)D[(a+f-1)*S+q+c]=v;else P[c]=v;});for(let f=0;f<clip.frames;f++){if(f>=a&&f<=z)D[f*S+q+7]=1;else D.set(P,f*S+q);}});
 for(const x of [m.stones,m.nobles])for(const s of Object.values(x.letters)){const d=s.data=new Float32Array(s.n*7);pista(s.n,(f,c,v)=>{d[f*7+c]=v;});}
 return {datos:m.datos,clip,stones:m.stones,nobles:m.nobles};
}
