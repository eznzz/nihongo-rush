import {describe,it,expect} from 'vitest';
import {trafficLod} from './TrafficLod';
describe('traffic LOD',()=>{it('preserves high and near geometry',()=>{expect(trafficLod('full',240)).toBe(0);expect(trafficLod('low',10)).toBe(0);expect(trafficLod('eco',90)).toBe(1);expect(trafficLod('low',150)).toBe(2);});it('uses hysteresis',()=>{expect(trafficLod('low',40,0)).toBe(0);expect(trafficLod('low',40,1)).toBe(1);expect(trafficLod('low',95,2)).toBe(2);});});
