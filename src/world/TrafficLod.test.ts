import {it,expect} from 'vitest';
import {trafficLod,trafficLodFile,generatedTrafficLod,economyTrafficLod,trafficLodLevels} from './TrafficLod';
it('uses original nearby and existing simplified NPCs at distance in Cinematic',()=>{
 expect([0,39,40,89,90,240].map(d=>trafficLod('cinematic',d))).toEqual([0,0,1,1,2,2]);
 expect(trafficLod('cinematic',45,0)).toBe(0);
 expect(trafficLod('cinematic',35,1)).toBe(1);
 expect(trafficLod('cinematic',25,1)).toBe(0);
 expect(trafficLod('cinematic',95,1)).toBe(1);
 expect(trafficLod('cinematic',85,2)).toBe(2);
 expect(trafficLod('cinematic',75,2)).toBe(1);
 expect(trafficLod('cinematic',500,undefined,false)).toBe(0);
 expect(trafficLod(null,500)).toBe(0);expect(trafficLod('full',500)).toBe(0);
});
it('keeps existing Eco and Low thresholds and generated filenames',()=>{
 for(const d of [0,34,35,70,100,180])for(const current of [undefined,0,1,2])expect(trafficLod('eco',d,current)).toBe(trafficLod('low',d,current));
 expect(trafficLodFile('car.glb',0,false)).toBe('car.glb');
 expect(trafficLodFile('car.glb',0,true)).toBe('car-npc-lod0.glb');
 expect(trafficLodFile('car.glb',2,false)).toBe('car-npc-lod2.glb');
 expect(generatedTrafficLod('car-npc-lod1.glb')).toBe(true);
 expect(generatedTrafficLod('car.glb')).toBe(false);
});

it('uses earlier Arcade LOD transitions without changing Eco or Cinematic',()=>{
 expect([0,24,25,69,70,200].map(d=>trafficLod('arcade',d))).toEqual([0,0,1,1,2,2]);
 expect(trafficLod('arcade',34,0)).toBe(0);
 expect(trafficLod('arcade',35,0)).toBe(1);
 expect(trafficLod('arcade',61,2)).toBe(2);
 expect(trafficLod('arcade',59,2)).toBe(1);
 expect(trafficLod('eco',30)).toBe(0);
 expect(trafficLod('cinematic',75)).toBe(1);
});

it('loads all generated Arcade traffic levels even with cinematic LOD disabled',()=>{
 expect(economyTrafficLod('arcade')).toBe(true);expect(trafficLodLevels('arcade',false)).toEqual([0,1,2]);
 expect(trafficLodFile('car.glb',0,economyTrafficLod('arcade'))).toBe('car-npc-lod0.glb');
 expect(trafficLodLevels('cinematic',false)).toEqual([0]);expect(trafficLodLevels('cinematic',true)).toEqual([0,1,2]);
});
