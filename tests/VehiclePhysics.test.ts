import {it,expect} from 'vitest';
import {VehiclePhysics} from '../src/physics/VehiclePhysics';
import {sampleAsphalt} from '../src/physics/SurfaceModel';
import {tireForces} from '../src/physics/TireModel';
import {wheelMounts} from '../src/vehicle/VehicleSpec';
it('limits combined tire force',()=>{const f=tireForces(1,1,3000,0.6);expect(Math.hypot(f.longitudinal,f.lateral)).toBeLessThanOrEqual(1800.000001);});
it('accelerates forward and remains finite',()=>{const p=new VehiclePhysics();for(let i=0;i<600;i++)p.step(1/120,{throttle:1,brake:0,steer:0,handbrake:0},sampleAsphalt(0.8));expect(p.state.z).toBeLessThan(-1);expect(Number.isFinite(p.state.vz)).toBe(true);expect(Math.abs(p.state.x)).toBeLessThan(0.001);p.reset();expect(p.state.z).toBe(0);});
it('stays stationary without input',()=>{const p=new VehiclePhysics();for(let i=0;i<120;i++)p.step(1/120,{throttle:0,brake:0,steer:0,handbrake:0},sampleAsphalt(1));expect(p.state.z).toBe(0);});

it('exposes the configured vehicle mass for collision resolution',()=>{const p=new VehiclePhysics();p.configure(wheelMounts(),new Map(),2400,.52,.52);expect(p.massKg).toBe(2400);});
