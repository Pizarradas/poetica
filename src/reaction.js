import * as THREE from 'three';
import {radius,branchStart,gatePositions} from './machine-path.js';
// Química del tubo: tres tintas entran separadas, se trenzan, reaccionan en cada filtro y acaban en una sola.
// No llenan el tubo: aparecen y desaparecen como un hálito, cada tinta a su ritmo.
// Los colores son los tokens --poetica-tinta-* de poetica.css. El scroll las hace avanzar; el tiempo solo las mece.
export const reaccion={
 escala:.36,   // resolución del cálculo respecto a la pantalla (más = más nítido y más lento)
 densidad:1,   // cuánta tinta se ve
 trenza:7,     // vueltas de las corrientes alrededor del tubo
 marmol:1,     // cuánto se deshilacha la mezcla
 halito:9,     // segundos que tarda un aliento en nacer y desvanecerse
 ausencia:.5,  // cuánto tiempo pasa el tubo a oscuras (0 = nunca, 1 = casi siempre)
 fulgor:1      // luz de la reacción en cada filtro
};
export function createReaction(u,fluid,routes){
 // Ruido 3D repetible en una textura: el volumen se recorre por píxel y debe ser barato.
 const n=32,vol=new Uint8Array(n*n*n*4);let seed=417;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const lat=[0,1,2,3].map(()=>Float32Array.from({length:512},rnd)),lat2=[0,1,2,3].map(()=>Float32Array.from({length:4096},rnd));
 const eje=m=>Array.from({length:n},(_,v)=>{const f=v/n*m,i=Math.floor(f),d=f-i;return [i%m,(i+1)%m,d*d*(3-2*d)];}),ejes={8:eje(8),16:eje(16)},mez=(a,b,t)=>a+(b-a)*t;
 const val=(L,m,x,y,z)=>{const E=ejes[m],[a,A,t]=E[x],[b,B,u]=E[y],[c,C,w]=E[z],p=b*m,P=B*m,q=c*m*m,Q=C*m*m;return mez(mez(mez(L[a+p+q],L[A+p+q],t),mez(L[a+P+q],L[A+P+q],t),u),mez(mez(L[a+p+Q],L[A+p+Q],t),mez(L[a+P+Q],L[A+P+Q],t),u),w);};
 for(let z=0,o=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<4;k++)vol[o++]=255*(val(lat[k],8,x,y,z)*.66+val(lat2[k],16,x,y,z)*.34);
 const noise=new THREE.Data3DTexture(vol,n,n,n);noise.format=THREE.RGBAFormat;noise.minFilter=noise.magFilter=THREE.LinearFilter;noise.wrapS=noise.wrapT=noise.wrapR=THREE.RepeatWrapping;noise.needsUpdate=true;
 const group=new THREE.Group(),lab=new THREE.Scene(),R=radius*.965;
 // El volumen se calcula pequeño en su propia escena; en la principal, los tubos solo lo muestran, tapados por la máquina.
 const target=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}),screen={value:new THREE.Vector2()},size=new THREE.Vector2();
 const show=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp,uniforms:{map:{value:target.texture},screen},
  vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;uniform vec2 screen;void main(){vec4 t=texture2D(map,gl_FragCoord.xy/screen);if(t.a<.004)discard;gl_FragColor=vec4(t.rgb/t.a,t.a);
#include <colorspace_fragment>
gl_FragColor.rgb*=t.a;}`});
 const tubos=[];
 routes.forEach((route,row)=>{
  const g=new THREE.TubeGeometry(route,row?90:240,R,36,false),len=route.getLength(),main=routes[0].getLength();tubos.push({geometria:g,largo:len});
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,uniforms:{...u,...fluid.uni,noise:{value:noise}},
  vertexShader:`varying float s;varying vec3 w;varying float dep;void main(){s=uv.x;w=position;vec4 q=modelViewMatrix*vec4(position,1.);dep=-q.z;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`precision highp sampler3D;uniform sampler3D noise;uniform highp sampler2D ruta;uniform float front,tail,flow,time,near,far;uniform vec3 tintaA,tintaB,tintaC,tintaFinal,tintaPoso,ink,paper;
  varying float s,dep;varying vec3 w;
  vec3 pick(int r,float t){float x=clamp((t-(${fluid.range[0].toFixed(3)}))/${(fluid.range[1]-fluid.range[0]).toFixed(3)},0.,1.)*${(fluid.width-1).toFixed(1)};int i=int(x);return mix(texelFetch(ruta,ivec2(i,r),0).xyz,texelFetch(ruta,ivec2(min(i+1,${fluid.width-1}),r),0).xyz,x-float(i));}
  float bump(float x,float c,float k){x=(x-c)/k;return exp(-x*x);}
  void main(){
   if(${row?`${branchStart[row-1].toFixed(4)}+s*${(len/main).toFixed(4)}`:'s'}>front+.12||${row?`${branchStart[row-1].toFixed(4)}+s*${(len/main).toFixed(4)}`:'s'}<tail-.18)discard;
   vec3 T=normalize(pick(${row*3},s+.004)-pick(${row*3},s-.004)),D=normalize(w-cameraPosition),P=w-pick(${row*3},s);
   // Cuerda del rayo dentro del cilindro local.
   vec3 dp=D-T*dot(D,T),pp=P-T*dot(P,T);float A=max(dot(dp,dp),.04),chord=clamp(-2.*dot(dp,pp)/A,0.,1.9);
   const int N=5;float h=chord/float(N),jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
   vec3 Nx=pick(${row*3+1},s);Nx=normalize(Nx-T*dot(Nx,T));vec3 Ny=cross(T,Nx);vec4 acc=vec4(0.);
   for(int i=0;i<N;i++){
    vec3 q=w+D*h*(float(i)+.36+.28*jit);
    float v=s+dot(q-w,T)/${len.toFixed(4)};vec3 e=q-pick(${row*3},v);float over=dot(e,T);v+=over/${len.toFixed(4)};e-=T*over;
    float x=dot(e,Nx),y=dot(e,Ny),r=length(vec2(x,y))/${R.toFixed(4)};if(r>=1.||acc.a>.95)continue;
    float S=${row?`${branchStart[row-1].toFixed(4)}+v*${(len/main).toFixed(4)}`:'v'};
    float mixd=smoothstep(.04,.62,S),done=smoothstep(.62,.93,S);
    // Las corrientes se trenzan; el avance arrastra el dibujo con las letras.
    float an=S*${reaccion.trenza.toFixed(1)}+time*.07;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));vec2 k=M*vec2(x,y)/${R.toFixed(4)};
    vec3 a=vec3(k*.17,(S-flow)*1.35+time*.006);
    vec4 n1=texture(noise,a+vec3(time*.004,0.,0.));
    // Hálito: bocanadas que recorren el tubo; cada tinta nace, brilla y se deshace con su propio pulso.
    float tb=time*${(Math.PI*2/reaccion.halito).toFixed(4)};
    vec3 ph=sin(vec3(S*7.-tb,S*9.-tb*.77+2.1,S*8.-tb*.89+4.2)+(n1.xyz-.5)*5.)+.45*sin(vec3(S*17.+tb*.43,S*15.-tb*.51+1.,S*19.+tb*.37+3.));
    float low=${(-1+reaccion.ausencia*1.7).toFixed(3)};vec3 alive=smoothstep(low,low+1.05,ph);
    if(max(alive.x,max(alive.y,alive.z))<.02)continue;
    vec4 n2=texture(noise,a*2.3+(n1.xyz-.5)*(.25+.35*mixd)*${reaccion.marmol.toFixed(2)}+vec3(0.,time*.010,0.));
    vec2 z=k+(n1.xy-.5)*(.7+1.5*mixd)*${reaccion.marmol.toFixed(2)}+(n2.zw-.5)*(.15+.9*mixd);
    vec3 dir=vec3(dot(z,vec2(0.,1.)),dot(z,vec2(.866,-.5)),dot(z,vec2(-.866,-.5)));
    vec3 W=exp((dir+(n2.xyz-.5)*(.4+3.2*mixd))*mix(6.,4.2,mixd));W/=W.x+W.y+W.z;
    vec3 col=(W.x*W.x*tintaA+W.y*W.y*tintaB+W.z*W.z*tintaC)/dot(W,W);
    float life=dot(W,alive);life=mix(life,smoothstep(low,low+1.05,ph.x*.6+ph.y*.5),done);
    float birth=life*(1.-life)*4.;                                          // brilla al nacer y al irse
    float edge=1.-max(W.x,max(W.y,W.z));                                   // donde dos tintas se tocan
    col=mix(col,tintaFinal,done*(.55+.45*smoothstep(.35,.65,n2.x)));
    ${row?'col=mix(col,tintaPoso,smoothstep(.12,.75,v)*.85);':''}
    float gate=${row?'0.':`bump(S,${gatePositions[0].toFixed(3)},.035)+bump(S,${gatePositions[1].toFixed(3)},.035)`};
    // Volutas: hay huecos para que el vidrio siga siendo negro.
    float wisp=smoothstep(.70-.27*life,.84-.20*life,n2.y*.55+n1.z*.45+.10*life),fil=1.-smoothstep(.0,.055,abs(n2.x-.5));
    float den=wisp*(.72+.5*edge)+fil*.34+gate*(.35+.5*n2.w);
    den*=life*(.55+.45*life)*(1.30-.45*smoothstep(.6,1.,life));den*=1.-smoothstep(.80,1.,r);den*=1.-.35*done;
    float f=front-n1.w*.07;den*=smoothstep(-.005,.03,S)*(1.-smoothstep(f-.05,f,S))*smoothstep(tail-n1.w*.06,tail-n1.w*.06+.05,S);
    ${row?'den*=smoothstep(.16,.40,v)*(1.-smoothstep(.80,1.,v))*.8;':'den*=1.-smoothstep(.97,1.,v);'}
    col=mix(col,ink,.07*birth);col+=col*(edge*.9+fil*.6+birth*.6)+ink*birth*fil*.22+mix(col,ink,.35)*gate*(.25+edge)*${reaccion.fulgor.toFixed(2)};
    float o=1.-exp(-den*h*2.6*${reaccion.densidad.toFixed(2)});acc.rgb+=(1.-acc.a)*o*col;acc.a+=(1.-acc.a)*o;
   }
   if(acc.a<.006)discard;gl_FragColor=vec4(mix(acc.rgb/acc.a,paper,.30*smoothstep(near,far,dep)),acc.a*.88);
#include <colorspace_fragment>
}`}));
  m.frustumCulled=false;lab.add(m);const pane=new THREE.Mesh(g,show);pane.frustumCulled=false;pane.renderOrder=-2;group.add(pane);});
 return {group,tubos,calidad:1, // resolución de las tintas en equipos lentos (la ajusta nitidez.js)
  // Deja listos los programas antes de que haga falta dibujar las tintas.
  preparar(renderer,camera){renderer.setRenderTarget(target);const listo=renderer.compileAsync(lab,camera);renderer.setRenderTarget(null);return listo;},
  update(renderer,camera){group.visible=fluid.group.visible;if(!group.visible)return;
  renderer.getDrawingBufferSize(size);screen.value.copy(size);const k=this.calidad*reaccion.escala/renderer.getPixelRatio(),w=Math.ceil(size.x*k),h=Math.ceil(size.y*k);if(target.width!==w||target.height!==h)target.setSize(w,h);
  renderer.setRenderTarget(target);renderer.clear();renderer.render(lab,camera);renderer.setRenderTarget(null);}};
}
