import {it,expect} from 'vitest';
import {textureLimit,limitedDimensions} from './TextureLimit';
it('uses approved caps',()=>{expect(textureLimit('eco')).toBe(256);expect(textureLimit('low')).toBe(256);expect(textureLimit('cinematic')).toBe(512);});
it('preserves aspect ratio without enlargement',()=>{expect(limitedDimensions(1024,512,256)).toEqual([256,128]);expect(limitedDimensions(64,32,512)).toEqual([64,32]);});
