import {it,expect} from 'vitest';import {point,project,height,tunnel,CHUNK,streetLightAnchor,STREET_EMITTER_INSET,STREET_EMITTER_HEIGHT,STREET_POLE_OFFSET} from '../src/world/ExpresswayProfile';it('projects highway lane positions across chunk boundaries',()=>{for(let s=-3000;s<3000;s+=37){for(const o of [-5,0,5]){const p=point(s,o),q=project(p.x,p.z);expect(q.s).toBeCloseTo(s,5);expect(q.o).toBeCloseTo(o,5);expect(height(p.x,p.z)).toBeCloseTo(p.y,5);}}});it('has continuous tunnel blocks and open highway',()=>{expect(tunnel(0)).toBe(false);expect(tunnel(5*CHUNK)).toBe(true);expect(tunnel(8*CHUNK)).toBe(false);});
it('aligns the open-road light with the calibrated street GLB emitter on both sides',()=>{
 for(let s=-1900;s<4000;s+=137)for(const side of [-1,1]){
  const pole=point(s,side*STREET_POLE_OFFSET),light=streetLightAnchor(s,side),p=project(light.x,light.z);
  expect(Math.hypot(light.x-pole.x,light.z-pole.z)).toBeCloseTo(STREET_EMITTER_INSET,6);
  expect(light.y-pole.y).toBeCloseTo(STREET_EMITTER_HEIGHT-.01,6);
  expect(p.s).toBeCloseTo(s,5);expect(p.o).toBeCloseTo(side*(STREET_POLE_OFFSET-STREET_EMITTER_INSET),5);
 }
});
