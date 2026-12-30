import {describe,it,expect} from 'vitest';
import {shadowQuality} from './ShadowQuality';
describe('shadow budgets',()=>{it('uses Low shadow budgets in Eco and former Full budgets in Default',()=>{expect(shadowQuality('low')).toEqual({maxLights:0,proxyPoints:256,playerTile:64,npcTile:32});expect(shadowQuality('eco')).toEqual(shadowQuality('low'));expect(shadowQuality(null)).toEqual({maxLights:2,proxyPoints:256,playerTile:96,npcTile:64});expect(shadowQuality('full')).toEqual(shadowQuality(null));});});
