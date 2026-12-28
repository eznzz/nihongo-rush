import * as T from 'three';

const LIMIT=2048;
export class TrafficSkidMarks{
 readonly root=new T.Group();
 private readonly positions=new Float32Array(LIMIT*18);
 private readonly alpha=new Float32Array(LIMIT*6);
 private readonly geometry=new T.BufferGeometry();
 private readonly mesh:T.Mesh;
 private readonly previous=new Map<string,T.Vector3>();
 private cursor=0;private count=0;
 constructor(){
  this.geometry.setAttribute('position',new T.BufferAttribute(this.positions,3).setUsage(T.DynamicDrawUsage));
  this.geometry.setAttribute('markAlpha',new T.BufferAttribute(this.alpha,1).setUsage(T.DynamicDrawUsage));
  this.geometry.setDrawRange(0,LIMIT*6);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,vertexShader:`attribute float markAlpha;varying float vAlpha;void main(){vAlpha=markAlpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float vAlpha;void main(){gl_FragColor=vec4(vec3(.012,.012,.014),vAlpha);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>}`});
  this.mesh=new T.Mesh(this.geometry,material);this.mesh.name='npc-collision-skid-marks';this.mesh.frustumCulled=false;this.root.add(this.mesh);
 }
 add(slot:number,wheels:readonly T.Vector3[],intensity:number){
  if(!(intensity>0)){this.clearSlot(slot);return;}
  for(let i=0;i<wheels.length;i++){
   const key=slot+':'+i,next=wheels[i],last=this.previous.get(key);
   if(last){const dx=next.x-last.x,dz=next.z-last.z,len=Math.hypot(dx,dz);if(len>.035&&len<1.5){const nx=-dz/len*.095,nz=dx/len*.095,k=this.cursor*18;
    this.positions.set([last.x+nx,last.y+.006,last.z+nz,last.x-nx,last.y+.006,last.z-nz,next.x+nx,next.y+.006,next.z+nz,last.x-nx,last.y+.006,last.z-nz,next.x-nx,next.y+.006,next.z-nz,next.x+nx,next.y+.006,next.z+nz],k);
    this.alpha.set([intensity,intensity,intensity,intensity,intensity,intensity],this.cursor*6);this.cursor=(this.cursor+1)%LIMIT;this.count=Math.min(LIMIT,this.count+1);
   }else if(len>=1.5)this.previous.delete(key);}
   this.previous.set(key,next.clone());
  }
  this.geometry.getAttribute('position').needsUpdate=true;this.geometry.getAttribute('markAlpha').needsUpdate=true;
 }
 clearSlot(slot:number){for(let i=0;i<4;i++)this.previous.delete(slot+':'+i);}
 get segmentCount(){return this.count;}
 dispose(){this.geometry.dispose();(this.mesh.material as T.Material).dispose();this.root.clear();this.previous.clear();}
}
