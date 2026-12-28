import {it,expect} from 'vitest';
import {driveTraffic,LANES,type TrafficDriver} from './TrafficAI';
import {trafficLateralLimit} from './TrafficMotion';
const driver=():TrafficDriver=>({s:0,o:LANES[1],lane:1,target:1,speed:20,desired:20,cooldown:0,mode:'CRUISE'});
it('brakes instead of selecting occupied adjacent lanes',()=>{const c=driver();const obstacles=[{s:12,o:LANES[1],speed:0,length:4,width:2},...([0,2].map(l=>({s:0,o:LANES[l],speed:20,length:4,width:2})))];for(let i=0;i<10;i++)driveTraffic(c,4,2,obstacles,.05);expect(c.target).toBe(1);expect(c.speed).toBeLessThan(20);});
it('does not immediately restart an aborted maneuver',()=>{const c=driver();c.target=0;c.o=LANES[1]+(LANES[0]-LANES[1])*.1;driveTraffic(c,4,2,[{s:0,o:LANES[0],speed:20,length:4,width:2}],.05);expect(c.target).toBe(1);expect(c.cooldown).toBeGreaterThan(2);});
it('does not move sideways from rest behind a blocked lane',()=>{const c=driver();c.speed=0;c.target=0;driveTraffic(c,4,2,[{s:4,o:LANES[1],speed:0,length:4,width:2}],.05);expect(c.o).toBe(LANES[1]);});

it('rechecks lane safety on each driver step when an obstacle appears',()=>{const c=driver();c.target=0;c.o=LANES[1]+(LANES[0]-LANES[1])*.1;driveTraffic(c,4,2,[],.05);expect(c.target).toBe(0);driveTraffic(c,4,2,[{s:c.s,o:LANES[0],speed:c.speed,length:4,width:2}],.05);expect(c.target).toBe(1);});

it('does not ignore a fast approaching rear vehicle during avoidance',()=>{const c=driver();driveTraffic(c,4,2,[{s:12,o:LANES[1],speed:0,length:4,width:2},{s:-60,o:LANES[0],speed:45,length:4,width:2},{s:0,o:LANES[2],speed:20,length:4,width:2}],.05);expect(c.target).toBe(1);});

it('bleeds off post-impact lateral velocity without snapping to the lane limit',()=>{const c=driver();c.contactTime=.01;c.lateralVelocity=4;driveTraffic(c,4,2,[],.05);expect(c.contactTime).toBe(0);expect(c.lateralVelocity).toBeLessThan(4);expect(c.lateralVelocity).toBeGreaterThan(trafficLateralLimit(c.speed));for(let i=0;i<80;i++)driveTraffic(c,4,2,[],.05);expect(Math.abs(c.lateralVelocity??0)).toBeLessThan(.5);});
