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

const compact='public/textures/atlases/wangan-tunnel-v1-256.webp';
await sharp(source).resize(768,512,{kernel:'lanczos3'}).webp({lossless:true,effort:6}).toFile(compact+'.tmp');
const small=await sharp(compact+'.tmp').metadata();if(small.width!==768||small.height!==512||small.format!=='webp')throw Error('Invalid compact atlas');
await rename(compact+'.tmp',compact);
console.log('Wangan compact atlas bytes',(await stat(compact)).size);
