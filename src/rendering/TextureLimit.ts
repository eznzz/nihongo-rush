import * as T from 'three';
export type TextureCategory='player'|'npc'|'environment';
const limits:Record<'eco'|'low'|'cinematic',Record<TextureCategory,number>>={
 eco:{player:256,npc:256,environment:256},
 low:{player:256,npc:256,environment:128},
 cinematic:{player:512,npc:512,environment:256}
};
export function textureLimit(profile:string|null,category:TextureCategory){return limits[profile==='eco'||profile==='low'?profile:'cinematic'][category];}
export function limitedDimensions(width:number,height:number,limit:number):[number,number]{
 const scale=Math.min(1,limit/Math.max(width,height));return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
// Box-filter unsigned byte RGBA data without canvas color conversion.
export function resizeRgba(data:Uint8Array,width:number,height:number,w:number,h:number){
 const result=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const x0=Math.floor(x*width/w),x1=Math.max(x0+1,Math.floor((x+1)*width/w));
 const y0=Math.floor(y*height/h),y1=Math.max(y0+1,Math.floor((y+1)*height/h));
 const sums=[0,0,0,0];for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++)for(let c=0;c<4;c++)sums[c]+=data[(sy*width+sx)*4+c];
 for(let c=0;c<4;c++)result[(y*w+x)*4+c]=Math.round(sums[c]/((x1-x0)*(y1-y0)));
 }return result;
}
// Resize ordinary decoded material images without touching geometry, UVs or sampler settings.
export function limitModelTextures(root:T.Object3D,limit:number){
 if(typeof location!=='undefined'&&['a','b','c','d'].includes(new URLSearchParams(location.search).get('fxTest')??''))return;
 const seen=new Set<T.Texture>();
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;
 for(const material of Array.isArray(o.material)?o.material:[o.material]){
 for(const value of Object.values(material)){
 if(!(value instanceof T.Texture)||seen.has(value))continue;seen.add(value);if(value.userData.wanganAtlas===true||value.userData.asphalt512===true)continue;
 if(value instanceof T.DataTexture&&value.format===T.RGBAFormat&&value.type===T.UnsignedByteType&&value.image.data instanceof Uint8Array&&value.mipmaps.length===0){
 const {data,width,height}=value.image;const [w,h]=limitedDimensions(width,height,limit);
 if(w!==width||h!==height){value.source=new T.Source({data:resizeRgba(data,width,height,w,h),width:w,height:h});value.needsUpdate=true;}continue;
 }
 if(value instanceof T.CompressedTexture||value instanceof T.DataTexture||value instanceof T.CubeTexture){const images=Array.isArray(value.image)?value.image:[value.image];if(images.some(image=>image&&Math.max(image.width??0,image.height??0)>limit))console.warn('Texture budget exceeded by unsupported texture type',value.name,value.uuid,limit);continue;}
 const image=value.image;
 if(!image||!image.width||!image.height)continue;
 const [w,h]=limitedDimensions(image.width,image.height,limit);
 if(w===image.width&&h===image.height)continue;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Texture resize canvas unavailable');
 ctx.drawImage(image as CanvasImageSource,0,0,w,h);
 value.source=new T.Source(canvas);value.needsUpdate=true;
 }
 }
 });
}

export function capLoadedTexture(texture:T.Texture,limit:number){const image=texture.image;if(!image?.width||!image?.height)return;const [w,h]=limitedDimensions(image.width,image.height,limit);if(w===image.width&&h===image.height)return;const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)return;ctx.drawImage(image,0,0,w,h);texture.source=new T.Source(canvas);texture.needsUpdate=true;}
export function roadTextureCap(max=256){return typeof location!=='undefined'&&new URLSearchParams(location.search).get('quality')==='low'?Math.min(max,128):max;}

export function asphaltTextureCap(profile=typeof location!=='undefined'?new URLSearchParams(location.search).get('quality'):null){return profile==='low'?128:profile==='eco'?256:512;}
