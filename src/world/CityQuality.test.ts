import {describe,it,expect} from 'vitest';
import {cityQuality,cityBeaconOffsets} from './CityQuality';
describe('city quality',()=>{it('uses Low city budgets for Eco and former Full for Default',()=>{expect(cityQuality('eco')).toEqual(cityQuality('low'));expect(cityQuality('arcade')).toEqual(cityQuality('eco'));expect(cityQuality(null)).toEqual({behind:3,ahead:5,compactLights:false,halos:true});expect(cityQuality('full')).toEqual(cityQuality(null));});});

it('uses one centered rooftop beacon only in Arcade',()=>{expect(cityBeaconOffsets('arcade')).toEqual([0]);for(const p of ['eco','low','cinematic','full',null])expect(cityBeaconOffsets(p)).toEqual([-.30,.30]);});
