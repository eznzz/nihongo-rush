import {describe,it,expect} from 'vitest';
import {cityQuality} from './CityQuality';
describe('city quality',()=>{it('preserves high baseline and medium skyline range',()=>{expect(cityQuality('full')).toEqual({behind:3,ahead:5,compactLights:false,halos:true});expect(cityQuality('high')).toEqual(cityQuality('full'));expect(cityQuality('eco').ahead).toBe(5);expect(cityQuality(null)).toEqual(cityQuality('eco'));});it('reduces low city batches without removing beacons',()=>{expect(cityQuality('low')).toEqual({behind:2,ahead:4,compactLights:true,halos:false});});});
