import * as T from 'three';
export type TextureCategory='player'|'npc'|'environment';
const limits:Record<'eco'|'low'|'cinematic',Record<TextureCategory,number>>={
 eco:{player:256,npc:256,environment:256},
 low:{player:256,npc:256,environment:256},
 cinematic:{player:512,npc:512,environment:512}
};
export function textureLimit(profile:string|null,category:TextureCategory){return limits[profile==='eco'||profile==='low'?profile:'cinematic'][category];}
export function limitedDimensions(width:number,height:number,limit:number):[number,number]{
 const scale=Math.min(1,limit/Math.max(width,height));return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
// Resize ordinary decoded material images without touching geometry, UVs or sampler settings.
export function limitModelTextures(root:T.Object3D,limit:number){
 const seen=new Set<T.Texture>();
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;
 for(const material of Array.isArray(o.material)?o.material:[o.material]){
 for(const value of Object.values(material)){
 if(!(value instanceof T.Texture)||seen.has(value))continue;seen.add(value);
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
