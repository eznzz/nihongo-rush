import {it,expect} from 'vitest';
import {PARKING,parkingOuter,parkingClamp,parkingContains,parkingBarrierRanges,parkingOpening,parkingFixtures,streetFixtureStations,parkingGore,parkingPaintClamp,parkingMainEdgeOpenings,parkingHatches,paintPolygonArea,parkingTruckBounds,parkingTruckZones,parkingBayDivider,parkingAmenityFixtures} from './ParkingProfile';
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
 for(const f of fixtures){expect(f.post).toBeLessThan(parkingOuter(f.s));expect(f.sourceY).toBeCloseTo(f.y-.01);}
 for(let id=8;id<12;id++)for(const f of streetFixtureStations(id,true))expect(f.side===-1&&parkingOpening(f.s)).toBe(false);
 expect(parkingFixtures(9,false)).toEqual([]);
});


it('V3 gore expands to the full median without escaping the paved approach',()=>{
 for(const [tip,dir] of [[PARKING.split,-1],[PARKING.join,1]]){
  const nose=tip+dir*4.2,range=parkingGore(tip,dir,nose);
  expect(range.right-range.left).toBeGreaterThan(PARKING.gap);
  expect(parkingGore(tip,dir,nose+dir*32).right-parkingGore(tip,dir,nose+dir*32).left).toBeCloseTo(0);
  for(let s=range.from;s<=range.to;s+=.1){const {left,right}=parkingGore(tip,dir,s);expect(left).toBeLessThanOrEqual(right);expect(left).toBeGreaterThan(parkingOuter(s));}
 }
});
it('clips bay paint to the actual pavement instead of extending under the sidewalk',()=>{
 for(let s=PARKING.split;s<=PARKING.join;s+=.5){
  const a=parkingPaintClamp(s,-100),b=parkingPaintClamp(s,100);
  expect(a).toBeCloseTo(parkingOuter(s)+.12);expect(b).toBeCloseTo(-HALF_WIDTH-.10);expect(a).toBeLessThan(b);
 }
});


it('V4 main lane dashes never overlap either closed gore',()=>{
 const ranges=parkingMainEdgeOpenings();
 expect(ranges[0][1]).toBeCloseTo(parkingGore(PARKING.split,-1,PARKING.split-4.2).from);
 expect(ranges[1][0]).toBeCloseTo(parkingGore(PARKING.join,1,PARKING.join+4.2).to);
 for(const [tip,dir] of [[PARKING.split,-1],[PARKING.join,1]]){
  const nose=tip+dir*4.2,{from,to}=parkingGore(tip,dir,nose);
  const stripes=parkingHatches(from,to,s=>parkingGore(tip,dir,s).left,s=>parkingGore(tip,dir,s).right,dir);
  expect(stripes.length).toBeGreaterThan(30);
  for(const stripe of stripes){expect(paintPolygonArea(stripe)).toBeGreaterThan(0);for(const [s,o] of stripe){const b=parkingGore(tip,dir,s);expect(o).toBeGreaterThanOrEqual(b.left-1e-6);expect(o).toBeLessThanOrEqual(b.right+1e-6);}}
 }
});
it('covers every non-parking interval in the truck strip and preserves three accessible bays',()=>{
 const zones=parkingTruckZones();expect(zones[0].from).toBe(PARKING.split);expect(zones.at(-1)?.to).toBe(PARKING.join);
 expect(zones.filter(z=>z.kind==='bay')).toHaveLength(3);
 for(let i=1;i<zones.length;i++)expect(zones[i].from).toBe(zones[i-1].to);
 for(const z of zones.filter(z=>z.kind==='hatch')){
  const polys=parkingHatches(z.from,z.to,s=>parkingTruckBounds(s).left,s=>parkingTruckBounds(s).right,1);
  expect(polys.length).toBeGreaterThan(0);
  for(const p of polys)for(const [s,o] of p){const b=parkingTruckBounds(s);expect(o).toBeGreaterThanOrEqual(b.left-.003);expect(o).toBeLessThanOrEqual(b.right+.003);}
 }
});
it('double parking separators use 35-degree parallel legs and a rounded lane end',()=>{
 for(let i=0;i<=PARKING.bays;i++){
  const p=parkingBayDivider(i);expect(p).toHaveLength(15);
  for(const [a,b] of [[p[0],p[1]],[p[13],p[14]]])expect(Math.atan2(Math.abs(a[1]-b[1]),Math.abs(a[0]-b[0]))*180/Math.PI).toBeCloseTo(PARKING.bayAngle,5);
  expect(p[0][1]).toBeCloseTo(p[14][1]);expect(Math.hypot(p[1][0]-p[13][0],p[1][1]-p[13][1])).toBeCloseTo(.44);
  for(const [s,o] of p)expect(o).toBeGreaterThan(parkingOuter(s));
 }
});
it('amenity lights align with the shelter and bollard diffusers',()=>{
 const list=Array.from({length:12},(_,i)=>parkingAmenityFixtures(i,true)).flat();
 expect(list.filter(f=>f.kind==='shelter')).toHaveLength(2);expect(list.filter(f=>f.kind==='bollard')).toHaveLength(9);
 for(const f of list){expect(f.y-f.sourceY).toBeCloseTo(f.kind==='shelter'?f.h/2+.01:0);expect(f.o).toBeLessThan(parkingOuter(f.s));}
 expect(parkingAmenityFixtures(9,false)).toEqual([]);
});
