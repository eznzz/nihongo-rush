import {it,expect} from 'vitest';
import {asphaltMicrostructure} from './AsphaltPBR';

it('keeps the shared asphalt roughness map in a matte road range',()=>{
 const {roughnessMap}=asphaltMicrostructure();
 const data=roughnessMap.image.data as Uint8Array;
 let min=255,max=0;
 for(let i=0;i<data.length;i+=4){min=Math.min(min,data[i]);max=Math.max(max,data[i]);}
 expect(min).toBeGreaterThanOrEqual(Math.round(.55*255));
 expect(max).toBeLessThanOrEqual(Math.round(.85*255));
 roughnessMap.dispose();
});

it('generates asphalt PBR at the requested profile size',()=>{for(const n of [256,128]){const {normalMap,roughnessMap}=asphaltMicrostructure(n);expect(normalMap.image.width).toBe(n);expect(roughnessMap.image.height).toBe(n);normalMap.dispose();roughnessMap.dispose();}});
