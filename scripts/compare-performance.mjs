import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export async function comparePerformance(files){
if(!files.length)throw Error('Usage: node scripts/compare-performance.mjs low.log eco.log full.log');
const groups=new Map();
for(const file of files){const lines=(await readFile(file,'utf8')).split(/\r?\n/);const rows=[];
for(const line of lines){const match=line.match(/Wangan benchmark\s+(\{.*\})/);if(match)rows.push(JSON.parse(match[1]));}
if(new Set(rows.map(r=>r.graphicsPreset)).size!==1)throw Error(file+': mixed presets');
if(rows.length<2)throw Error(file+': need warmup plus at least one measured interval');
for(const row of rows.slice(1)){if(!['low','eco','full'].includes(row.graphicsPreset)||!Number.isFinite(row.seconds)||row.seconds<=0||!Number.isFinite(row.frames)||row.frames<=0||!Number.isFinite(row.low)||!Number.isFinite(row.p95)||!Array.isArray(row.viewport)||typeof row.car!=='string')throw Error(file+': invalid benchmark row');const list=groups.get(row.graphicsPreset)??[];list.push(row);groups.set(row.graphicsPreset,list);}}
const all=[...groups.values()].flat();const signature=r=>JSON.stringify([r.viewport,r.devicePixelRatio,r.car,r.fixedScale,r.traffic,r.gpuPassTrace]);
if(all.some(r=>signature(r)!==signature(all[0])))throw Error('Incompatible viewport, car or benchmark settings');
const summary=[...groups].map(([preset,rows])=>{const seconds=rows.reduce((n,r)=>n+r.seconds,0),frames=rows.reduce((n,r)=>n+r.frames,0);const mean=k=>rows.every(r=>Number.isFinite(r[k]))?rows.reduce((n,r)=>n+r[k],0)/rows.length:null;return {preset,intervals:rows.length,seconds,fps:frames/seconds,worstInterval1PercentLow:Math.min(...rows.map(r=>r.low)),worstIntervalP95:Math.max(...rows.map(r=>r.p95)),meanSampledCalls:mean('calls'),meanSampledTriangles:mean('triangles'),meanScale:mean('scale'),meanCpuMs:mean('meanCpuMs'),meanShadowCpuMs:mean('meanShadowCpuMs'),meanTrafficMs:mean('meanTrafficMs')};});
return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const summary=await comparePerformance(process.argv.slice(2));console.log(JSON.stringify(summary,null,2));if(summary.length!==3)console.warn('Incomplete comparison: all three presets required');}
