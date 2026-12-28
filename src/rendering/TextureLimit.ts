import * as T from 'three';
export function textureLimit(profile:string|null){return profile==='eco'||profile==='low'?256:512;}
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
 if(value instanceof T.CompressedTexture||value instanceof T.DataTexture||value instanceof T.CubeTexture)continue;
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
