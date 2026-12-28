import sharp from 'sharp';
import {rename,stat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export const TUNNEL_CONCRETE_REGION={x:4,y:4,width:349,height:265};
export function regenerateTunnelConcretePixels(input,width,height){
  if(width!==1536||height!==1024)throw new Error('Expected the canonical 1536x1024 Wangan atlas');
  if(input.length!==width*height*4)throw new Error('Expected RGBA atlas pixels');
  const output=Buffer.from(input),{x,y,width:rw,height:rh}=TUNNEL_CONCRETE_REGION;
  const tau=Math.PI*2;
  const xFreq=[1,2,3,7,11,23,31,43],yFreq=[1,2,5,8,19,27,37];
  const waves=(count,n)=>Array.from({length:count+1},(_,k)=>Array.from({length:n},(_,i)=>{const a=tau*k*i/(n-1);return [Math.sin(a),Math.cos(a)];}));
  const wx=waves(43,rw),wy=waves(37,rh);
  const sinSum=(kx,ky,py,px)=>{const [sx,cx]=wx[kx][px],[sy,cy]=wy[ky][py];return sx*cy+cx*sy;};
  const cosDiff=(kx,ky,py,px)=>{const [sx,cx]=wx[kx][px],[sy,cy]=wy[ky][py];return cx*cy+sx*sy;};
  for(let py=0;py<rh;py++)for(let px=0;px<rw;px++){
    const broad=sinSum(2,1,py,px)*.72+cosDiff(1,2,py,px)*.58+sinSum(3,2,py,px)*.38;
    const mid=sinSum(7,5,py,px)*.42+cosDiff(11,8,py,px)*.30;
    const fine=sinSum(23,19,py,px)*.22+cosDiff(31,27,py,px)*.16+sinSum(43,37,py,px)*.10;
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
