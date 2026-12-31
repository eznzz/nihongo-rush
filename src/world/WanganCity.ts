import {worldPerformanceEnabled,detailVisible} from './WorldPerformance';
import {limitModelTextures,textureLimit,roadTextureCap} from '../rendering/TextureLimit';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {validCityShapes,type CityShape} from './CityEnvelope';
import {cityQuality} from './CityQuality';
import {cuttingChunk,cuttingDetailEnabled,cuttingGroundY} from './CuttingProfile';
import {parkingEnabled,parkingBoundary,PARKING} from './ParkingProfile';
import {CHUNK,HALF_WIDTH,point,tunnel} from './ExpresswayProfile';
type Part={geometry:T.BufferGeometry;material:T.Material;matrix:T.Matrix4};
type Building={parts:Part[];width:number;depth:number;height:number};
import {CitySigns,signLayout,signDimensions} from './CitySigns';
function makeCityProxies(templates:CityShape[],baked=false):Building[]{
 const canvas=document.createElement('canvas');canvas.width=roadTextureCap();canvas.height=canvas.width;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('City facade canvas unavailable');
 ctx.scale(canvas.width/512,canvas.height/512);ctx.fillStyle='#101218';ctx.fillRect(0,0,512,512);
 const roughCanvas=document.createElement('canvas');roughCanvas.width=canvas.width;roughCanvas.height=canvas.height;const rough=roughCanvas.getContext('2d');if(!rough)throw Error('City roughness canvas unavailable');rough.scale(roughCanvas.width/512,roughCanvas.height/512);rough.fillStyle='#e6e6e6';rough.fillRect(0,0,512,512);
 const rows=templates.length, tile=480/rows;
 templates.forEach((t,i)=>{
  const y=16+i*tile, floors=Math.max(2,Math.min(16,Math.round(t.height/3.2)));
  for(let face=0;face<4;face++){
   const x=face*128, cols=Math.max(2,Math.min(12,Math.round((face%2?t.width:t.depth)/3)));
   for(let r=0;r<floors;r++)for(let c=0;c<cols;c++){
    const hash=(Math.imul(i+1,73856093)^Math.imul(face+1,19349663)^Math.imul(r*cols+c+1,83492791))>>>0;
    ctx.fillStyle=hash%5===0?'#242830':hash%3===0?'#555c66':'#737c88';
    rough.fillStyle=hash%5===0?'#777777':'#353535';rough.fillRect(x+4+(c+.18)*120/cols,y+2+(r+.18)*(tile-4)/floors,120/cols*.62,(tile-4)/floors*.58);
    ctx.fillRect(x+4+(c+.18)*120/cols,y+2+(r+.18)*(tile-4)/floors,120/cols*.62,(tile-4)/floors*.58);
   }
  }
 });
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const roughnessMap=new T.CanvasTexture(roughCanvas);roughnessMap.anisotropy=4;
 const material=baked?new T.MeshBasicMaterial({map,color:0x555d70}):new T.MeshStandardMaterial({map,roughnessMap,color:0x888888,roughness:1,metalness:0,envMapIntensity:0,emissive:0x000000});if(baked)roughnessMap.dispose();
 return templates.map((t,i)=>{
  const boxes=t.boxes;const pieces=boxes.map(b=>{const g=new T.BoxGeometry(b.width,b.height,b.depth);g.translate(b.x,b.y,b.z);return g;});
  for(const geometry of pieces){
  const uv=geometry.getAttribute('uv');
  for(let v=0;v<uv.count;v++){
   const face=Math.floor(v/4),u=uv.getX(v),w=uv.getY(v);
   const panel=face<2?face:face-2;
   if(face===2||face===3)uv.setXY(v,(2+u*8)/512,(2+w*8)/512);
   else {const py=geometry.getAttribute('position').getY(v);uv.setXY(v,(panel*128+2+u*124)/512,1-(16+i*tile+1+(1-Math.max(0,Math.min(1,py/t.height)))*(tile-2))/512);}
  }
  uv.needsUpdate=true;geometry.clearGroups();}
  const geometry=mergeGeometries(pieces)!;pieces.forEach(g=>g.dispose());
  return {...t,parts:[{geometry,material,matrix:new T.Matrix4()}]};
 });
}

