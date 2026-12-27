import {describe,it,expect} from 'vitest';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {comparePerformance} from './compare-performance.mjs';
const row={graphicsPreset:'low',viewport:[1280,720],devicePixelRatio:1,car:'240sx',fixedScale:false,traffic:true,gpuPassTrace:false,seconds:10,frames:600,low:50,p95:18};
async function fixture(rows,run){const dir=await mkdtemp(join(tmpdir(),'perf-'));try{const file=join(dir,'run.log');await writeFile(file,rows.map(r=>'Wangan benchmark '+JSON.stringify(r)).join('\n'));return await run(file);}finally{await rm(dir,{recursive:true,force:true});}}
describe('performance comparison',()=>{it('discards warmup and weights FPS by duration',async()=>{await fixture([{...row,frames:1},row,{...row,seconds:20,frames:600,low:25,p95:35}],async file=>{const [r]=await comparePerformance([file]);expect(r.fps).toBe(40);expect(r.worstInterval1PercentLow).toBe(25);expect(r.worstIntervalP95).toBe(35);});});it('rejects mixed presets',async()=>{await fixture([row,{...row,graphicsPreset:'full'}],async file=>{await expect(comparePerformance([file])).rejects.toThrow('mixed presets');});});it('rejects incompatible viewport',async()=>{await fixture([row,row,{...row,viewport:[1920,1080]}],async file=>{await expect(comparePerformance([file])).rejects.toThrow('Incompatible');});});});
