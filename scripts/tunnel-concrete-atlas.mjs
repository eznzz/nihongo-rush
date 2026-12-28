import sharp from 'sharp';
import {rename,stat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export const TUNNEL_CONCRETE_REGION={x:4,y:4,width:349,height:265};
export function regenerateTunnelConcretePixels(input,width,height){
  if(width!==1536||height!==1024)throw new Error('Expected the canonical 1536x1024 Wangan atlas');
  if(input.length!==width*height*4)throw new Error('Expected RGBA atlas pixels');
  const output=Buffer.from(input),{x,y,width:rw,height:rh}=TUNNEL_CONCRETE_REGION;
  const tau=Math.PI*2;
  for(let py=0;py<rh;py++)for(let px=0;px<rw;px++){
    const u=px/(rw-1),v=py/(rh-1);
    // Integer spatial frequencies make the generated microstructure tile seamlessly in both axes.
    const broad=Math.sin(tau*(2*u+v))*.72+Math.cos(tau*(u-2*v))*.58+Math.sin(tau*(3*u+2*v))*.38;
    const mid=Math.sin(tau*(7*u+5*v))*.42+Math.cos(tau*(11*u-8*v))*.30;
    const fine=Math.sin(tau*(23*u+19*v))*.22+Math.cos(tau*(31*u-27*v))*.16+Math.sin(tau*(43*u+37*v))*.10;
    const grain=(broad+mid+fine)*1.15;
    const i=((y+py)*width+x+px)*4;
    const value=Math.max(0,Math.min(255,146+grain));
    output[i]=Math.round(value);
    output[i+1]=Math.round(value+0.6);
    output[i+2]=Math.round(value+1.1);
    // Preserve the atlas region's opaque material alpha.
    output[i+3]=255;
  }
  return output;
}

async function buildTunnelAtlas(){
const source='public/textures/atlases/wangan-tunnel-v1.png';
const target='public/textures/atlases/wangan-tunnel-v1.webp';
try{await stat(source);}catch(e){if(e.code==='ENOENT'){console.log('Wangan atlas source absent; fallback retained');return;}throw e;}
const decoded=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
if(decoded.info.width!==1536||decoded.info.height!==1024||decoded.info.channels!==4||decoded.info.format!=='raw')throw Error('Invalid Wangan atlas source');
const pixels=regenerateTunnelConcretePixels(decoded.data,decoded.info.width,decoded.info.height);
const generatedPng=source+'.generated.tmp';
await sharp(pixels,{raw:{width:1536,height:1024,channels:4}}).png().toFile(generatedPng);
await rename(generatedPng,source);
const meta=await sharp(source).metadata();
await sharp(source).webp({lossless:true,effort:6}).toFile(target+'.tmp');
const out=await sharp(target+'.tmp').metadata();
if(out.width!==meta.width||out.height!==meta.height||out.format!=='webp')throw Error('Invalid Wangan WebP output');
await rename(target+'.tmp',target);
console.log('Wangan atlas regenerated: only concrete region',TUNNEL_CONCRETE_REGION,'; dimensions',out.width,'x',out.height);

const compact='public/textures/atlases/wangan-tunnel-v1-256.webp';
await sharp(source).resize(768,512,{kernel:'lanczos3'}).webp({lossless:true,effort:6}).toFile(compact+'.tmp');
const small=await sharp(compact+'.tmp').metadata();
if(small.width!==768||small.height!==512||small.format!=='webp')throw Error('Invalid compact atlas');
await rename(compact+'.tmp',compact);
console.log('Wangan compact atlas regenerated',small.width,'x',small.height);

}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await buildTunnelAtlas();
