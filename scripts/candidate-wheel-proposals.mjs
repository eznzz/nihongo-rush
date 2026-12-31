// Review-only AABB estimates; never used as runtime wheel pivots.
export function proposeWheels(regions){
 const keys=['leftNegativeZ','rightNegativeZ','leftPositiveZ','rightPositiveZ'];
 const wheels={};
 for(const k of keys){
  const candidates=(regions[k]??[]).filter(p=>/tyre|tire|rubber|tread/i.test([p.node,p.mesh,p.material].join(' '))&&p.center?.length===3&&p.size?.length===3&&[...p.center,...p.size].every(Number.isFinite)&&p.size.every(x=>x>0));
  candidates.sort((a,b)=>b.size[1]*b.size[2]-a.size[1]*a.size[2]);
  const p=candidates[0];
  if(p)wheels[k]={node:p.node,mesh:p.mesh,primitive:p.primitive,center:p.center,radiusEstimate:(p.size[1]+p.size[2])/4,roundness:Math.min(p.size[1],p.size[2])/Math.max(p.size[1],p.size[2])};
 }
 const complete=keys.every(k=>wheels[k]);
 const distance=(a,b,i)=>Math.abs(wheels[a].center[i]-wheels[b].center[i]);
 const metrics=complete?{negativeZTrack:distance(keys[0],keys[1],0),positiveZTrack:distance(keys[2],keys[3],0),leftWheelbase:distance(keys[0],keys[2],2),rightWheelbase:distance(keys[1],keys[3],2)}:null;
 return {status:'review-only',complete,wheels,metrics,axis:null,forwardSign:null,units:'fraction of source length',warnings:['AABB estimates are not fitted hubs or rotation axes','Confirm tire identity, skin pose, orientation and scale before use',...(!complete?['Missing named tire candidates']:[])]};
}
