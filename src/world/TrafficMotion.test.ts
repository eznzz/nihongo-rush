import {it,expect} from 'vitest';
import {trafficSteer} from './TrafficMotion';
it('steers on curves without lane changes',()=>{expect(trafficSteer(0,.1,4,2.7,20,0)).toBeCloseTo(Math.atan(.0675));expect(trafficSteer(0,0,4,2.7,20,0)).toBe(0);});
it('wraps heading and bounds steering',()=>{expect(Math.abs(trafficSteer(Math.PI-.01,-Math.PI+.01,4,2.7,20,0))).toBeLessThan(.02);expect(Math.abs(trafficSteer(0,1,1,3,1,-10))).toBeLessThanOrEqual(.35);});
