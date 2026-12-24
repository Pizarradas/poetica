import { readFileSync,writeFileSync } from 'node:fs';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
for(const family of ['ruido','grotesk']){
 const b=readFileSync('src/fonts/'+family+'.ttf');
 const data=new TTFLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 if(!data.glyphs['Ñ']||!data.glyphs['A'])throw Error('Missing Spanish glyphs');
 writeFileSync('src/fonts/'+family+'.json',JSON.stringify(data));
 console.log(family,Object.keys(data.glyphs).length,'glyphs');
}
