import {it,expect} from 'vitest';
import {resolveTrafficContact,type ContactState} from './TrafficContact';
const state=(z:number,vz:number):ContactState=>({x:0,z,yaw:0,vx:0,vz,yawRate:0});
it('dissipates energy in head-on contact',()=>{const p=state(0,10),n=state(3,-10),before=p.vz**2+n.vz**2;const hit=resolveTrafficContact(p,4.5,1.9,{x:0,z:3,yaw:Math.PI},4.5,1.9,10,n,1500,1500);expect(hit).toBeGreaterThan(0);expect(p.vz**2+n.vz**2).toBeLessThan(before);});
it('conserves momentum for unequal masses',()=>{const p=state(0,12),n=state(3,-2),before=1500*p.vz+4200*n.vz;resolveTrafficContact(p,4.5,1.9,{x:0,z:3,yaw:Math.PI},5,2.1,2,n,1500,2400);expect(1500*p.vz+4200*n.vz).toBeCloseTo(before,6);});
it('does not impulse separating bodies',()=>{const p=state(0,-2),n=state(3,2);expect(resolveTrafficContact(p,4.5,1.9,{x:0,z:3,yaw:Math.PI},4.5,1.9,2,n)).toBe(0);expect(p.vz).toBe(-2);expect(n.vz).toBe(2);});
it('corrects overlapping bodies',()=>{const p=state(0,0),n=state(2,0);resolveTrafficContact(p,4.5,1.9,{x:0,z:2,yaw:0},4.5,1.9,0,n);expect(Math.abs(p.x)+Math.abs(n.x)).toBeGreaterThan(0);expect(Math.sign(p.x)).not.toBe(Math.sign(n.x));});

it('applies angular impulse to an offset side impact',()=>{const p={x:0,z:0,yaw:0,vx:10,vz:0,yawRate:0},n={x:1.5,z:1.5,yaw:0,vx:-10,vz:0,yawRate:0};const hit=resolveTrafficContact(p,4.5,1.9,{x:1.5,z:1.5,yaw:0},4.5,1.9,10,n,1500,1500);expect(hit).toBeGreaterThan(0);expect(Math.abs(p.yawRate)).toBeGreaterThan(0);expect(Math.abs(n.yawRate)).toBeGreaterThan(0);});

it('includes rotational inertia in an off-centre side-impact impulse',()=>{const p={x:0,z:0,yaw:0,vx:8,vz:0,yawRate:0},n={x:1.55,z:1.35,yaw:0,vx:-2,vz:0,yawRate:0};const before=1500*p.vx+1800*n.vx;const hit=resolveTrafficContact(p,4.4,1.9,{x:1.55,z:1.35,yaw:0},4.6,1.9,2,n,1500,1800);expect(hit).toBeGreaterThan(0);expect(1500*p.vx+1800*n.vx).toBeCloseTo(before,6);expect(Math.abs(p.yawRate)+Math.abs(n.yawRate)).toBeGreaterThan(.01);});
it('transfers less linear velocity to a heavier truck in a side contact',()=>{const p={x:0,z:0,yaw:0,vx:8,vz:0,yawRate:0},truck={x:1.5,z:1.2,yaw:0,vx:0,vz:0,yawRate:0};resolveTrafficContact(p,4.4,1.9,{x:1.5,z:1.2,yaw:0},5.9,2.2,0,truck,1500,4200);expect(Math.hypot(truck.vx,truck.vz)).toBeLessThan(Math.hypot(p.vx,p.vz));});
