export function graphicsProfile(value:string|null){
 if(value==='low')return {scale:.65,liveReflection:false,postprocess:false};
 if(value==='full'||value==='high')return {scale:1,liveReflection:true,postprocess:true};
 return {scale:.85,liveReflection:true,postprocess:true};
}
