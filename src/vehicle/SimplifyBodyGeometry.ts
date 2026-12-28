import * as T from 'three';
import {MeshoptSimplifier} from 'meshoptimizer';
export const bodyLodRatio=.45;
export async function prepareBodySimplifier(){
 await MeshoptSimplifier.ready;
 return simplifyBodyGeometry;
}
// Retain original vertex attributes; simplify only the triangle index buffer.
export function simplifyBodyGeometry(g:T.BufferGeometry){
 const p=g.getAttribute('position'),index=g.index;
 if(!index||!p||p.itemSize!==3||p.normalized||index.count<300||index.count%3||g.groups.length>1||g.drawRange.start!==0||g.drawRange.count<index.count)return g;
 const positions=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){positions[i*3]=p.getX(i);positions[i*3+1]=p.getY(i);positions[i*3+2]=p.getZ(i);}
 const target=Math.max(3,Math.floor(index.count*bodyLodRatio/3)*3);
 const [indices]=MeshoptSimplifier.simplify(Uint32Array.from(index.array),positions,3,target,.01,['LockBorder']);
 if(indices.length>=index.count||indices.length<3)return g;
 g.setIndex(new T.Uint32BufferAttribute(indices,1));
 if(g.groups.length===1){const group=g.groups[0];g.clearGroups();g.addGroup(0,indices.length,group.materialIndex);}
 return g;
}
