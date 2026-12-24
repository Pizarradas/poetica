// Comprueba que dist/ corresponde a src/. Se ejecuta después de «npm run build»:
// lo recién compilado tiene que ser igual a lo que hay en el commit.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const git=(...a)=>execFileSync('git',a,{maxBuffer:1<<28});
const lista=(...a)=>git(...a).toString().split('\0').filter(Boolean);
const cambiados=lista('diff','--name-only','-z','HEAD','--','dist'),nuevos=lista('ls-files','--others','--exclude-standard','-z','--','dist');
// La cabecera gzip de machine.bin depende del sistema operativo: se compara el contenido descomprimido.
const igual=f=>f==='dist/machine.bin'&&existsSync(f)&&gunzipSync(git('show',`HEAD:${f}`)).equals(gunzipSync(readFileSync(f)));
const distintos=[...cambiados.filter(f=>!igual(f)),...nuevos];
if(distintos.length){
 console.error('dist/ no corresponde a src/. Ejecuta «npm run build» y añade dist/ al commit:\n'+distintos.map(f=>'  '+f).join('\n'));
 process.exit(1);
}
console.log('dist/ está al día.');
