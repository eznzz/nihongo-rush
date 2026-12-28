import * as T from 'three';
export const WANGAN_TEXTURE_MAX=512;
export type WanganSurface='concrete'|'paintedConcrete'|'galvanizedSteel'|'paintedMetal'|'rubber'|'servicePlastic'|'diffuser';
export interface WanganPbrMaps{map:T.CanvasTexture;normalMap:T.CanvasTexture;roughnessMap:T.CanvasTexture;metalnessMap:T.CanvasTexture;aoMap:T.CanvasTexture;}
const cache=new Map<string,WanganPbrMaps>();
export function wanganTextureSize(size=512){return Math.max(16,Math.min(WANGAN_TEXTURE_MAX,Math.floor(size)));}
const specs:Record<WanganSurface,{base:number;rough:number;metal:number;grain:number;freq:number}>={concrete:{base:145,rough:.94,metal:0,grain:17,freq:8},paintedConcrete:{base:184,rough:.82,metal:0,grain:9,freq:6},galvanizedSteel:{base:154,rough:.62,metal:.82,grain:13,freq:38},paintedMetal:{base:83,rough:.7,metal:.35,grain:11,freq:24},rubber:{base:43,rough:.97,metal:0,grain:8,freq:18},servicePlastic:{base:79,rough:.78,metal:0,grain:12,freq:14},diffuser:{base:224,rough:.42,metal:0,grain:3,freq:42}};
function hash(x:number,y:number){const n=Math.sin(x*127.1+y*311.7+19.19)*43758.5453;return n-Math.floor(n);}
function canvasTexture(data:Uint8ClampedArray,size:number,colorSpace:T.ColorSpace){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');if(!x)throw new Error('2D canvas unavailable for Wangan texture generation');const im=x.createImageData(size,size);im.data.set(data);x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=colorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;return t;}
export function createWanganPbrMaps(kind:WanganSurface,size=512):WanganPbrMaps{
 const n=wanganTextureSize(size),key=kind+':'+n,cached=cache.get(key);if(cached)return cached;const spec=specs[kind],albedo=new Uint8ClampedArray(n*n*4),normal=new Uint8ClampedArray(n*n*4),rough=new Uint8ClampedArray(n*n*4),metal=new Uint8ClampedArray(n*n*4),ao=new Uint8ClampedArray(n*n*4);
 const height=(x:number,y:number)=>{const u=x/n*Math.PI*2,v=y/n*Math.PI*2;return Math.sin(u*spec.freq+Math.sin(v*3))*0.45+Math.cos(v*spec.freq*.73+Math.sin(u*2))*0.35+(hash(x% n,y% n)-.5)*spec.grain/24;};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,h=height(x,y),grain=(hash(x,y)-.5)*spec.grain,stain=kind==='concrete'?Math.sin(x/n*12*Math.PI)*2+Math.cos(y/n*8*Math.PI)*2:0;
  const v=Math.max(0,Math.min(255,spec.base+grain+stain+h*7));albedo.set([v,Math.min(255,v+(kind==='concrete'?2:0)),Math.min(255,v+(kind==='galvanizedSteel'?5:kind==='concrete'?1:0)),255],i);
  const dx=(height((x+1)%n,y)-height((x+n-1)%n,y))*2,dy=(height(x,(y+1)%n)-height(x,(y+n-1)%n))*2;
  normal.set([Math.round(128-dx*65),Math.round(128-dy*65),255,255],i);
  const r=Math.max(0,Math.min(255,(spec.rough+(hash(x+41,y+73)-.5)*.09)*255));rough.set([r,r,r,255],i);
  const m=Math.round(spec.metal*255);metal.set([m,m,m,255],i);
  const a=Math.round(Math.max(.72,Math.min(1,.94+(hash(x+91,y+13)-.5)*.08))*255);ao.set([a,a,a,255],i);
 }
 const maps={map:canvasTexture(albedo,n,T.SRGBColorSpace),normalMap:canvasTexture(normal,n,T.NoColorSpace),roughnessMap:canvasTexture(rough,n,T.NoColorSpace),metalnessMap:canvasTexture(metal,n,T.NoColorSpace),aoMap:canvasTexture(ao,n,T.NoColorSpace)};cache.set(key,maps);return maps;
}
export function disposeWanganTextureLibrary(){for(const maps of cache.values())for(const t of Object.values(maps))t.dispose();cache.clear();}
