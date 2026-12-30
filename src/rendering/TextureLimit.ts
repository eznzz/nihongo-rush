import * as T from 'three';
import {ARCADE_PROFILE} from './ArcadeProfile';
export type TextureCategory='player'|'npc'|'environment'|'asphalt';
const limits:Record<'eco'|'low'|'cinematic',Record<TextureCategory,number>>={
 eco:{player:512,npc:512,environment:128,asphalt:256},
 low:{player:256,npc:256,environment:64,asphalt:128},
 cinematic:{player:512,npc:512,environment:256,asphalt:256}
};
export function textureLimit(profile:string|null,category:TextureCategory){return limits[profile==='arcade'?ARCADE_PROFILE.textureProfile:profile==='eco'||profile==='low'?profile:'cinematic'][category];}
export function limitedDimensions(width:number,height:number,limit:number):[number,number]{
 const scale=Math.min(1,limit/Math.max(width,height));return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
// Box-filter unsigned byte RGBA data without canvas color conversion.
export function resizeRgba(data:Uint8Array,width:number,height:number,w:number,h:number){
 const result=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const x0=Math.floor(x*width/w),x1=Math.max(x0+1,Math.floor((x+1)*width/w));
 const y0=Math.floor(y*height/h),y1=Math.max(y0+1,Math.floor((y+1)*height/h));
 let r=0,g=0,b=0,a=0;for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++){const i=(sy*width+sx)*4;r+=data[i];g+=data[i+1];b+=data[i+2];a+=data[i+3];}
 const count=(x1-x0)*(y1-y0),i=(y*w+x)*4;result[i]=Math.round(r/count);result[i+1]=Math.round(g/count);result[i+2]=Math.round(b/count);result[i+3]=Math.round(a/count);
 }return result;
}
// Resize decoded material images without changing geometry, UVs or sampler settings.
// Update shared Source in place so pre-load clones observe the capped image.
export function capLoadedTexture(texture:T.Texture,limit:number){
 if(texture.isRenderTargetTexture||texture.userData.wanganAtlas===true)return;
 const image=texture.image;if(!image?.width||!image?.height)return;
 const [w,h]=limitedDimensions(image.width,image.height,limit);
 if(w===image.width&&h===image.height)return;
 if(texture instanceof T.DataTexture&&texture.format===T.RGBAFormat&&texture.type===T.UnsignedByteType&&image.data instanceof Uint8Array&&texture.mipmaps.length===0){
  texture.source.data={data:resizeRgba(image.data,image.width,image.height,w,h),width:w,height:h};texture.needsUpdate=true;return;
 }
 if(texture instanceof T.DataTexture&&texture.format===T.RGBAFormat&&texture.mipmaps.length===0&&(texture.type===T.HalfFloatType||texture.type===T.FloatType)){
  // HDR sources: preserve linear values, including values above one.
  const data=texture.type===T.HalfFloatType?new Uint16Array(w*h*4):new Float32Array(w*h*4);
  for(let y=0;y<h;y++){const iy=Math.floor((y+.5)*image.height/h);for(let x=0;x<w;x++){
   const ix=Math.floor((x+.5)*image.width/w),src=(iy*image.width+ix)*4,dst=(y*w+x)*4;
   for(let c=0;c<4;c++)data[dst+c]=image.data[src+c];
  }}
  texture.source.data={data,width:w,height:h};texture.needsUpdate=true;return;
 }
 if(texture instanceof T.CompressedTexture||texture instanceof T.DataTexture||texture instanceof T.CubeTexture){console.warn('Unsupported oversized texture',texture.name,limit);return;}
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Texture resize canvas unavailable');
 ctx.drawImage(image as CanvasImageSource,0,0,w,h);
 texture.source.data=canvas;texture.needsUpdate=true;
}
export function previewProfile(){return typeof location!=='undefined'?new URLSearchParams(location.search).get('quality'):null;}
export function roadTextureCap(max=256,profile=previewProfile()){return Math.min(max,textureLimit(profile,'environment'));}
export function asphaltTextureCap(profile=previewProfile()){return textureLimit(profile,'asphalt');}
export function atlasTextureBudget(profile=previewProfile()){
 const tile=roadTextureCap(256,profile),scale=tile/512;
 return {tile,width:1536*scale,height:1024*scale};
}
export function limitModelTextures(root:T.Object3D,limit:number,profile=previewProfile()){
 const seen=new Set<T.Texture>();
 const seenMaterials=new Set<T.Material>();
 const visit=(v:unknown)=>{if(!(v instanceof T.Texture)||seen.has(v))return;seen.add(v);
  capLoadedTexture(v,v.userData.textureCategory==='asphalt'?asphaltTextureCap(profile):limit);
 };
 root.traverse(o=>{if(!(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line))return;
  for(const material of Array.isArray(o.material)?o.material:[o.material]){
   if(seenMaterials.has(material))continue;
   seenMaterials.add(material);
   for(const v of Object.values(material))visit(v);
   if(material instanceof T.ShaderMaterial)for(const u of Object.values(material.uniforms)){if(Array.isArray(u.value))u.value.forEach(visit);else visit(u.value);}
  }
 });
}
