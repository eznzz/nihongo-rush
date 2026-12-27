import {it,expect} from 'vitest';
import {startupWarmupPositions} from './StartupQuality';
it('limits default road warmup by tier while preserving full and high',()=>{expect(startupWarmupPositions('low')).toEqual([80,960]);expect(startupWarmupPositions('eco')).toEqual([80,560,960]);expect(startupWarmupPositions(null)).toEqual([80,560,960]);expect(startupWarmupPositions('full')).toEqual([80,560,960,1440]);expect(startupWarmupPositions('high')).toEqual([80,560,960,1440]);});
