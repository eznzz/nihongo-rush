export function cityQuality(profile:string|null){
 if(profile==='low')return {behind:2,ahead:4,compactLights:true,halos:false};
 if(profile==='full'||profile==='high')return {behind:3,ahead:5,compactLights:false,halos:true};
 return {behind:3,ahead:5,compactLights:true,halos:true};
}
