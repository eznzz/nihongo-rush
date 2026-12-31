import {cars,importedYawCorrection} from '../vehicle/CarCatalog';
import {parkingEnabled,parkingVehicleSlots,parkingSiteForRange} from './ParkingProfile';
import {trafficSteer,trafficHeadingOffset} from './TrafficMotion';
import {TrafficSkidMarks} from './TrafficSkidMarks';
import {prepareTrafficWheels,animateTrafficWheels} from './TrafficWheels';
import * as T from 'three';
import {trafficLod,trafficLodFile} from './TrafficLod';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';


import {alignParkedVehicle} from '../vehicle/AlignParkedVehicle';
import {setEconomyMaterials} from '../vehicle/OptimizeBody';
import {paintTrafficBody,trafficPaintSource} from './TrafficPaint';
import {trafficFleet,chooseTraffic,chooseTrafficColor,chooseTownAceColor,type TrafficEntry} from './TrafficFleet';
import {resolveTrafficContact,type ContactState} from './TrafficContact';
import {point,project,HALF_WIDTH} from './ExpresswayProfile';
import {LANES,driveTraffic,type TrafficDriver,type TrafficObstacle} from './TrafficAI';
export {LANES} from './TrafficAI';
export function trafficPose(s:number,lane:number,o:number=LANES[lane],nextO:number=o){const p=point(s,o),q=point(s+1,nextO);return {...p,yaw:Math.atan2(p.x-q.x,p.z-q.z)};}
type Slot=TrafficDriver&{entry?:TrafficEntry;color:number;model?:T.Group;lod?:number;planIn?:number;obstacle?:TrafficObstacle;wheelDistance?:number; impactYaw?:number; impactRate?:number};
const fallbackBounds={length:4.8,width:1.9};
const masses:Readonly<Record<string,number>>={"gto":1710,"impreza":1500,"aristo":1680,"townace":1400,"npr":2400};
const noObstacles:readonly TrafficObstacle[]=[];
export class ExpresswayTraffic{
 readonly root=new T.Group();private skidMarks=new TrafficSkidMarks();private slots:Slot[]=[];private center=NaN;
 private bounds=new Map<string,{width:number;length:number}>();private beam=new T.SpotLight(0xffefd8,450,38,.42,.65,2);private loading?:Promise<void>;private templates=new Map<string,T.Group>();private variants=new Map<string,T.Group>();private pool=new Map<string,T.Group[]>();private attachBudget=1;private pooledCount=0;private poolCapacity=12;private poolPerKey=2;private poolHits=0;private poolMisses=0;private droppedModels=0;private others:TrafficObstacle[]=[];private candidates=0;private queries=0;
 private retiredMaterials=new Set<T.Material>();private disposedMaterials=0;
 private retireVariant(root:T.Group){root.traverse(o=>{if(o instanceof T.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(trafficPaintSource.has(m))this.retiredMaterials.add(m);});}
 private trimVariants(protectedKey?:string){while(this.variants.size>24){let evicted=false;for(const [old,v] of this.variants){if(old===protectedKey||this.pool.has(old)||this.slots.some(slot=>slot.model&&slot.entry&&this.variantKey(slot.entry.id,slot.color,slot.lod!)===old))continue;this.variants.delete(old);this.retireVariant(v);evicted=true;break;}if(!evicted)break;}}
 private collectRetired(){if(!this.retiredMaterials.size)return;for(const m of this.retiredMaterials){m.dispose();this.disposedMaterials++;}this.retiredMaterials.clear();}
 visitShadowModels(visit:(model:T.Group)=>void){for(const c of this.slots)if(c.model)visit(c.model);}
 visitAudio(visit:(id:number,x:number,z:number,speed:number,model:string)=>void){this.slots.forEach((c,i)=>{if(c.model&&c.entry)visit(i,c.model.position.x,c.model.position.z,c.speed,c.entry.id);});}
 visitShadows(visit:(x:number,z:number,yaw:number,width:number,length:number)=>void){for(const c of this.slots)if(c.model&&c.entry)visit(c.model.position.x,c.model.position.z,c.model.rotation.y,this.bounds.get(c.entry.id)?.width??1.8,c.entry.length);}
 stats(){let pooled=0,active=0;const lod=[0,0,0];for(const list of this.pool.values())pooled+=list.length;for(const slot of this.slots)if(slot.model){active++;if(slot.lod!==undefined)lod[slot.lod]++;}return {active,pooled,lod,poolHits:this.poolHits,poolMisses:this.poolMisses,droppedModels:this.droppedModels,disposedMaterials:this.disposedMaterials,meanCandidates:this.queries?this.candidates/this.queries:0,variants:this.variants.size,templates:this.templates.size,poolCapacity:this.poolCapacity,poolPerKey:this.poolPerKey};}
 geometryAudit(){return [...this.templates].map(([id,root])=>{let meshes=0,groups=0,triangles=0;const materials=new Set<T.Material>(),geometries=new Set<T.BufferGeometry>();root.traverse(o=>{if(!(o instanceof T.Mesh))return;meshes++;const g=o.geometry;geometries.add(g);groups+=g.groups.length;triangles+=Math.floor((g.index?.count??g.attributes.position?.count??0)/3);for(const mat of Array.isArray(o.material)?o.material:[o.material])materials.add(mat);});return {id,meshes,groups,triangles,materials:materials.size,geometries:geometries.size};});}
 private lampAnchors:Record<string,number[][]>={gto:[[.591,.380,-2.035],[.538,.714,2.134]],impreza:[[.539,.626,-1.956],[.691,.848,1.970]],aristo:[[.72,.62,-2.20],[.73,.69,2.20]],npr:[[.765,.785,-2.799],[.735,.585,2.581]],townace:[[.665,.853,-1.946],[.655,1.49,1.96]]};
 private optics=new WeakMap<T.Group,T.Group>();private groundBeamMaterial?:T.MeshBasicMaterial;
 private glowTexture?:T.DataTexture;private beamTexture?:T.DataTexture;private beamGeometry=new T.PlaneGeometry(1,1);
 private readonly glintView=new T.Vector3();private readonly glintWorld=new T.Vector3();private readonly glintNormal=new T.Vector3();private readonly glintRotation=new T.Quaternion();
 private bindOptics(model:T.Group,id:string){
 const anchors=this.lampAnchors;
 if(!this.glowTexture){const n=64,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*Math.exp(-5*r*r)*Math.max(0,1-r*r));}this.glowTexture=new T.DataTexture(data,n,n);this.glowTexture.needsUpdate=true;this.glowTexture.magFilter=T.LinearFilter;this.glowTexture.generateMipmaps=true;this.glowTexture.minFilter=T.LinearMipmapLinearFilter;}
 const group=new T.Group();group.name='npc-optical-glints';let opticsFrame=-1;const cameraLocal=new T.Vector3();const pair=anchors[id];if(pair)for(let end=0;end<2;end++){const [x,y,z]=pair[end];for(const side of [-1,1]){const material=new T.SpriteMaterial({map:this.glowTexture,color:end?new T.Color(0xff1910).multiplyScalar(2):0xffffff,opacity:end?.82:1,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false});const sprite=new T.Sprite(material);// UV-calibrated lamps use a smaller surface clearance than approximate legacy anchors.
 const clearance=(id==='townace'||id==='npr')?.015:.045;sprite.position.set(side*x,y,z+(end?clearance:-clearance));sprite.scale.set(end?(id==='townace'?.15:id==='npr'?.22:.29):.58,end?(id==='townace'?.38:id==='npr'?.12:.20):.39,1);sprite.onBeforeRender=(renderer,_scene,camera)=>{const frame=renderer.info.render.frame;if(frame!==opticsFrame){cameraLocal.copy(camera.getWorldPosition(this.glintView));model.worldToLocal(cameraLocal);opticsFrame=frame;}const dx=cameraLocal.x-sprite.position.x,dy=cameraLocal.y-sprite.position.y,dz=cameraLocal.z-sprite.position.z,inv=1/Math.max(1e-6,Math.hypot(dx,dy,dz));const facing=T.MathUtils.smoothstep((end?dz:-dz)*inv,.05,.65);material.opacity=(end?.82:1)*facing*(1-.8*T.MathUtils.smoothstep(1/inv,65,180));};group.add(sprite);}}
 if(pair){if(!this.beamTexture){const n=128,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const t=(y+.5)/n,u=Math.abs((x+.5)/n*2-1),width=.14+.78*t;const fade=Math.sin(Math.PI*t)*Math.exp(-1.5*t);const i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*fade*Math.exp(-4*(u/width)**2)*Math.max(0,1-u/width));}this.beamTexture=new T.DataTexture(data,n,n);this.beamTexture.needsUpdate=true;this.beamTexture.minFilter=T.LinearFilter;this.beamTexture.magFilter=T.LinearFilter;}
 const [x,,z]=pair[0];const m=this.groundBeamMaterial??=new T.MeshBasicMaterial({map:this.beamTexture,color:0xfff3df,opacity:.68,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const beam=new T.InstancedMesh(this.beamGeometry,m,2);beam.name='npc-headlight-ground-beam';const transform=new T.Object3D();transform.rotation.x=-Math.PI/2;transform.scale.set(4.8,20,1);for(let i=0;i<2;i++){transform.position.set((i===0?-1:1)*x,.035,z-8);transform.updateMatrix();beam.setMatrixAt(i,transform.matrix);}beam.instanceMatrix.needsUpdate=true;beam.computeBoundingSphere();group.add(beam);}
 model.add(group);this.optics.set(model,group);return group;
 }
 constructor(count=5,private npcLights=false,private quality:string|null=null,private cinematicLod=true){this.root.add(this.skidMarks.root);this.beam.visible=npcLights;this.beam.intensity=0;this.root.add(this.beam,this.beam.target);for(let i=0;i<count;i++)this.slots.push({s:0,lane:i%3,speed:20,desired:20,o:LANES[i%3],target:i%3,cooldown:0,mode:'CRUISE',color:0});}
 private variantKey(id:string,color:number,lod:number){return id+':'+((id==='gto'||id==='aristo'||id==='impreza'||id==='townace')?color:0)+':'+lod;}
 private release(c:Slot){if(!c.model)return;const key=this.variantKey(c.entry!.id,c.color,c.lod!);let list=this.pool.get(key);c.model.removeFromParent();if((list?.length??0)<this.poolPerKey&&this.pooledCount<this.poolCapacity){if(!list){list=[];this.pool.set(key,list);}list.push(c.model);this.pooledCount++;}else{this.droppedModels++;const optics=this.optics.get(c.model);if(optics)for(const o of optics.children)if(o instanceof T.Sprite)o.material.dispose();else if(o instanceof T.InstancedMesh)o.dispose();}c.model=undefined;}
 private spawn(c:Slot){this.release(c);c.entry=chooseTraffic(Math.random());c.color=c.entry?.id==='townace'?chooseTownAceColor(Math.random()):(c.entry?.id==='gto'||c.entry?.id==='aristo'||c.entry?.id==='impreza')?chooseTrafficColor(Math.random()):0;c.speed=19+Math.random()*8;c.desired=c.speed;c.target=c.lane;c.o=LANES[c.lane];c.cooldown=0;c.planIn=Math.random()*.1;c.lod=undefined;c.mode='CRUISE';c.wheelDistance=0;c.lateralVelocity=0;c.acceleration=0;c.contactTime=0;c.impactYaw=0;c.impactRate=0;}
 private attach(c:Slot){if(!c.entry)return;const id=c.entry.id,desired=trafficLod(this.quality,Math.abs(c.s-this.center),c.lod,this.cinematicLod);const level=this.templates.has(id+':'+desired)?desired:0;if(!this.templates.has(id+':'+level))return;if(c.model&&c.lod===level)return;if(this.attachBudget<=0)return;if(c.model)this.release(c);let active=0;for(const slot of this.slots)if(slot.model)active++;if(active>=8)return;const base=this.templates.get(c.entry.id+':'+level)!;c.lod=level;const key=this.variantKey(id,c.color,level);const cached=this.pool.get(key);if(cached?.length){c.model=cached.pop()!;this.pooledCount--;this.poolHits++;if(!cached.length)this.pool.delete(key);this.attachBudget--;this.root.add(c.model);return;}this.poolMisses++;let variant=this.variants.get(key);if(!variant){variant=(id==='gto'||id==='aristo'||id==='impreza'||id==='townace')?cloneSkeleton(base) as T.Group:base;if(id==='gto'||id==='aristo'||id==='impreza'||id==='townace')paintTrafficBody(variant,c.entry.paint,c.entry.colors[c.color],id==='townace'?o=>/^Object_51(?:_\d+)?$/i.test(o.name)||/^Object_28(?:_\d+)?$/i.test(o.geometry.name):undefined);this.variants.set(key,variant);}else{this.variants.delete(key);this.variants.set(key,variant);}this.trimVariants(key);c.model=cloneSkeleton(variant) as T.Group;this.attachBudget--;this.root.add(c.model);}
 get missingTemplates(){return (this.quality==='low'||this.quality==='eco'||this.cinematicLod?[0,1,2]:[0]).flatMap(level=>trafficFleet.filter(entry=>!this.templates.has(entry.id+':'+level)).map(entry=>entry.id+':'+level));}
 async warmTemplates(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera,progress:(done:number,total:number)=>void,warmPipeline?:()=>Promise<void>){
 const entries=[0,1,2].flatMap(level=>trafficFleet.flatMap(entry=>this.templates.has(entry.id+':'+level)?Array.from({length:['gto','aristo','impreza','townace'].includes(entry.id)?entry.colors.length:1},(_,color)=>({entry,color,level})):[]));
 this.poolPerKey=this.slots.length;this.poolCapacity=Math.max(12,entries.length*this.poolPerKey);const initializedTextures=new WeakSet<T.Texture>();let done=0;for(const {entry,color,level} of entries){const id=entry.id,key=this.variantKey(id,color,level),base=this.templates.get(id+':'+level)!;let variant=this.variants.get(key);
 if(!variant){variant=id==='npr'?base:cloneSkeleton(base) as T.Group;if(id!=='npr')paintTrafficBody(variant,entry.paint,entry.colors[color],id==='townace'?o=>/^Object_51(?:_\d+)?$/i.test(o.name)||/^Object_28(?:_\d+)?$/i.test(o.geometry.name):undefined);this.variants.set(key,variant);}
 const copy=cloneSkeleton(variant) as T.Group;const p=point(this.center+18,0);copy.position.set(p.x,p.y,p.z);this.bindOptics(copy,id);const culling=new Map<T.Object3D,boolean>();copy.traverse(o=>{culling.set(o,o.frustumCulled);o.frustumCulled=false;});scene.add(copy);
 try{await renderer.compileAsync(copy,camera,scene);copy.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Sprite)for(const m of Array.isArray(o.material)?o.material:[o.material])for(const value of Object.values(m))if(value instanceof T.Texture&&!initializedTextures.has(value)){renderer.initTexture(value);initializedTextures.add(value);}});if(warmPipeline)await warmPipeline();renderer.render(scene,camera);}
 finally{scene.remove(copy);for(const [o,value] of culling)o.frustumCulled=value;if(this.pooledCount<this.poolCapacity){let list=this.pool.get(key);if(!list){list=[];this.pool.set(key,list);}list.push(copy);this.pooledCount++;while(list.length<this.poolPerKey){const spare=cloneSkeleton(variant) as T.Group;this.bindOptics(spare,id);const spareCulling=new Map<T.Object3D,boolean>();spare.traverse(o=>{spareCulling.set(o,o.frustumCulled);o.frustumCulled=false;});spare.position.copy(copy.position);scene.add(spare);try{renderer.render(scene,camera);}finally{scene.remove(spare);for(const [o,state] of spareCulling)o.frustumCulled=state;}list.push(spare);this.pooledCount++;}}else{const optics=this.optics.get(copy);if(optics)for(const o of optics.children)if(o instanceof T.Sprite)o.material.dispose();else if(o instanceof T.InstancedMesh)o.dispose();}}
 progress(++done,entries.length);await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));}
 this.trimVariants();this.collectRetired();
 }
 loadCivilianModels(load:(file:string)=>Promise<T.Group>){return this.loading??=this.loadTemplates(load);}
 private async loadTemplates(load:(file:string)=>Promise<T.Group>){try{const response=await fetch(import.meta.env.BASE_URL+'models/npc-original-optics-report.json');if(response.ok){const report=await response.json();for(const entry of trafficFleet){const row=report.find((r:{name:string})=>r.name===entry.file.replace(/\.glb$/,''));if(entry.id==='npr'||entry.id==='townace'||!row?.symmetricCandidatePairs?.front||!row?.symmetricCandidatePairs?.rear)continue;const c=row.unverifiedLampCandidates;this.lampAnchors[entry.id]=['front','rear'].map(end=>{const l=c[end+'Left'].center,r=c[end+'Right'].center;return [(Math.abs(l[0])+Math.abs(r[0]))/2,(l[1]+r[1])/2,(l[2]+r[2])/2];});}}}catch(e){console.warn('NPC optics audit unavailable',e);}for(const level of (this.quality==='low'||this.quality==='eco'||this.cinematicLod?[0,1,2]:[0])){const pending=[...trafficFleet];while(pending.length){const score=(id:string)=>{let nearest=Infinity;for(const slot of this.slots)if(slot.entry?.id===id)nearest=Math.min(nearest,Math.abs(slot.s-this.center));return nearest;};pending.sort((a,b)=>score(a.id)-score(b.id));const entry=pending.shift()!;while(typeof document!=='undefined'&&document.hidden)await new Promise<void>(resolve=>setTimeout(resolve,250));const car=entry;try{const economy=this.quality==='low'||this.quality==='eco';const loaded=await load(trafficLodFile(car.file,level,economy));let calibrated=false;loaded.traverse(o=>{if(o.userData.npcCalibrated)calibrated=true;});const model=calibrated?loaded:alignParkedVehicle(loaded,car.length);if(!calibrated)model.rotation.y=['gto','impreza'].includes(car.id)?0:Math.PI;const root=new T.Group();root.add(model);root.updateMatrixWorld(true);if(!this.bounds.has(entry.id)){const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());this.bounds.set(entry.id,{width:size.x,length:car.length});}if(!calibrated){const count=prepareTrafficWheels(root,entry.id);console.info('NPC wheel calibration',entry.id,level,count);if(count<4)console.warn('NPC wheel geometry requires separation',entry.id,level,count);}setEconomyMaterials(root,economy);root.traverse(o=>{if(o instanceof T.Mesh)for(const mat of Array.isArray(o.material)?o.material:[o.material])if(mat instanceof T.MeshStandardMaterial){mat.roughness=Math.max(.32,mat.roughness);}});this.templates.set(entry.id+':'+level,root);await new Promise<void>(resolve=>setTimeout(resolve,80));}catch(e){console.warn('Traffic model unavailable; slot remains empty',entry.id,e);}}}}
 private mass(c:Slot){return masses[c.entry?.id??'']??1500;}
 private contactState(c:Slot):ContactState{const p=trafficPose(c.s,c.lane,c.o,c.o+trafficHeadingOffset(c.speed,c.lateralVelocity??0)),loc=project(p.x,p.z);return {x:p.x,z:p.z,yaw:p.yaw+(c.impactYaw??0),vx:loc.nz*c.speed+loc.nx*(c.lateralVelocity??0),vz:-loc.nx*c.speed+loc.nz*(c.lateralVelocity??0),yawRate:c.impactRate??0};}
 private applyContact(c:Slot,q:ContactState,width:number,impact:number){const next=project(q.x,q.z);c.s=next.s;c.o=Math.max(-HALF_WIDTH+width/2,Math.min(HALF_WIDTH-width/2,next.o));c.speed=Math.max(0,q.vx*next.nz-q.vz*next.nx);c.lateralVelocity=q.vx*next.nx+q.vz*next.nz;c.impactRate=q.yawRate;if(impact>.1){c.contactTime=.8;c.cooldown=1.5;}}
 collide(q:ContactState,length:number,mass=1500,width=1.9){let hit=0;const player=project(q.x,q.z);for(const c of this.slots){if(!c.model||!c.entry||Math.abs(c.s-player.s)>12||Math.abs(c.o-player.o)>5)continue;const b=this.bounds.get(c.entry.id);if(!b)continue;const npc=this.contactState(c),x=npc.x,z=npc.z;const impact=resolveTrafficContact(q,length,width,npc,b.length,b.width,c.speed,npc,mass,this.mass(c));if(impact>0||npc.x!==x||npc.z!==z)this.applyContact(c,npc,b.width,impact);hit=Math.max(hit,impact);}
 for(const model of this.parked.values()){if(!model.parent)continue;const p=model.position;if(Math.abs(q.x-p.x)>12||Math.abs(q.z-p.z)>12)continue;const b=model.userData.parkingBounds as {width:number;length:number};if(!b)continue;hit=Math.max(hit,resolveTrafficContact(q,length,width,{x:p.x,z:p.z,yaw:model.rotation.y},b.length,b.width,0,undefined,mass));}return hit;}
 private collideFleet(){for(let i=0;i<this.slots.length;i++){const a=this.slots[i];if(!a.model||!a.entry)continue;const da=this.bounds.get(a.entry.id)??fallbackBounds;for(let j=i+1;j<this.slots.length;j++){const b=this.slots[j];if(!b.model||!b.entry||Math.abs(a.s-b.s)>12||Math.abs(a.o-b.o)>4)continue;const db=this.bounds.get(b.entry.id)??fallbackBounds,qa=this.contactState(a),qb=this.contactState(b),x=qa.x,z=qa.z;const hit=resolveTrafficContact(qa,da.length,da.width,qb,db.length,db.width,b.speed,qb,this.mass(a),this.mass(b));if(hit>0||qa.x!==x||qa.z!==z){this.applyContact(a,qa,da.width,hit);this.applyContact(b,qb,db.width,hit);}}}}

 private updateLights(){
 for(const c of this.slots)if(c.model&&c.entry&&!this.optics.has(c.model))this.bindOptics(c.model,c.entry.id);
 }
 private bossTemplates:{root:T.Group;id:string;length:number}[]=[];
 async preloadParkingBoss(load:(file:string)=>Promise<T.Group>,renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera){
  if(!parkingEnabled()||this.bossTemplates.length)return;
  const candidates=cars.filter(c=>c.engine==='Custom');
  for(let i=candidates.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  for(const car of candidates){if(this.bossTemplates.length>=5)break;
  try{const model=alignParkedVehicle(await load(car.file),car.length);model.rotation.y=importedYawCorrection(car.id);const root=new T.Group();root.add(model);setEconomyMaterials(root,this.quality==='eco'||this.quality==='low');scene.add(root);
   try{await renderer.compileAsync(root,camera,scene);root.traverse(o=>{if(o instanceof T.Mesh)for(const mat of Array.isArray(o.material)?o.material:[o.material])for(const v of Object.values(mat))if(v instanceof T.Texture)renderer.initTexture(v);});}finally{scene.remove(root);}
   this.bossTemplates.push({root,id:car.id,length:car.length});
  }catch(e){console.warn('PA boss asset unavailable',car.id,e);}
  }
 }
 private parkedDarkMaterials=new Map<T.Material,T.Material>();
 private darkenParked(root:T.Group){
  const dark=(m:T.Material)=>{if(!(m instanceof T.MeshStandardMaterial)&&!(m instanceof T.MeshPhongMaterial)&&!(m instanceof T.MeshLambertMaterial))return m;if(m.emissiveIntensity===0||(!m.emissiveMap&&m.emissive.getHex()===0))return m;let copy=this.parkedDarkMaterials.get(m);if(!copy){const v=m.clone();v.emissive.set(0);v.emissiveIntensity=0;copy=v;this.parkedDarkMaterials.set(m,copy);}return copy;};
  root.traverse(o=>{if(o instanceof T.Light||o instanceof T.Sprite||o.name==='npc-optical-glints'||o.name==='npc-headlight-ground-beam')o.visible=false;if(o instanceof T.Mesh)o.material=Array.isArray(o.material)?o.material.map(dark):dark(o.material);});
 }
 // Prepare the actual spawn fleet and every parked material variant through the gameplay target.
 // Parking clones share template geometry; the dark material cache survives recurring sites.
 async warmParkingModels(s:number,warmPipeline:()=>Promise<void>){
  if(!parkingEnabled())return;
  this.updateParked(s);
  const warm=async(roots:readonly T.Group[])=>{
   const culling=new Map<T.Object3D,boolean>();
   for(const root of roots)root.traverse(o=>{culling.set(o,o.frustumCulled);o.frustumCulled=false;});
   try{await warmPipeline();}finally{for(const [o,state] of culling)o.frustumCulled=state;}
  };
  if(this.parked.size)await warm([...this.parked.values()]);
  const bases=[...trafficFleet.flatMap(entry=>{const base=this.templates.get(entry.id+':0');return base?[base]:[];}),...this.bossTemplates.map(entry=>entry.root)];
  for(const base of bases){
   const model=cloneSkeleton(base) as T.Group;this.darkenParked(model);
   const p=point(s+12,0);model.position.set(p.x,p.y,p.z);this.root.add(model);
   try{await warm([model]);}finally{model.removeFromParent();}
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
  }
 }
 private parked=new Map<number,T.Group>();private parkedSite?:number;private parkedPlan:ReturnType<typeof parkingVehicleSlots>=[];
 private updateParked(s:number){
  const offset=parkingSiteForRange(s-250,s+250);
  if(!parkingEnabled()||offset===undefined){for(const model of this.parked.values())model.removeFromParent();return;}
  if(this.parkedSite!==offset){for(const model of this.parked.values())model.removeFromParent();this.parked.clear();this.parkedSite=offset;this.parkedPlan=parkingVehicleSlots(offset);}
  for(const slot of this.parkedPlan){
   let model=this.parked.get(slot.seed);
   if(!model){const fleet=trafficFleet.filter(e=>slot.kind==='truck'?e.id==='npr':e.id!=='npr'),entry=fleet[slot.seed%fleet.length];
    const boss=slot.kind==='boss'&&this.bossTemplates.length?this.bossTemplates[slot.seed%this.bossTemplates.length]:undefined;
    const base=slot.kind==='boss'?boss?.root:this.templates.get(entry.id+':0');if(!base)continue;
    model=cloneSkeleton(base) as T.Group;this.darkenParked(model);const p=trafficPose(slot.s,0,slot.o);model.position.set(p.x,p.y,p.z);model.rotation.y=p.yaw+slot.angle;model.name='parked-'+slot.kind;const size=new T.Box3().setFromObject(base).getSize(new T.Vector3());model.userData.parkingBounds={width:size.x,length:boss?.length??entry.length};if(slot.kind==='boss')model.userData.parkingEvent={id:'pa-boss-'+slot.seed,kind:'boss',station:slot.s,carId:boss?.id};model.updateMatrixWorld(true);this.parked.set(slot.seed,model);
   }
   if(!model.parent)this.root.add(model);
  }
 }
 update(s:number,dt:number,player?:TrafficObstacle,staticObstacles:readonly TrafficObstacle[]=noObstacles){
  this.updateParked(s);
  if(!Number.isFinite(s))return;this.attachBudget=1;
  const reset=!Number.isFinite(this.center)||Math.abs(s-this.center)>700;this.center=s;
  this.slots.forEach((c,i)=>{
   if(reset){c.s=s-100+(i+.5)*620/this.slots.length;c.lane=i%3;this.spawn(c);}
   if(!reset&&c.s<s-120){c.s+=Math.ceil((s-120-c.s)/650)*650;this.spawn(c);}
   else if(!reset&&c.s>s+530){c.s-=Math.ceil((c.s-s-530)/650)*650;this.spawn(c);}
   if(Math.abs(c.s-s)>240)this.release(c);
  });
  const dimensions=(c:Slot)=>this.bounds.get(c.entry?.id??'')??fallbackBounds;
  const obstacle=(c:Slot):TrafficObstacle=>{const b=c.obstacle??(c.obstacle={s:0,o:0,speed:0,length:0,width:0});const d=dimensions(c);b.s=c.s;b.o=c.o;b.speed=c.speed;b.lateralSpeed=c.lateralVelocity??0;b.target=LANES[c.target];b.length=d.length;b.width=d.width;return b;};
  for(const c of this.slots)if(c.model)obstacle(c);
  this.candidates=0;this.queries=0;
  for(const c of this.slots){
   if(!c.entry)continue;
   const others=this.others;{others.length=0;for(const b of this.slots)if(b!==c&&b.model)others.push(b.obstacle??obstacle(b));if(player)others.push(player);others.push(...staticObstacles);}this.candidates+=others.length;this.queries++;
   const d=dimensions(c);
   if(!c.model&&Math.abs(c.s-s)<=240&&others.some(b=>Math.abs(b.s-c.s)<(b.length+d.length)/2+4&&Math.abs(b.o-c.o)<(b.width+d.width)/2+.4)){c.s+=c.speed*Math.min(.1,Math.max(0,dt));continue;}
   const previousS=c.s,previousO=c.o;c.planIn=(c.planIn??0)-Math.min(.1,Math.max(0,dt));const plan=c.planIn<=0;if(plan)c.planIn+=.1;if(Math.abs(c.s-s)<=100)driveTraffic(c,d.length,d.width,others,dt,plan);else c.s+=c.speed*Math.min(.1,Math.max(0,dt));c.o=Math.max(-HALF_WIDTH+d.width/2,Math.min(HALF_WIDTH-d.width/2,c.o));
   c.wheelDistance=(c.wheelDistance??0)+Math.hypot(c.s-previousS,c.o-previousO);if(Math.abs(c.s-s)<=200)this.attach(c);
   if(c.model)obstacle(c);
   if(c.model){c.impactRate=((c.impactRate??0)-(c.impactYaw??0)*5*dt)*Math.exp(-3*dt);c.impactYaw=Math.max(-.65,Math.min(.65,(c.impactYaw??0)+c.impactRate*dt));if((c.lod??3)<3)animateTrafficWheels(c.model,c.wheelDistance??0,trafficSteer(trafficPose(c.s-2,c.lane,c.o).yaw,trafficPose(c.s+2,c.lane,c.o).yaw,4,d.length*.6,c.speed,c.lateralVelocity??0));}
  }
  this.collideFleet();for(let i=0;i<this.slots.length;i++){const c=this.slots[i];if(!c.model||!c.entry){this.skidMarks.clearSlot(i);continue;}const p=trafficPose(c.s,c.lane,c.o,c.o+trafficHeadingOffset(c.speed,c.lateralVelocity??0));c.model.position.set(p.x,p.y,p.z);c.model.rotation.y=p.yaw+(c.impactYaw??0);c.model.updateMatrixWorld(true);const totalSpeed=Math.hypot(c.speed,c.lateralVelocity??0),slide=Math.abs(c.lateralVelocity??0)+Math.abs(c.impactYaw??0)*totalSpeed*.55;const intensity=(c.contactTime??0)>0&&totalSpeed>2&&slide>1?Math.min(.68,.24+slide*.055):0;if(intensity){const d=this.bounds.get(c.entry.id)??fallbackBounds,wheels:T.Vector3[]=[];for(const z of [-d.length*.32,d.length*.32])for(const x of [-d.width*.34,d.width*.34]){const v=c.model.localToWorld(new T.Vector3(x,0,z)),ground=point(c.s-z,c.o+x).y;v.y=ground+.025;wheels.push(v);}this.skidMarks.add(i,wheels,intensity);}else this.skidMarks.clearSlot(i);}
  this.updateLights();this.trimVariants();this.collectRetired();
 }
 dispose(){for(const model of this.parked.values())model.removeFromParent();this.parked.clear();for(const m of this.parkedDarkMaterials.values())m.dispose();this.parkedDarkMaterials.clear();this.skidMarks.dispose();this.collectRetired();}
}
