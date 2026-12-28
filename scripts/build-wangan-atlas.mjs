import sharp from 'sharp';
import {stat,rename} from 'node:fs/promises';
const source='public/textures/atlases/wangan-tunnel-v1.png';
const target='public/textures/atlases/wangan-tunnel-v1.webp';
try{await stat(source);}catch(e){if(e.code==='ENOENT'){console.log('Wangan atlas source absent; fallback retained');process.exit(0);}throw e;}
const meta=await sharp(source).metadata();
if(meta.width!==1536||meta.height!==1024||meta.format!=='png')throw Error('Invalid Wangan atlas source');
await sharp(source).webp({lossless:true,effort:6}).toFile(target+'.tmp');
const out=await sharp(target+'.tmp').metadata();
if(out.width!==meta.width||out.height!==meta.height||out.format!=='webp')throw Error('Invalid Wangan WebP output');
await rename(target+'.tmp',target);
console.log('Wangan atlas bytes', (await stat(source)).size, '=>', (await stat(target)).size);
