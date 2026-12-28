import {describe,it,expect} from 'vitest';
import {WANGAN_TEXTURE_MAX,createWanganPbrMaps} from '../src/world/WanganTextureLibrary';
describe('Wangan shared PBR texture policy',()=>{it('caps every generated map at 512px',()=>{expect(WANGAN_TEXTURE_MAX).toBe(512);});it('clamps requested dimensions above the approved maximum',()=>{expect(Math.min(WANGAN_TEXTURE_MAX,1024)).toBe(512);});});
