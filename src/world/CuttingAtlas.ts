import * as T from 'three';
import {atlasTextureBudget} from '../rendering/TextureLimit';
import {applyViaductAtlas} from './ViaductAtlas';

// Independent cutting bank, 3 x 2 tiles. First two regions match the
// existing metric-UV atlas sampler; the remaining tiles are reserved for details.
export const cuttingAtlasRegions=['wallConcrete','bridgeConcrete','galvanizedSteel','drainage','rubberJoint','paintedMetal'] as const;
export function createCuttingAtlas(){
 const {tile,width,height}=atlasTextureBudget();
 const color=new Uint8Array(width*height*4),normal=new Uint8Array(color.length),orm=new Uint8Array(color.length);
 const gutter=Math.max(1,Math.round(tile/64));
 const span=tile-2*gutter;
 const fract=(v:number)=>v-Math.floor(v);
 const hash=(x:number,y:number,k:number)=>fract(Math.sin(x*127.1+y*311.7+k*73.9)*43758.5453);
 const wrap=(v:number)=>((v%span)+span)%span;
 const heightAt=(x:number,y:number,k:number)=>{
  const u=wrap(x)/span,v=wrap(y)/span;
  const seam=k<2?Math.exp(-Math.pow(Math.sin(Math.PI*u*(k===0?2:1))*35,2))*.12:0;
  return (hash(wrap(x),wrap(y),k)-.5)*.045+Math.sin(u*6*Math.PI+Math.cos(v*4*Math.PI))*.025-seam;
 };
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=Math.floor(y/tile)*3+Math.floor(x/tile),px=wrap(x%tile-gutter),py=wrap(y%tile-gutter),u=px/span,v=py/span;
  const h=heightAt(px,py,k),grain=(hash(px,py,k)-.5)*9;
  const stain=k<2?(Math.sin(u*14*Math.PI+Math.sin(v*2*Math.PI))*.5+.5)*(Math.cos(v*2*Math.PI)*.5+.5)*9:0;
  const base=[157,146,153,88,45,91][k],b=Math.round(base+grain+h*90-stain);
  const i=(y*width+x)*4;
  color.set([b,b+(k===2?3:1),b+(k===2?6:0),255],i);
  const dx=heightAt(px+1,py,k)-heightAt(px-1,py,k),dy=heightAt(px,py+1,k)-heightAt(px,py-1,k);
  normal.set([Math.round(128-dx*100),Math.round(128+dy*100),255,255],i);
  orm.set([Math.round(245+Math.min(0,h)*120),[239,235,174,205,248,190][k],[0,0,210,120,0,85][k],255],i);
 }
 const texture=(data:Uint8Array,name:string,space:T.ColorSpace)=>{
  const t=new T.DataTexture(data,width,height,T.RGBAFormat);
  t.name='cutting-v1-'+name;t.colorSpace=space;t.flipY=true;
  t.userData.wanganAtlas=true;t.userData.atlasTileSize=tile;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
 };
 const maps={map:texture(color,'basecolor',T.SRGBColorSpace),normalMap:texture(normal,'normal',T.NoColorSpace),orm:texture(orm,'orm',T.NoColorSpace)};
 return {maps,dispose:()=>Object.values(maps).forEach(t=>t.dispose())};
}
export function applyCuttingAtlas(material:T.MeshStandardMaterial){
 const bank=createCuttingAtlas();
 applyViaductAtlas(material,'pierConcrete',bank.maps);
 return bank.dispose;
}