export class WanganCity{
 private signs=new CitySigns();
 private readonly bakedFacades=typeof location!=='undefined'&&new URLSearchParams(location.search).get('hybridBake')==='1'&&new URLSearchParams(location.search).get('hybridCity')==='1';
 private readonly quality:ReturnType<typeof cityQuality>;private readonly perfV8=worldPerformanceEnabled();
 constructor(private compactLights=false,private profile:string|null='full'){this.quality=cityQuality(profile);if(compactLights||this.quality.compactLights){this.beaconGeometry.dispose();this.haloGeometry.dispose();this.beaconGeometry=new T.SphereGeometry(.48,6,4);this.haloGeometry=new T.SphereGeometry(.85,6,4);}} readonly root=new T.Group();private templates:Building[]=[];private chunks=new Map<number,T.Group>();private center=NaN;private beaconGeometry=new T.SphereGeometry(.48,8,6);private beaconMaterial=new T.MeshBasicMaterial({color:0xff3030,toneMapped:false,fog:false});private haloGeometry=new T.SphereGeometry(.85,8,6);private haloMaterial=new T.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.12,toneMapped:false,fog:false,depthWrite:false,blending:T.AdditiveBlending});
 private disposed=false;private buildCursor=0;private resident=new Map<number,T.Group>();private pinnedFirst=Infinity;private pinnedLast=-Infinity;private runtimeBuilds=0;private preparing=false;
 async preload(first:number,last:number,progress:(done:number,total:number)=>void){this.pinnedFirst=first-this.quality.behind;this.pinnedLast=last+this.quality.ahead;this.preparing=true;try{for(let id=first;id<=last;id++){for(let i=0;i<=this.quality.ahead+this.quality.behind;i++)this.update(id*CHUNK+80);progress(id-first+1,last-first+1);await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));}}finally{this.preparing=false;}}
 resetRuntimeCounters(){this.runtimeBuilds=0;}
 get residency(){let expected=0,missing=0,instanceBytes=0;for(let id=this.pinnedFirst;Number.isFinite(id)&&id<=this.pinnedLast;id++){if(tunnel(id*CHUNK+1))continue;expected++;if(!this.chunks.has(id)&&!this.resident.has(id))missing++;}for(const g of [...this.chunks.values(),...this.resident.values()])g.traverse(o=>{if(o instanceof T.InstancedMesh)instanceBytes+=o.instanceMatrix.array.byteLength+(o.instanceColor?.array.byteLength??0);});return {expected,missing,instanceBytes};}
 private releaseChunk(g:T.Group){this.root.remove(g);g.traverse(o=>{if(o instanceof T.InstancedMesh){if(o.userData.citySignBatch)o.geometry.dispose();o.dispose();}});}
 private clearTemplates(){for(const g of this.chunks.values())this.releaseChunk(g);this.chunks.clear();for(const g of this.resident.values())this.releaseChunk(g);this.resident.clear();this.center=NaN;const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();for(const t of this.templates)for(const p of t.parts){geometries.add(p.geometry);materials.add(p.material);}for(const m of materials)for(const v of Object.values(m))if(v instanceof T.Texture)textures.add(v);for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();this.templates=[];}
 prepareShapes(shapes:unknown){if(this.disposed||!validCityShapes(shapes))return false;const next=makeCityProxies(shapes,this.bakedFacades);this.clearTemplates();this.templates=next;return true;}
 dispose(){if(this.disposed)return;this.disposed=true;this.clearTemplates();this.signs.dispose();this.beaconGeometry.dispose();this.beaconMaterial.dispose();this.haloGeometry.dispose();this.haloMaterial.dispose();this.root.removeFromParent();}
 get stats(){let batches=0,instances=0,triangles=0;for(const g of this.chunks.values())for(const o of g.children)if(o instanceof T.InstancedMesh&&o.visible){batches++;instances+=o.count;triangles+=o.count*(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;}return {assetSource:'manifest',bakedFacades:this.bakedFacades,compactLights:this.compactLights||this.quality.compactLights,quality:this.quality,mode:'proxy',templates:this.templates.length,parts:this.templates.reduce((n,t)=>n+t.parts.length,0),chunks:this.chunks.size,resident:this.resident.size,runtimeBuilds:this.runtimeBuilds,batches,instances,triangles};}
 private updateFarHalos(s:number){if(!this.perfV8)return;for(const [id,g] of this.chunks){const halo=g.userData.cityHalo as T.InstancedMesh|undefined;if(halo)halo.visible=detailVisible(s,id*CHUNK,(id+1)*CHUNK,350,halo.visible);}}
 update(s:number){if(!this.templates.length)return;const c=Math.floor(s/CHUNK);if(c!==this.center){this.center=c;this.buildCursor=0;}
  for(const [id,g] of this.chunks)if(id<c-this.quality.behind||id>c+this.quality.ahead){if(id>=this.pinnedFirst&&id<=this.pinnedLast){this.root.remove(g);this.resident.set(id,g);}else this.releaseChunk(g);this.chunks.delete(id);}
  for(let id=c-this.quality.behind;id<=c+this.quality.ahead;id++){const cached=this.resident.get(id);if(cached){this.resident.delete(id);this.chunks.set(id,cached);this.root.add(cached);}}
  const buildStart=c-this.quality.behind;const buildEnd=Math.min(c+this.quality.ahead,buildStart+this.buildCursor);for(let id=buildStart;id<=buildEnd;id++){if(this.chunks.has(id)||tunnel(id*CHUNK+1))continue;const cached=this.resident.get(id);if(cached){this.resident.delete(id);this.chunks.set(id,cached);this.root.add(cached);continue;}if(!this.preparing)this.runtimeBuilds++;const cutting=cuttingChunk(id,cuttingDetailEnabled());const g=new T.Group();const batches=new Map<Part,T.Matrix4[]>();const d=new T.Object3D();const lights:T.Matrix4[]=[];const neon:{matrix:T.Matrix4;tile:number}[]=[];
   for(const side of [-1,1])for(let row=0;row<2;row++)for(let i=0;i<3;i++){const hash=(Math.imul(id+101,73856093)^Math.imul(i+row*3+1,19349663)^Math.imul(side,83492791))>>>0;const t=this.templates[hash%this.templates.length];const scale=Math.min(.65,42/Math.max(t.width,t.depth))*(.8+(hash%17)/40);const at=id*CHUNK+26+i*53+(row?12:0);const radius=Math.hypot(t.width,t.depth)*scale*.5;if(parkingEnabled()&&at+radius>=PARKING.start&&at-radius<=PARKING.end)continue;const minOffset=HALF_WIDTH+1.38+5+radius;const p=point(at,side*Math.max(minOffset,cutting?34+row*60:45+row*65)),baseY=cutting?cuttingGroundY(at,side)-.8:p.y-5;d.position.set(p.x,baseY,p.z);d.rotation.set(0,(hash%4)*Math.PI/2,0);d.scale.setScalar(scale);d.updateMatrix();const buildingHeight=t.height*scale;const roll=(Math.imul(hash^(hash>>>16),0x45d9f3b)>>>0)/4294967296;if(buildingHeight<=24&&roll<.30){const layout=signLayout(hash,true);const {width,height:signHeight}=signDimensions(layout,1.35*Math.min(12,Math.min(t.width,t.depth)*scale*.85),true);if(width>=2){const road=point(at);const localRoad=new T.Vector3(road.x,baseY,road.z).applyMatrix4(d.matrix.clone().invert());const alongX=Math.abs(localRoad.x)>Math.abs(localRoad.z);const roof=new T.Vector3(alongX?Math.sign(localRoad.x)*t.width*.44:0,t.height,alongX?0:Math.sign(localRoad.z)*t.depth*.44).applyMatrix4(d.matrix);const sign=new T.Object3D();sign.position.set(roof.x,roof.y+signHeight*.5+.35,roof.z);sign.rotation.y=d.rotation.y+(alongX?Math.sign(localRoad.x)*Math.PI/2:localRoad.z<0?Math.PI:0);sign.scale.set(width,signHeight,1);sign.updateMatrix();neon.push({matrix:sign.matrix.clone(),tile:layout.tile});}}for(const x of [-.30,.30]){const pos=new T.Vector3(t.width*x,t.height+1.5/scale,0).applyMatrix4(d.matrix);lights.push(new T.Matrix4().makeTranslation(pos.x,pos.y,pos.z));}for(const part of t.parts){const list=batches.get(part)??[];list.push(d.matrix.clone().multiply(part.matrix));batches.set(part,list);}}
   for(const [part,matrices] of batches){const mesh=new T.InstancedMesh(part.geometry,part.material,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();g.add(mesh);}for(const [geometry,material] of [[this.beaconGeometry,this.beaconMaterial],[this.haloGeometry,this.haloMaterial]] as const){if(material===this.haloMaterial&&!this.quality.halos)continue;const mesh=new T.InstancedMesh(geometry,material,lights.length);lights.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();g.add(mesh);if(material===this.haloMaterial)g.userData.cityHalo=mesh;}const signMesh=this.signs.batch(neon);if(signMesh)g.add(signMesh);limitModelTextures(g,textureLimit(this.profile,'environment'));if(this.perfV8)g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});this.chunks.set(id,g);this.root.add(g);this.buildCursor=id-buildStart+1;
  }
  if(this.buildCursor<this.quality.ahead+this.quality.behind)this.buildCursor++;this.updateFarHalos(s);
 }
}
