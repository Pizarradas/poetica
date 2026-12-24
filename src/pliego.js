import * as THREE from 'three';
import {grano} from './sketch.js';
import {trazar} from './trazo.js';
// El pliego: una hoja de papel de tina que sube desenrollándose del cofre, como de una prensa.
// El poema aparece en oro líquido y, al secarse, queda en tinta negra. Solo la primera letra conserva el oro.
export const pliego={
 ancho:1.42,alto:1.34,   // tamaño de la hoja
 queda:.16,              // papel que se queda enrollado dentro del cofre
 rollo:.052,             // radio del rollo cuando no queda papel
 caja:1.20,              // ancho del verso más largo; de él sale el tamaño de la letra
 linea:.180,             // distancia entre versos
 sangria:.10,            // los versos pares entran un poco
 margen:.29              // del borde superior al primer verso
};
// Reparto según el número de versos: [distancia entre versos, margen]. Cuatro es la medida de la casa.
const reparto={2:[.250,.45],3:[.205,.35],4:[pliego.linea,pliego.margen],5:[.155,.27],6:[.132,.26]};
// Tipografía a textura: rojo = texto, verde = la inicial de oro. Los versos llegan ya compuestos (ligaduras, orden y acentos).
function componer({versos:lista,firma},rtl){const S=1440,W=S,H=Math.round(S*pliego.alto/pliego.ancho),k=S/pliego.ancho,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);
 const [linea,margen]=reparto[lista.length],largo=Math.max(...lista.map(v=>v.w)),caja=largo>16000?1.27:pliego.caja,z=Math.min((caja-pliego.sangria)/largo,linea*.72/1000),entra=r=>(r%2)*pliego.sangria,
  bloque=Math.max(...lista.map((v,r)=>v.w*z+entra(r))),x0=(pliego.ancho-bloque)/2,versos=[];
 x.globalCompositeOperation='lighter';
 const pinta=(o,px,y,z,color)=>{if(!o)return;x.beginPath();trazar(x,o,v=>(px+v*z)*k,v=>(y-v*z)*k);x.fillStyle=color;x.fill();};
 lista.forEach((v,r)=>{const w=v.w*z,px=rtl?pliego.ancho-x0-entra(r)-w:x0+entra(r),y=margen+r*linea;pinta(v.ini,px,y,z,'#ff0');pinta(v.resto,px,y,z,'#f00');versos.push([px,px+w,y]);});
 // Firma: el autor, pequeño, al pie del último verso y en el lado donde termina la lectura.
 if(firma){const f=.050/1000,w=firma.w*f,y=margen+(lista.length-1)*linea+.145,px=rtl?x0:x0+bloque-w;pinta(firma.resto,px,y,f,'#f00');versos.push([px,px+w,y]);}
 return {c,versos,linea,margen};}
