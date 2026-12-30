export function graphicsProfile(value:string|null){
 if(value==='low')return {scale:.65,liveReflection:false,postprocess:false};
 if(value==='eco')return {scale:1,liveReflection:false,postprocess:true};
 if(value==='arcade')return {scale:1,liveReflection:false,postprocess:false,stylized:true,lightQuality:'simple'};
 return {scale:1,liveReflection:true,postprocess:true};
}
