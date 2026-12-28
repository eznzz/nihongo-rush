import {it,expect} from 'vitest';
import {trafficLod} from './TrafficLod';
it('keeps all NPCs at LOD0 in Default',()=>{expect(trafficLod(null,500)).toBe(0);expect(trafficLod('full',500)).toBe(0);});
it('uses identical distance LOD thresholds in Low and Eco',()=>{for(const d of [0,34,35,70,100,180])expect(trafficLod('eco',d)).toBe(trafficLod('low',d));});
