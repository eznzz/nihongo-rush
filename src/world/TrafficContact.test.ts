import {it,expect} from 'vitest';
import {resolveTrafficContact,type ContactState} from './TrafficContact';
const state=(x:number,vx:number):ContactState=>({x,z:0,yaw:0,vx,vz:0,yawRate:0});
it('dissipates energy in head-on contact',()=>{const p=state(0,10),n=state(3,-10),before=p.vx**2+n.vx**2;const hit=resolveTrafficContact(p,4.5,1.9,{x:3,z:0,yaw:Math.PI},4.5,1.9,10,n,1500,1500);expect(hit).toBeGreaterThan(0);expect(p.vx**2+n.vx**2).toBeLessThan(before);});
it('conserves momentum for unequal masses',()=>{const p=state(0,12),n=state(3,-2),before=1500*p.vx+4200*n.vx;resolveTrafficContact(p,4.5,1.9,{x:3,z:0,yaw:Math.PI},5,2.1,2,n,1500,4200);expect(1500*p.vx+4200*n.vx).toBeCloseTo(before,6);});
it('does not impulse separating bodies',()=>{const p=state(0,-2),n=state(3,2);expect(resolveTrafficContact(p,4.5,1.9,{x:3,z:0,yaw:Math.PI},4.5,1.9,2,n)).toBe(0);expect(p.vx).toBe(-2);expect(n.vx).toBe(2);});
it('corrects overlapping bodies',()=>{const p=state(0,0),n=state(2,0);resolveTrafficContact(p,4.5,1.9,{x:2,z:0,yaw:0},4.5,1.9,0,n);expect(p.x).toBeLessThan(0);expect(n.x).toBeGreaterThan(2);});
