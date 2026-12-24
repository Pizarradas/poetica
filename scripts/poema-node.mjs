// Para los scripts de horneado: pone en la máquina el poema de la variable POEMA y da su fuente y su carpeta de trabajo.
import {readFileSync,mkdirSync} from 'node:fs';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {usarPoema} from '../src/machine-path.js';
export const lee=f=>JSON.parse(readFileSync(f,'utf8'));
export const poemas=lee('src/poemas.json');
export function datosDe(id){const {dir,unido,entrada}=poemas.find(p=>p.id===id);return {...lee('src/idiomas/'+id+'.json'),dir,unido,entrada};}
export const id=process.env.POEMA||'es',datos={...datosDe(id),semilla:+process.env.SEMILLA||0},font=new FontLoader().parse(datos.fuente??lee('src/fonts/ruido.json')),horno='.horno/'+id+'/';
mkdirSync(horno,{recursive:true});usarPoema(datos);
