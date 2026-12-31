import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export async function comparePerformance(files,{byBuild=false}={}){
if(!files.length)throw Error('Usage: node scripts/compare-performance.mjs low.log eco.log full.log');
const groups=new Map();
for(const file of files){const lines=(await readFile(file,'utf8')).split(/\r?\n/);const rows=[];
for(const line of lines){const match=line.match(/Wangan benchmark\s+(\{.*\})/);if(match)rows.push(JSON.parse(match[1]));}
if(new Set(rows.map(r=>r.graphicsPreset)).size!==1)throw Error(file+': mixed presets');
if(new Set(rows.map(r=>JSON.stringify([r.hybrid,r.highwayLightCount]))).size!==1)throw Error(file+': mixed lighting configurations');
if(rows.length<2)throw Error(file+': need warmup plus at least one measured interval');
for(const row of rows.slice(1)){if(!['low','eco','full','cinematic'].includes(row.graphicsPreset)||!Number.isFinite(row.seconds)||row.seconds<=0||!Number.isFinite(row.frames)||row.frames<=0||!Number.isFinite(row.low)||!Number.isFinite(row.p95)||!Array.isArray(row.viewport)||typeof row.car!=='string')throw Error(file+': invalid benchmark row');const key=byBuild?JSON.stringify([file.split(/[\\/]/).pop().split('__')[0],row.graphicsPreset]):row.graphicsPreset;const list=groups.get(key)??[];list.push(row);groups.set(key,list);}}
if(byBuild){const builds=new Set([...groups.keys()].map(k=>JSON.parse(k)[0]));if(builds.size<2)throw Error('Before/after comparison requires at least two distinct build labels');}
const all=[...groups.values()].flat();const signature=r=>JSON.stringify([r.viewport,r.devicePixelRatio,r.car,r.fixedScale,r.traffic,r.gpuPassTrace]);
if(all.some(r=>signature(r)!==signature(all[0])))throw Error('Incompatible viewport, car or benchmark settings');
const summary=[...groups].map(([key,rows])=>{const [build,preset]=byBuild?JSON.parse(key):[undefined,key];const seconds=rows.reduce((n,r)=>n+r.seconds,0),frames=rows.reduce((n,r)=>n+r.frames,0);const mean=k=>rows.every(r=>Number.isFinite(r[k]))?rows.reduce((n,r)=>n+r[k],0)/rows.length:null;return {build,preset,intervals:rows.length,seconds,fps:frames/seconds,worstInterval1PercentLow:Math.min(...rows.map(r=>r.low)),worstIntervalP95:Math.max(...rows.map(r=>r.p95)),meanSampledCalls:mean('calls'),meanSampledTriangles:mean('triangles'),meanScale:mean('scale'),meanCpuMs:mean('meanCpuMs'),meanShadowCpuMs:mean('meanShadowCpuMs'),meanTrafficMs:mean('meanTrafficMs'),meanRoadMs:mean('meanRoadMs'),meanRenderSubmissionMs:mean('meanRenderSubmissionMs'),highwayLightCount:mean('highwayLightCount'),hybrid:rows[0].hybrid};});
return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const args=process.argv.slice(2),byBuild=args.includes('--by-build'),files=args.filter(x=>x!=='--by-build');if(byBuild&&files.some(f=>!f.split(/[\\/]/).pop().includes('__')))throw Error('Use build__run.log filenames');const summary=await comparePerformance(files,{byBuild});console.log(JSON.stringify(summary,null,2));if(!byBuild&&summary.length!==3)console.warn('Incomplete comparison: all three presets required');}
