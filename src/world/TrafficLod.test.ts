import {it,expect} from 'vitest';
import {trafficLod} from './TrafficLod';
it('keeps all NPCs at LOD0 in Cinematic and legacy profiles',()=>{expect(trafficLod(null,500)).toBe(0);expect(trafficLod('full',500)).toBe(0);expect(trafficLod('cinematic',500)).toBe(0);});
it('uses identical distance LOD thresholds in Low and Eco',()=>{for(const d of [0,34,35,70,100,180])for(const current of [undefined,0,1,2])expect(trafficLod('eco',d,current)).toBe(trafficLod('low',d,current));});
