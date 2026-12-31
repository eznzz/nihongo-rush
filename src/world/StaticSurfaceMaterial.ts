import * as T from 'three';
/** Keep texture/UV and fog response, omit physically based specular evaluation. */
export function diffuseStaticMaterial(source:T.MeshStandardMaterial){
 return new T.MeshLambertMaterial({color:source.color.clone(),map:source.map,side:source.side,fog:source.fog,vertexColors:source.vertexColors,emissive:source.emissive.clone(),emissiveMap:source.emissiveMap,emissiveIntensity:source.emissiveIntensity,transparent:source.transparent,opacity:source.opacity,depthWrite:source.depthWrite,alphaTest:source.alphaTest});
}
