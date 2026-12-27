export function fixturePoolQuality(profile:string|null){if(profile==='low')return {rows:4,cols:2};if(profile==='full'||profile==='high')return {rows:8,cols:4};return {rows:6,cols:4};}
