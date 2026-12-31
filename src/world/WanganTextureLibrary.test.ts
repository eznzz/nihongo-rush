import {describe,it,expect,vi} from 'vitest';
import {WANGAN_TEXTURE_MAX,wanganTextureSize,createWanganPbrMaps,disposeWanganTextureLibrary} from './WanganTextureLibrary';
describe('Wangan shared PBR texture policy',()=>{it('sets the approved maximum to 256px',()=>{expect(WANGAN_TEXTURE_MAX).toBe(256);});it('clamps generated maps above the approved maximum',()=>{expect(wanganTextureSize(1024)).toBe(256);});it('keeps requested 256px maps at 256px',()=>{expect(wanganTextureSize(256)).toBe(256);});it('clamps fractional oversized requests deterministically',()=>{expect(wanganTextureSize(768.9)).toBe(256);});});

it('packs ORM channels, shares cached textures and disposes each unique texture once',()=>{
 const images:Uint8ClampedArray[]=[];
 vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(im:{data:Uint8ClampedArray})=>images.push(im.data)})})});
 try{
 const maps=createWanganPbrMaps('galvanizedSteel',16);
 expect(maps.roughnessMap).toBe(maps.metalnessMap);
 expect(maps.aoMap).toBe(maps.roughnessMap);
 expect(createWanganPbrMaps('galvanizedSteel',16)).toBe(maps);
 expect(images).toHaveLength(3);
 const orm=images[0];
 for(let i=0;i<orm.length;i+=4){expect(orm[i]).toBeGreaterThanOrEqual(229);expect(orm[i]).toBeLessThanOrEqual(250);expect(orm[i+1]).toBeGreaterThanOrEqual(146);expect(orm[i+1]).toBeLessThanOrEqual(170);expect(orm[i+2]).toBe(209);expect(orm[i+3]).toBe(255);}
 const dispose=vi.spyOn(maps.aoMap,'dispose');disposeWanganTextureLibrary();expect(dispose).toHaveBeenCalledTimes(1);
 }finally{disposeWanganTextureLibrary();vi.unstubAllGlobals();}
});

it('generates only albedo for diffuse requests and isolates the full cache',()=>{
 const images:Uint8ClampedArray[]=[];
 vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(im:{data:Uint8ClampedArray})=>images.push(im.data)})})});
 try{const simple=createWanganPbrMaps('concrete',8,true);expect(images).toHaveLength(1);expect(simple.normalMap).toBeNull();expect(createWanganPbrMaps('concrete',8,true)).toBe(simple);const full=createWanganPbrMaps('concrete',8);expect(images).toHaveLength(4);expect(images[0]).toEqual(images[2]);expect(full.map).not.toBe(simple.map);}finally{disposeWanganTextureLibrary();vi.unstubAllGlobals();}
});