export function createPliego(u,datos,uni,metalGLSL){
 const rtl=datos.dir==='rtl',{c,versos,linea,margen}=componer(datos,rtl),N=versos.length,tex=new THREE.CanvasTexture(c);tex.anisotropy=8;tex.colorSpace=THREE.NoColorSpace;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
 const own={hoja:{value:tex},sale:{value:0},pluma_:{value:versos.map(()=>-9)},seco:{value:versos.map(()=>0)},base:{value:versos.map(v=>v[2])},lado:{value:rtl?-1:1},luz:{value:0}},g=new THREE.PlaneGeometry(pliego.ancho,1,24,220);
 const curva=`uniform float sale,time;const float LARGO=${pliego.alto.toFixed(3)};
// s: distancia desde el borde de arriba. Lo que ha salido sube; el resto sigue enrollado.
vec2 papel(float s){float resta=LARGO-sale,r0=sqrt(${(pliego.rollo**2).toFixed(6)}+max(resta,0.)*.0075);
 if(s>sale){float d=s-sale,q=.0075,a=2.*(r0-sqrt(max(r0*r0-q*d,.00001)))/q,r=max(r0-q*a*.5,.004);return vec2(-cos(a)*r,-sin(a)*r);}
 float h=sale-s,n=h/LARGO,punta=smoothstep(.16,0.,s)*smoothstep(.1,.5,sale);
 return vec2(-r0-.17*h-.05*sin(n*3.1416)+.050*punta*punta+.010*sin(time*.8-h*3.2)*n,h-.012*punta);}`;
 const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,defines:{N},uniforms:{...u,...uni,...own},vertexShader:curva+`
varying vec2 q;varying vec3 n,e;varying float dentro;void main(){float s=(.5-position.y)*LARGO,E=.004;vec2 p=papel(s),t=papel(s+E)-papel(s-E);float lado=position.x/${(pliego.ancho/2).toFixed(3)};
 float comba=smoothstep(0.,.6,sale-s)*.030*lado*lado;vec3 c=vec3(position.x,p.y,p.x+comba);q=vec2(position.x+${(pliego.ancho/2).toFixed(3)},s);dentro=s-sale;
 vec3 T=normalize(vec3(0.,-t.y,-t.x)),B=normalize(vec3(1.,0.,smoothstep(0.,.6,sale-s)*.12*lado));n=normalMatrix*normalize(cross(B,T));vec4 v=modelViewMatrix*vec4(c,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}`,
 fragmentShader:grano+`uniform sampler2D hoja;uniform vec3 paper,dark,noble0,papelA,papelB,tintaA,tintaC,tintaFinal,tintaPoso,ink;uniform float pluma_[N],seco[N],base[N],lado,luz,time,sale;varying vec2 q;varying vec3 n,e;varying float dentro;${metalGLSL}
void main(){const vec2 TAM=vec2(${pliego.ancho.toFixed(3)},${pliego.alto.toFixed(3)});
 // Borde de barba, irregular como el del papel hecho a mano.
 vec2 b=min(q,TAM-q);float roto=(sk_n(q*14.)*.5+sk_n(q*75.)*.5)*.0085,canto=min(b.x,b.y)-roto;if(canto<0.)discard;
 vec3 m=normalize(n),v=normalize(e);bool dorso=dot(m,v)<0.;if(dorso)m=-m;
 // Fibras y nubes de la pasta; el relieve inclina un poco la luz.
 float pasta=sk_n(q*vec2(5.,6.))*.5+sk_n(q*17.)*.3+sk_n(q*61.)*.2,fibra=smoothstep(.80,.96,sk_n(vec2(q.x*150.+sk_n(q*9.)*22.,q.y*13.+sk_n(q*7.)*9.)));
 float dif=clamp(dot(m,normalize(vec3(-.32,.42,.85))),0.,1.),som=smoothstep(.20,.95,dif);
 vec3 c=mix(papelB,papelA,som)*(.955+.06*pasta);c=mix(c,papelB*.80,fibra*.13);c=mix(c,papelB*.72,smoothstep(.014,.0,canto)*.45);
 // La luz del cofre sube por la hoja.
 float bajo=smoothstep(.55,.0,-dentro);c*=mix(1.,.50,bajo*.75);c+=tintaC*bajo*luz*.16;
 c=mix(c,papelB*.55,clamp((1.-som)*.8+bajo*.55-.10,0.,1.)*.30);
 if(!dorso){vec2 w=q/TAM;w.y=1.-w.y;vec2 f=texture2D(hoja,w).rg,d=vec2(.0011);
  float hue=texture2D(hoja,w+vec2(-d.x,d.y)).r-texture2D(hoja,w+vec2(d.x,-d.y)).r;
  float P=pluma_[0],S=seco[0],Y=base[0];for(int i=1;i<N;i++)if(q.y>base[i]-(base[i]-base[i-1])*.72){P=pluma_[i];S=seco[i];Y=base[i];}
  float x=lado*(P-q.x)+(sk_n(q*40.)-.5)*.03,ya=smoothstep(0.,.02,x),oro=clamp(1.-S*1.25+exp(-max(x,0.)*5.)*(1.-S),0.,1.);
  // Tinta prensada en el papel: un poco de falta en el centro y el borde hundido.
  c+=hue*.10*ya;vec3 tinta=mix(dark,paper,.45)*(.80+.55*sk_n(q*90.));
  vec3 mr=normalize(m+vec3(sin(q.x*7.-time*.5)*.25+hue*.5,cos(q.y*9.+q.x*3.+time*.4)*.25+hue*.5,0.));vec3 metal=metalDe(mr,v,noble0);metal=mix(metal,brasaDe(clamp(exp(-max(x,0.)*7.)*1.3,0.,1.)),smoothstep(.1,.6,exp(-max(x,0.)*7.))*(1.-S));
  vec3 pan=mix(noble0*.46,noble0*.88,smoothstep(.2,.9,mr.y*.5+.5+hue*.4))+ink*.35*exp(-pow((q.x-.35-.35*sin(time*.4))/.05,2.));
  vec3 letra=mix(mix(tinta,pan,step(.5,f.g)),metal,smoothstep(.0,.6,oro));c=mix(c,letra,smoothstep(.24,.60,f.r)*ya);
  c+=tintaC*exp(-pow(x/.05,2.))*(1.-S)*.16*smoothstep(.13,.0,abs(q.y-(Y-.03)));
 }else c*=.80;
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
 mesh.frustumCulled=false;const va=([a,b],k)=>rtl?b+.03-(b-a+.07)*k:a-.03+(b-a+.07)*k;
 const p=new THREE.Vector3();
 return {mesh,versos,soltar(){tex.dispose();g.dispose();mesh.material.dispose();},
  // sale: 0–1 cuánto ha subido · k: avance de cada verso (0–1) · seco: cuánto se ha secado cada uno
  poner(sale,k,seco,luz){own.sale.value=.02+sale*(pliego.alto-pliego.queda-.02);own.luz.value=luz;versos.forEach((v,i)=>{own.pluma_.value[i]=k[i]<=0?(rtl?9:-9):k[i]>=1?(rtl?-9:9):va(v,k[i]);own.seco.value[i]=seco[i];});},
  // punto de la hoja donde está escribiéndose el verso i, en coordenadas del pliego
  punta(i,k){const y=versos[i][2],h=Math.max(own.sale.value-y+.03,0);return p.set(va(versos[i],k)-pliego.ancho/2,h,-.10-.17*h+.03);}};
}
