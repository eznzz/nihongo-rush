import {it,expect} from 'vitest';
import {PARKING,parkingOuter,parkingClamp,parkingContains,parkingBarrierRanges,parkingOpening,parkingFixtures,streetFixtureStations} from './ParkingProfile';
import {CHUNK,HALF_WIDTH,point,project,tunnel,isUnderpassChunk} from './ExpresswayProfile';
it('uses one open section and continuous road-aligned tapers',()=>{
 expect(parkingOuter(PARKING.start)).toBeCloseTo(-HALF_WIDTH);
 expect(parkingOuter(PARKING.end)).toBeCloseTo(-HALF_WIDTH);
 for(let s=PARKING.start;s<=PARKING.end;s+=.5){
  expect(tunnel(s)||isUnderpassChunk(Math.floor(s/CHUNK))).toBe(false);
  expect(Math.abs(parkingOuter(s+.5)-parkingOuter(s))).toBeLessThan(.4);
  const p=point(s,parkingOuter(s));expect(project(p.x,p.z).o).toBeCloseTo(parkingOuter(s),4);
 }
});
it('supports entrance, parking lane and return while blocking lateral passage through the screen',()=>{
 const middle=-HALF_WIDTH-PARKING.gap-PARKING.lane/2;
 expect(parkingContains(PARKING.split-10,middle,1,true)).toBe(true);
 expect(parkingContains(1500,middle,1,true)).toBe(true);
 expect(parkingContains(PARKING.join+10,middle,1,true)).toBe(true);
 expect(parkingContains(1500,-HALF_WIDTH-1,1,true)).toBe(false);
 expect(parkingClamp(1500,middle,1,true,-4)).toBeCloseTo(-HALF_WIDTH+1);
 expect(parkingClamp(1500,0,1,true,middle)).toBeCloseTo(-HALF_WIDTH-PARKING.gap-1);
 expect(parkingClamp(1500,middle,1,false)).toBeCloseTo(-HALF_WIDTH+1);
 expect(parkingContains(1500,parkingOuter(1500)+1.2,1,true)).toBe(true);
});
it('removes only the entrance/exit side barriers and poles, with one shared parking fixture layout',()=>{
 expect(parkingBarrierRanges(1280,1440,true)).toEqual([[1280,1320]]);
 expect(parkingBarrierRanges(1600,1760,true)).toEqual([[1600,PARKING.join]]);
 expect(parkingBarrierRanges(1760,1920,true)).toEqual([[1800,1920]]);
 expect(parkingBarrierRanges(1280,1440,false)).toEqual([[1280,1440]]);
 const fixtures=Array.from({length:12},(_,id)=>parkingFixtures(id,true)).flat();
 expect(fixtures).toHaveLength(11);
 for(let i=1;i<fixtures.length;i++)expect(fixtures[i].s-fixtures[i-1].s).toBe(40);
 for(const f of fixtures){expect(f.post).toBeLessThan(parkingOuter(f.s));expect(f.sourceY).toBeCloseTo(f.y-.08);}
 for(let id=8;id<12;id++)for(const f of streetFixtureStations(id,true))expect(f.side===-1&&parkingOpening(f.s)).toBe(false);
 expect(parkingFixtures(9,false)).toEqual([]);
});
