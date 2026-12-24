import {rmSync,existsSync,copyFileSync,cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {empaquetarModelo} from '../src/modelo.js';
const require=createRequire(import.meta.url);
const root=path.dirname(require.resolve('syx-design-system/package.json'));
mkdirSync('dist/vendor',{recursive:true});mkdirSync('dist/fonts',{recursive:true});
copyFileSync(path.join(root,'dist','example-02.full.min.css'),'dist/vendor/syx.css');
copyFileSync(path.join(root,'LICENSE'),'dist/vendor/SYX-LICENSE.txt');
const grotesk='node_modules/@fontsource/space-grotesk/';cpSync(grotesk+'files/space-grotesk-latin-400-normal.woff2','dist/fonts/grotesk.woff2');cpSync(grotesk+'LICENSE','dist/fonts/grotesk-LICENSE.txt');
cpSync(path.join(root,'fonts','google-space-grotesk'),'dist/fonts/google-space-grotesk',{recursive:true});
// Las opciones del selector salen de src/poemas.json; cada una es también un enlace que se puede compartir.
const poemas=JSON.parse(readFileSync('src/poemas.json','utf8')),opcion=p=>`     <a class="mol-menu__item poetica-idioma" role="menuitemradio" aria-checked="false" data-poema="${p.id}" href="?poema=${p.id}"><bdi class="poetica-idioma__nombre" lang="${p.lang}">${p.nombre}</bdi> <bdi class="poetica-idioma__autor" lang="${p.lang}">${p.autor||p.titulo}</bdi></a>`;
writeFileSync('dist/index.html',readFileSync('src/front/index.html','utf8').replace('<!-- idiomas -->',poemas.map(opcion).join('\n')));
rmSync('dist/poemas',{recursive:true,force:true});mkdirSync('dist/poemas',{recursive:true});for(const p of poemas)if(existsSync(`src/physics/${p.id}.bin`))copyFileSync(`src/physics/${p.id}.bin`,`dist/poemas/${p.id}.bin`);
for(const p of poemas)if(p.fuente)copyFileSync(`src/fonts/poetica-${p.id}.woff2`,`dist/fonts/poetica-${p.id}.woff2`);
cpSync('src/fonts/licencias','dist/fonts/licencias',{recursive:true});
copyFileSync('src/front/poetica.css','dist/style.css');copyFileSync('src/front/compartir.jpg','dist/compartir.jpg');
writeFileSync('dist/machine.bin',gzipSync(empaquetarModelo(readFileSync('src/models/machine.glb')),{level:9}));rmSync('dist/machine.glb',{force:true});
copyFileSync('src/fonts/ruido-y-verso.woff2','dist/fonts/ruido-y-verso.woff2');
// Icono: la P de «Ruido y Verso», sacada de la propia fuente.
{const f=JSON.parse(readFileSync('src/fonts/ruido.json','utf8')),g=f.glyphs.P,t=g.o.trim().split(/\s+/);let d='',alto=0;
 for(let i=0;i<t.length;){const c=t[i++],n=()=>+t[i++],par=()=>{const x=n(),y=n();alto=Math.max(alto,y);return x+' '+-y;};
  if(c==='m'||c==='l')d+=c.toUpperCase()+par();else if(c==='q'){const fin=par();d+='Q'+par()+' '+fin;}else if(c==='b'){const fin=par();d+='C'+par()+' '+par()+' '+fin;}else if(c==='z')d+='Z';}
 const k=20/alto,x=16-(g.x_min+g.x_max)/2*k;
 writeFileSync('dist/icono.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#070707"/><path fill="#f2f2f2" transform="translate(${x.toFixed(2)} 26) scale(${k.toFixed(5)})" d="${d}"/></svg>`);}
