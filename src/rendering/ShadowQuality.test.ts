import {describe,it,expect} from 'vitest';
import {shadowQuality} from './ShadowQuality';
describe('shadow budgets',()=>{it('keeps contact tiles at all levels and scales projection work',()=>{expect(shadowQuality('low')).toEqual({maxLights:0,proxyPoints:256,playerTile:64,npcTile:32});expect(shadowQuality('eco')).toEqual({maxLights:1,proxyPoints:512,playerTile:96,npcTile:64});expect(shadowQuality('full')).toEqual({maxLights:2,proxyPoints:1024,playerTile:128,npcTile:96});expect(shadowQuality(null)).toEqual(shadowQuality('eco'));});});
