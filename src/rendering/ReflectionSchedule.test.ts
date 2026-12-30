import {describe,it,expect} from 'vitest';
import {ReflectionSchedule} from './ReflectionSchedule';
describe('reflection scheduling',()=>{
 it('captures one face per frame and completes all six',()=>{const s=new ReflectionSchedule();expect(s.next(.5,10)).toBe(-1);expect(s.next(.25,10)).toBe(0);expect(Array.from({length:5},()=>s.next(.016,0))).toEqual([1,2,3,4,5]);expect(s.pendingFace).toBe(-1);expect(s.next(.016,0)).toBe(-1);});
 it('refreshes stationary probes after three seconds',()=>{const s=new ReflectionSchedule();expect(s.next(2.9,0)).toBe(-1);expect(s.next(.2,0)).toBe(0);s.reset();expect(s.pendingFace).toBe(-1);});
});

it('does not request world position while waiting for minimum interval or capturing remaining faces',()=>{
 const schedule=new ReflectionSchedule();let calls=0;const distance=()=>{calls++;return 9;};
 expect(schedule.nextLazy(.5,distance)).toBe(-1);expect(calls).toBe(0);
 expect(schedule.nextLazy(.25,distance)).toBe(0);expect(calls).toBe(1);
 for(let face=1;face<=5;face++)expect(schedule.nextLazy(.016,distance)).toBe(face);
 expect(calls).toBe(1);
});
