import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {rename,readFile} from 'node:fs/promises';
const source='public/textures/atlases/wangan-tunnel-v2.webp';
const png='public/textures/atlases/wangan-tunnel-v2.png';
const a=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const b=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
if(a.info.width!==1536||a.info.height!==1024||b.info.width!==1536||b.info.height!==1024||!a.data.equals(b.data))throw Error('V2 atlas dimensions or lossless pixel identity invalid');
for(const tile of [256,128,64]){const compact='public/textures/atlases/wangan-tunnel-v2-'+tile+'.webp';await sharp(source).resize(tile*3,tile*2,{kernel:'mitchell'}).webp({lossless:true,effort:4}).toFile(compact+'.tmp');await rename(compact+'.tmp',compact);}
console.log('V2 atlas verified against PNG; original assets untouched');

 const verifiedViaductHashes={"basecolor":"a6b6911e6254e9b2ab7fc5eee02f50e81a4a152e24eb4d3372422288a0604392","normal":"49cec9a0dea28f562e373e2bfc78db19045a23e06b73827afaccf74d0036b391","orm":"037c491f7c8aef5c69cf7dedc22972b56627b15f2e6e289dd5abab304246ef2f"};
 // Viaduct: all maps share the same pixel grid. The optional PNG originals
 // are independently compared when supplied; absent originals are not claimed verified.
 for(const channel of ['basecolor','normal','orm']){
  const prefix='public/textures/atlases/wangan-viaduct-v1-'+channel;
  const bytes=await readFile(prefix+'.webp');
  if(createHash('sha256').update(bytes).digest('hex')!==verifiedViaductHashes[channel])throw Error('Unverified viaduct source revision: '+channel);
  let lossless=false;
  for(let offset=12;offset+8<=bytes.length;){const tag=bytes.toString('ascii',offset,offset+4),size=bytes.readUInt32LE(offset+4);if(tag==='VP8L')lossless=true;if(tag==='VP8 ')throw Error('Lossy viaduct atlas: '+channel);offset+=8+size+(size%2);}
  if(!lossless)throw Error('Expected lossless WebP: '+channel);
  const {data,info}=await sharp(bytes).removeAlpha().raw().toBuffer({resolveWithObject:true});
  if(info.width!==1536||info.height!==1024||info.channels!==3)throw Error('Invalid viaduct atlas: '+channel);
  const original=await readFile(prefix+'.png').catch(error=>{if(error.code==='ENOENT')return null;throw error;});
  if(original){const png=await sharp(original).ensureAlpha().raw().toBuffer({resolveWithObject:true}),webp=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(png.info.width!==info.width||png.info.height!==info.height||png.info.channels!==4||!webp.data.equals(png.data))throw Error('Viaduct PNG/WebP mismatch: '+channel);}
  else console.log('Viaduct PNG not in repository; verified source SHA-256: '+channel);
  // Aligned 2x2 box filter does not cross any region boundary; normalize averaged normals.
  for(const tile of [256,128,64]){
  const w=tile*3,h=tile*2,factor=512/tile,out=Buffer.alloc(w*h*3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*3,rgb=[0,0,0];
   for(let dy=0;dy<factor;dy++)for(let dx=0;dx<factor;dx++){const p=((y*factor+dy)*info.width+x*factor+dx)*3;for(let c=0;c<3;c++)rgb[c]+=data[p+c]/(factor*factor);}
   if(channel==='normal'){const v=rgb.map(c=>c/127.5-1),len=Math.hypot(...v);for(let c=0;c<3;c++)out[i+c]=Math.round((len>1e-6?v[c]/len:c===2?1:0)*127.5+127.5);}
   else for(let c=0;c<3;c++)out[i+c]=Math.round(rgb[c]);
  }
  const dest=prefix+'-'+tile+'.webp';
  await sharp(out,{raw:{width:w,height:h,channels:3}}).webp({lossless:true,effort:4}).toFile(dest+'.tmp');await rename(dest+'.tmp',dest);
  }
 }
 console.log('Viaduct lossless WebP full/compact prepared; source PNG comparison if available.');
