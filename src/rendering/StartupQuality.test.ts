import {it,expect} from 'vitest';
import {startupWarmupPositions} from './StartupQuality';
it('uses Low warmup workload for Eco and full warmup for Default',()=>{expect(startupWarmupPositions('eco')).toEqual(startupWarmupPositions('low'));expect(startupWarmupPositions(null)).toEqual([80,560,960,1440]);expect(startupWarmupPositions('full')).toEqual(startupWarmupPositions(null));});
