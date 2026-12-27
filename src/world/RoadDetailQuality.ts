export function roadDetailQuality(profile:string|null){
 if(profile==='low')return {halos:false,tracks:false,ventStep:2};
 if(profile==='full'||profile==='high')return {halos:true,tracks:true,ventStep:1};
 return {halos:true,tracks:true,ventStep:2};
}
