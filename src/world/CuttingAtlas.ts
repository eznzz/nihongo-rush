import * as T from 'three';
import {atlasTextureBudget} from '../rendering/TextureLimit';
import {applyViaductAtlas} from './ViaductAtlas';

export const cuttingAtlasRegions=['wallConcrete','bridgeConcrete','galvanizedSteel','drainage','rubberJoint','paintedMetal'] as const;

export function applyCuttingAtlas(material:T.MeshStandardMaterial){
 const {tile,width,height}=atlasTextureBudget();
 const profile=tile===64?'low':tile===128?'eco':'cinematic';
 const loader=new T.TextureLoader(),loaded:T.Texture[]=[];
 let cancelled=false;
 const discard=()=>{for(const t of loaded)t.dispose();loaded.length=0;};
 const load=(channel:string)=>new Promise<T.Texture>((resolve,reject)=>{
  loader.load(import.meta.env.BASE_URL+'textures/'+profile+'_'+channel+'.webp?v=2',t=>{
   if(cancelled){t.dispose();reject(Error('cancelled'));return;}
   if(t.image.width!==width||t.image.height!==height){t.dispose();reject(Error('invalid cutting '+channel+' dimensions'));return;}
   t.name='cutting-smooth-v2-'+channel;
   t.userData.wanganAtlas=true;t.userData.atlasTileSize=tile;
   t.colorSpace=channel==='basecolor'?T.SRGBColorSpace:T.NoColorSpace;
   t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
   t.generateMipmaps=true;t.anisotropy=4;
   loaded.push(t);resolve(t);
  },undefined,reject);
 });
 Promise.all([load('basecolor'),load('normal'),load('orm')]).then(([map,normalMap,orm])=>{
  if(!cancelled)applyViaductAtlas(material,'pierConcrete',{map,normalMap,orm});
 }).catch(error=>{if(!cancelled)console.warn('Cutting atlas unavailable; retaining fallback',error);cancelled=true;discard();});
 return ()=>{cancelled=true;discard();};
}
