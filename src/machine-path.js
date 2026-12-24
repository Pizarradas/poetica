import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function createMachinePath(){
 const path=new THREE.CatmullRomCurve3([
 V(-1.85,3.85,-.35),V(-2.65,3.05,-.8),V(-2.15,2.35,-1.05),V(-.4,1.95,-.75),V(1.7,1.45,-.05),V(2.75,.65,.65),V(2.6,-.25,1.2),V(1.55,-.95,1.5),V(-.5,-1.5,1.12),V(-2.05,-2.15,.45),V(-1.75,-2.95,-.05)
 ],false,'centripetal');path.arcLengthDivisions=1200;return path;
}
export const radius=.62;
// Cada poema trae sus letras y las que le sobran (src/poemas.json → tipografia/idiomas.py). Se barajan siempre igual;
// el primer filtro aparta las que el poema no usa y el segundo, las repetidas que ya no hacen falta.
export let alphabet='',poemLetters=[],letterStream=[],selection=[],paso=.050;
export function usarPoema({letras,sobrantes,alfabeto,semilla=0,entrada=6.6}){
 alphabet=alfabeto;poemLetters=[...letras];const s=[...letras,...sobrantes];
 let seed=3049+semilla*7919;for(let i=s.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[s[i],s[j]]=[s[j],s[i]];}
 const slots=new Map();poemLetters.forEach((ch,i)=>{if(!slots.has(ch))slots.set(ch,[]);slots.get(ch).push(i)});
 letterStream=s;selection=s.map(ch=>!slots.has(ch)?{gate:1,slot:-1}:slots.get(ch).length?{gate:0,slot:slots.get(ch).shift()}:{gate:2,slot:-1});
 paso=Math.min(.085,entrada/s.length); // la corriente dura lo mismo, haya muchas letras o pocas
}
export const gatePositions=[.30,.65];
export const branchStart=gatePositions.map(t=>t-.055);
export function createBranches(path=createMachinePath()){
 return gatePositions.map((t,i)=>{
  const at=path.getPointAt(t),tangent=path.getTangentAt(t);
  const a=path.getPointAt(branchStart[i]), b=path.getPointAt(t-.027);
  const side=i===0?-1:1;
  const c=at.clone().addScaledVector(tangent,.42).add(V(0,-.14,side*.17));
  const d=at.clone().addScaledVector(tangent,.64).add(V(0,-.66,side*.94));
  const e=at.clone().addScaledVector(tangent,.70).add(V(0,-1.34,side*1.55));
  const branch=new THREE.CatmullRomCurve3([a,b,at,c,d,e],false,'centripetal');branch.arcLengthDivisions=600;return branch;
 });
}
export const glyphSize=.255, glyphDepth=.055, glyphBevel=.005;
// Prólogo: durante los primeros 45 fotogramas el tubo está vacío y se abre la tapa.
export const lead=45;
export const releaseTime=i=>-.55+lead/30+i*paso;
export const travelTime=5.9,approachTime=.68,clipDuration=15.5+lead/30;
// Progreso (0–1) → fotograma del clip. Desde el 12 % coincide con los planos de cámara; antes recupera el prólogo.
export function clipFrame(p,frames){p=Math.min(1,Math.max(0,p));const e=.12,m=frames-1-lead;if(p>=e)return lead+p*m;const b=-lead/(e*e);return (m-2*e*b)*p+b*p*p;}
