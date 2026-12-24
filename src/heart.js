import * as THREE from 'three';
import {pulso} from './machine.js';
// Corazón de caldera: dentro de un blindaje de grafito arde una bola de plasma, a la vista por las juntas y el ojo de buey.
// Late al paso de la relojería (latente.tic); las placas, las bielas y los engranajes se mueven en machine.js.
// Su fuerza («poder», 0–1) sale de la tensión de la máquina y llega a 1 en el primer plano.
export const corazon={
 plasma:1,     // luz de la bola
 golpe:.55,    // luz que suma cada latido
 radio:[.17,.275], // tamaño de la bola, en calma y al máximo
 lumbre:[.30,.85], // luz que echa sobre el metal cercano, en calma y al máximo
 halo:[.40,1.05]  // resplandor alrededor, en calma y al máximo
};
export const latido=t=>Math.min(1,pulso(t,.10,.06)+.6*pulso(t,.33,.08));
export function createHeart(u){
 const uni={beat:{value:0},time:{value:0},poder:{value:0},radio:{value:.2},halo:{value:.5}};
 // El cuerpo del corazón hace de ventana: desde su superficie se mira hacia dentro, donde flota la bola.
 const core=new THREE.ShaderMaterial({uniforms:{...u,...uni},vertexShader:`varying vec3 q,ojo;void main(){q=position;ojo=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform vec3 tintaA,tintaC,tintaFinal,tintaPoso,dark,ink;uniform float beat,time,poder,radio;varying vec3 q,ojo;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Filamentos sobre una capa de la bola: cordones finos que serpentean y se bifurcan.
float hilos(vec3 w,float r,float f){vec3 z=w*2.3+vec3(time*.10,-time*.26,time*.16)+r*1.1;z+=(vec3(n3(w*2.7+time*.32),n3(w*2.7+9.-time*.27),n3(w*2.7+21.+time*.21))-.5)*1.5;
 float a=abs(n3(z)*2.-1.),b=abs(n3(z*1.9+11.)*2.-1.),g=.030+.030*poder;return (exp(-a*a/(g*g))+.28*exp(-a/(g*4.))+.55*poder*exp(-b*b/(g*g*.6)))*f;}
void main(){vec3 d=normalize(q-ojo),c=vec3(-.05,-.09,.07),o=q-c;float R=radio*(1.+.06*beat),b=dot(o,d),m2=max(dot(o,o)-b*b,0.),x=sqrt(m2)/R;
 float P=.45+.70*poder+${corazon.golpe.toFixed(2)}*beat*(.45+.55*poder);
 // Cavidad: hierro oscuro que solo recibe la luz de la bola.
 vec3 col=mix(dark*.45,tintaPoso*.55,.30)+tintaA*P*(.42*exp(-x*x*.55)+.05);
 // Bola: gas tenue, piel luminosa en el borde, filamentos en cinco capas y un núcleo al blanco.
 if(x<1.){float gas=sqrt(1.-x*x);col=mix(col,tintaA*.55,.55*gas)+tintaA*P*.20*gas;}
 float piel=exp(-pow((x-.97)/.045,2.))+.35*exp(-pow((x-.93)/.13,2.)),e=0.;
 for(int i=0;i<5;i++){float r=1.-float(i)*.17,k=r*r*R*R-m2;if(k<0.)continue;float s=sqrt(k),pesa=.42+.12*float(i);
  vec3 A=o+d*(-b-s),B=o+d*(-b+s);e+=hilos(A/(r*R),r,pesa);e+=hilos(B/(r*R),r,pesa*.45);}
 float nucleo=exp(-x*x*(15.-6.*poder))*(.9+.9*poder)+exp(-x*x*3.2)*.42*(.4+poder);
 e=(e*.62+nucleo*1.25+piel*.34)*P*${corazon.plasma.toFixed(2)};
 col+=tintaA*min(e,1.)*.75;col=mix(col,tintaC*1.18,smoothstep(.42,1.05,e)*.88);col=mix(col,tintaFinal*1.1,smoothstep(.95,1.65,e));col=mix(col,ink*1.08,smoothstep(1.5,2.4,e));
 gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`});
 // Resplandor: uno detrás del corazón y otro, solo a mucha potencia, que se escapa por delante.
 const luz=(tam,frag,frente)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{...u,...uni},transparent:true,depthWrite:false,depthTest:!frente,blending:THREE.AdditiveBlending,vertexShader:`
varying vec2 w;void main(){w=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*${tam.toFixed(2)};${frente?'':'c.z-=.62;'} // el de detrás no corta el zócalo
gl_Position=projectionMatrix*c;}`,fragmentShader:`
uniform vec3 tintaA,tintaC;uniform float beat,halo,poder;varying vec2 w;
void main(){float f=max(1.-length(w),0.);${frag}
#include <colorspace_fragment>
}`}));m.renderOrder=9;return m;};
 const glow=new THREE.Group();glow.add(luz(2.3,`gl_FragColor=vec4(mix(tintaA,tintaC,.25*poder*f),pow(f,2.)*halo*(.45+.28*poder+.62*beat));`,false),luz(1.25,`gl_FragColor=vec4(mix(tintaA,tintaC,.55),pow(f,2.2)*smoothstep(.62,1.,poder)*(.13+.22*beat));`,true));
 return {core,glow,get lumbre(){return THREE.MathUtils.lerp(...corazon.lumbre,uni.poder.value)*(1+.55*uni.beat.value);},update(t,poder=0){const {lerp}=THREE.MathUtils;uni.time.value=t;uni.poder.value=poder;uni.beat.value=latido(t)*(.55+.55*poder);uni.radio.value=lerp(...corazon.radio,poder);uni.halo.value=lerp(...corazon.halo,poder);}};
}
