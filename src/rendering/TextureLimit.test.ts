import {it,expect} from 'vitest';
import {textureLimit,limitedDimensions,resizeRgba,asphaltTextureCap} from './TextureLimit';
it('uses independent approved category caps',()=>{for(const category of ['player','npc','environment'] as const){expect(textureLimit('eco',category)).toBe(256);expect(textureLimit('low',category)).toBe(category==='environment'?128:256);expect(textureLimit('cinematic',category)).toBe(category==='environment'?256:512);}});
it('preserves aspect ratio without enlargement',()=>{expect(limitedDimensions(1024,512,256)).toEqual([256,128]);expect(limitedDimensions(64,32,512)).toEqual([64,32]);});

it('averages RGBA data channels independently',()=>{expect(Array.from(resizeRgba(new Uint8Array([0,20,40,255,100,40,60,255]),2,1,1,1))).toEqual([50,30,50,255]);});

it('uses profile-specific asphalt caps',()=>{expect(asphaltTextureCap('cinematic')).toBe(512);expect(asphaltTextureCap('eco')).toBe(256);expect(asphaltTextureCap('low')).toBe(128);});
