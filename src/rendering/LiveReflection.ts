import {ARCADE_PROFILE} from './ArcadeProfile';
import * as T from 'three';
import {ReflectionSchedule} from './ReflectionSchedule';
const target=()=>{const low=typeof location!=='undefined'&&new URLSearchParams(location.search).get('reflectionSimple')==='1';const size=low?ARCADE_PROFILE.reflectionSize:64;return new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});};
export class LiveReflection {
 private front=target();private back=target();private probe=new T.CubeCamera(.2,100,this.back);
 private schedule=new ReflectionSchedule();private last=new T.Vector3(Infinity,0,0);private materials=new Map<T.MeshStandardMaterial,{map:T.Texture|null,intensity:number}>();private pos=new T.Vector3();private cycleMs=0;
 updates=0;lastCaptureMs=0;lastCycleMs=0;facesRendered=0;get pendingFace(){return this.schedule.pendingFace;}readonly captureMode='incremental-double-buffer';
 private publish(car:T.Object3D){[this.front,this.back]=[this.back,this.front];this.probe.renderTarget=this.back;car.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m instanceof T.MeshStandardMaterial&&(this.materials.has(m)||m.roughness<.8)){if(!this.materials.has(m)){this.materials.set(m,{map:m.envMap,intensity:m.envMapIntensity});m.needsUpdate=true;}m.envMap=this.front.texture;m.envMapIntensity=.45;}});this.updates++;this.lastCycleMs=this.cycleMs;this.cycleMs=0;}
 async warm(renderer:T.WebGLRenderer,scene:T.Scene,car:T.Object3D){const visible=car.visible,previous=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel();car.visible=false;try{this.probe.position.copy(car.getWorldPosition(this.pos));this.probe.position.y+=.5;this.probe.updateMatrixWorld(true);renderer.setRenderTarget(this.back,0);for(const camera of this.probe.children)if(camera instanceof T.Camera)await renderer.compileAsync(scene,camera);const start=performance.now();this.probe.update(renderer,scene);this.cycleMs=performance.now()-start;this.lastCaptureMs=this.cycleMs;this.facesRendered+=6;this.last.copy(this.pos);this.schedule.reset();this.publish(car);}finally{renderer.setRenderTarget(previous,face,mip);car.visible=visible;}}
 update(renderer:T.WebGLRenderer,scene:T.Scene,car:T.Object3D,dt:number){
 const face=this.schedule.nextLazy(dt,()=>{car.getWorldPosition(this.pos);return this.last.distanceTo(this.pos);});if(face<0)return;
 if(face===0){car.getWorldPosition(this.pos);this.last.copy(this.pos);this.probe.position.copy(this.pos);this.probe.position.y+=.5;this.probe.updateMatrixWorld(true);}
 const start=performance.now(),visible=car.visible,previous=renderer.getRenderTarget(),previousFace=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel(),xr=renderer.xr.enabled,generate=this.back.texture.generateMipmaps;
 car.visible=false;try{renderer.xr.enabled=false;this.back.texture.generateMipmaps=face===5;renderer.setRenderTarget(this.back,face);renderer.render(scene,this.probe.children[face] as T.Camera);this.facesRendered++;}finally{renderer.setRenderTarget(previous,previousFace,mip);renderer.xr.enabled=xr;this.back.texture.generateMipmaps=generate;car.visible=visible;this.lastCaptureMs=performance.now()-start;this.cycleMs+=this.lastCaptureMs;}
 if(face===5){this.back.texture.needsPMREMUpdate=true;this.publish(car);}
 }
 dispose(){for(const [m,original] of this.materials){m.envMap=original.map;m.envMapIntensity=original.intensity;m.needsUpdate=true;}this.materials.clear();this.front.dispose();this.back.dispose();}
}
