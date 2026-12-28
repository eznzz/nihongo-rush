import {describe,it,expect} from 'vitest';
import {WANGAN_TEXTURE_MAX,wanganTextureSize} from './WanganTextureLibrary';
describe('Wangan shared PBR texture policy',()=>{it('sets the approved maximum to 512px',()=>{expect(WANGAN_TEXTURE_MAX).toBe(512);});it('clamps generated maps above the approved maximum',()=>{expect(wanganTextureSize(1024)).toBe(512);});it('keeps requested 256px maps at 256px',()=>{expect(wanganTextureSize(256)).toBe(256);});it('clamps fractional oversized requests deterministically',()=>{expect(wanganTextureSize(768.9)).toBe(512);});});
