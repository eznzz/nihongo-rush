import {describe,it,expect} from 'vitest';
import {bakedFixtureGain,bakedRoadGain} from './StaticLightBake';
describe('station anchored static lighting',()=>{
 it('is periodic across negative and positive chunk boundaries',()=>{for(const s of [-160,-.1,0,7.9,160])expect(bakedFixtureGain(s,8,2)).toBeCloseTo(bakedFixtureGain(s+160,8,2),10);});
 it('peaks at the fixture station and is symmetric across the road',()=>{expect(bakedFixtureGain(4,8,2)).toBe(1);expect(bakedFixtureGain(0,8,2)).toBeLessThan(1);expect(bakedRoadGain(4,3,8,3)).toBeCloseTo(bakedRoadGain(4,-3,8,3));});
});
