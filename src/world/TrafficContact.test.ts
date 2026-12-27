import {it,expect} from 'vitest';
import {resolveTrafficContact,type ContactState} from './TrafficContact';
const state=(x:number,vx:number):ContactState=>({x,z:0,yaw:0,vx,vz:0,yawRate:0});
it('does not add kinetic energy in a head-on vehicle contact',()=>{const player=state(0,10),npc=state(3,-10);const before=player.vx**2+npc.vx**2;const hit=resolveTrafficContact(player,4.5,1.9,{x:3,z:0,yaw:Math.PI},4.5,1.9,10,npc,1500,1500);expect(hit).toBeGreaterThan(0);expect(player.vx).toBeLessThan(10);expect(npc.vx).toBeGreaterThan(-10);expect(player.vx**2+npc.vx**2).toBeLessThan(before);});
it('conserves linear momentum for unequal vehicle masses',()=>{const player=state(0,12),npc=state(3,-2);const before=1500*player.vx+4200*npc.vx;resolveTrafficContact(player,4.5,1.9,{x:3,z:0,yaw:Math.PI},5,2.1,2,npc,1500,4200);expect(1500*player.vx+4200*npc.vx).toBeCloseTo(before,6);});
it('does not impart impulse when bodies are separating',()=>{const player=state(0,-2),npc=state(3,2);const hit=resolveTrafficContact(player,4.5,1.9,{x:3,z:0,yaw:Math.PI},4.5,1.9,2,npc);expect(hit).toBe(0);expect(player.vx).toBe(-2);expect(npc.vx).toBe(2);});
it('corrects penetration without moving either body through the other',()=>{const player=state(0,0),npc=state(2,0);resolveTrafficContact(player,4.5,1.9,{x:2,z:0,yaw:0},4.5,1.9,0,npc);expect(player.x).toBeLessThan(0);expect(npc.x).toBeGreaterThan(2);});
