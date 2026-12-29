import * as T from 'three';
import {asphaltTextureCap,atlasTextureBudget,previewProfile} from './TextureLimit';
export function auditTextures(root:T.Object3D,limit:number,extra:readonly unknown[]=[],profile=previewProfile()){
 const seen=new Set<T.Texture>();const oversized:{name:string;type:string;width:number;height:number}[]=[];
 let pending=0,renderTargets=0,maxDimension=0;const sharedAtlases:{name:string;width:number;height:number}[]=[];
 const visit=(v:unknown)=>{
 if(!(v instanceof T.Texture)||seen.has(v))return;seen.add(v);
 if(v.isRenderTargetTexture){renderTargets++;return;}
 const images=Array.isArray(v.image)?v.image:[v.image];
 if(!images.length||images.some(i=>!i?.width||!i?.height)){pending++;return;}
 const atlas=atlasTextureBudget(profile),cap=v.userData.textureCategory==='asphalt'?asphaltTextureCap(profile):limit;
 for(const i of images){if(v.userData.wanganAtlas===true&&v.userData.atlasTileSize===atlas.tile&&i.width===atlas.width&&i.height===atlas.height){sharedAtlases.push({name:v.name||v.uuid,width:i.width,height:i.height});continue;}maxDimension=Math.max(maxDimension,i.width,i.height);if(Math.max(i.width,i.height)>cap)oversized.push({name:v.name||v.uuid,type:v.constructor.name,width:i.width,height:i.height});}
 };
 extra.forEach(visit);
 root.traverse(o=>{if(!(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line))return;
 for(const m of Array.isArray(o.material)?o.material:[o.material]){
 for(const v of Object.values(m))visit(v);
 if(m instanceof T.ShaderMaterial)for(const u of Object.values(m.uniforms)){if(Array.isArray(u.value))u.value.forEach(visit);else visit(u.value);}
 }});
 return {limit,textures:seen.size,renderTargets,pending,maxDimension,oversized,sharedAtlases};
}
