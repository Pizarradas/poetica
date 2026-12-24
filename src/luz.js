import * as THREE from 'three';
import {branchStart,gatePositions} from './machine-path.js';
// Luz interior del tubo: el vidrio brilla desde dentro por donde pasan las letras.
// Se pinta en la pared del fondo, por detrás de todo lo que fluye: así nunca lo tapa y lo recorta a contraluz.
// La posición de la luz es la de las letras de verdad (reversible); el tiempo solo la hace respirar.
export const luz={
 fuerza:1,      // intensidad general (0 = sin luz)
 letras:.70,    // lo que alumbra el paso de las letras
 corriente:.05, // lo que alumbra el fluido por sí solo
 filtro:.45,    // cuánto se aviva al cruzar cada filtro
 canto:.85,     // luz que recoge el borde del vidrio
 estela:.022,   // largo del resplandor de cada letra (fracción de tubo)
 pulso:.22      // cuánto respira (0 = fija)
};
const W=256;
export function createLight(u,fluid,tubos){
 const campo=new Float32Array(W*3),data=new Uint8Array(W*3),tex=new THREE.DataTexture(data,W,3,THREE.RedFormat,THREE.UnsignedByteType);tex.minFilter=tex.magFilter=THREE.LinearFilter;
 const group=new THREE.Group(),{front,tail,time}=fluid.uni,latido={value:0},largo=tubos.map(t=>t.largo/tubos[0].largo);
 tubos.forEach(({geometria},row)=>{
  const S=row?`${branchStart[row-1].toFixed(4)}+s*${largo[row].toFixed(4)}`:'s';
  const m=new THREE.Mesh(geometria,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{...u,front,tail,time,latido,campo:{value:tex}},
  // Todo lo que cambia despacio (color, fuerza) se calcula por vértice; por píxel queda solo la forma cilíndrica.
  vertexShader:`uniform sampler2D campo;uniform vec3 tintaA,tintaB,tintaC,tintaFinal,tintaPoso,ink;uniform float front,tail,time,latido;varying vec4 brillo;varying vec3 n,e;
  float bump(float x,float c,float k){x=(x-c)/k;return exp(-x*x);}
  void main(){float s=uv.x,S=${S},paso=texture2D(campo,vec2(s,${((row+.5)/3).toFixed(4)})).r;
   float fluye=smoothstep(front,front-.10,S)*smoothstep(tail-.04,tail+.06,S);
   // Respira en ondas lentas que bajan con la corriente y con cada latido.
   float onda=.5+.5*sin(S*19.-time*.9+sin(S*7.+time*.23)*1.4),aire=1.+${luz.pulso.toFixed(2)}*(onda*2.-1.+latido*.6);
   ${row?'float puerta=0.;':`float puerta=(bump(S,${gatePositions[0].toFixed(3)},.030)+bump(S,${gatePositions[1].toFixed(3)},.030))*paso;`}
   float I=(paso*${luz.letras.toFixed(2)}+fluye*${luz.corriente.toFixed(2)}+puerta*${luz.filtro.toFixed(2)})*aire;
   ${row?'I*=smoothstep(.10,.34,s)*(1.-smoothstep(.86,1.,s))*.8;':'I*=smoothstep(0.,.03,s)*(1.-smoothstep(.975,1.,s));'}
   I*=step(S,front+.10)*step(tail-.12,S);
   // Las mismas tintas que reaccionan dentro: separadas arriba, una sola al final.
   float a=uv.y*6.2832+S*7.+time*.05,hecho=smoothstep(.60,.93,S);vec3 w=pow(.5+.5*cos(a-vec3(0.,2.094,4.189)),vec3(1.6));
   vec3 c=(w.x*tintaA+w.y*tintaB+w.z*tintaC)/(w.x+w.y+w.z);c=mix(c,mix(tintaC,tintaFinal,.35),hecho*.9);${row?'c=mix(c,tintaPoso,smoothstep(.12,.75,s)*.85);':''}
   brillo=vec4(pow(mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c)),vec3(1.45)),I);
   vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying vec4 brillo;varying vec3 n,e;
  void main(){if(brillo.a<.004)discard;float f=abs(dot(normalize(n),normalize(e)));
   // Más viva en el eje, se apaga hacia la pared; el canto del vidrio recoge un hilo de luz.
   float f2=f*f,x=(f-.20)/.085,canto=exp(-x*x)*${(luz.canto*.7).toFixed(3)};
   float I=brillo.a*((.30*smoothstep(.12,.9,f)+.62*f2*f2*f)*.85+canto);
   gl_FragColor=vec4((brillo.rgb+.08*canto)*1.25*(1.-exp(-I*1.1))*${luz.fuerza.toFixed(2)},1.);}`}));
  m.frustumCulled=false;m.renderOrder=-4;group.add(m);});
 return {group,update(letters,pulso=0){group.visible=fluid.group.visible;if(!group.visible)return;latido.value=pulso;campo.fill(0);
  for(const {o,tubo} of letters){if(!tubo||!o.visible)continue;const k=luz.estela/largo[tubo.row],c=tubo.v*(W-1),r=Math.ceil(k*W*2.6);
   // También alumbra el tubo principal donde nace cada desvío, para que la luz no salte al cambiar de ruta.
   for(let i=Math.max(0,Math.floor(c-r));i<=Math.min(W-1,c+r);i++){const x=(i-c)/W/k;campo[tubo.row*W+i]+=Math.exp(-x*x)*tubo.peso;}
   if(tubo.row){const S=(branchStart[tubo.row-1]+tubo.v*largo[tubo.row])*(W-1),q=tubo.peso*Math.max(0,1-tubo.v*3),R=Math.ceil(luz.estela*W*2.6);if(q>0)for(let i=Math.max(0,Math.floor(S-R));i<=Math.min(W-1,S+R);i++){const x=(i-S)/W/luz.estela;campo[i]+=Math.exp(-x*x)*q;}}}
  // Muchas letras juntas no queman: la suma se comprime.
  for(let i=0;i<campo.length;i++)data[i]=255*(1-Math.exp(-campo[i]*.55));tex.needsUpdate=true;}};
}
