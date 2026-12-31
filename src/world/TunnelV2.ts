import {diffuseStaticMaterial} from './StaticSurfaceMaterial';
import {bakedFixtureGain} from './StaticLightBake';
import {roadTextureCap} from '../rendering/TextureLimit';
import * as T from 'three';
import {atlasPlane,atlasBoxFace,atlasGeometry,loadWanganAtlas,atlasRegions,atlasInset,type AtlasRegion} from './WanganAtlas';
import {fixtureHalo} from './FixtureDiffuser';
import {createWanganPbrMaps} from './WanganTextureLibrary';
import {HALF_WIDTH,point,tunnel,STREET_LIGHT_COLOR,TUNNEL_LIGHT_COLOR,TUNNEL_FIXTURE_SPACING,TUNNEL_FIXTURE_OFFSET,TUNNEL_FIXTURE_HEIGHT,TUNNEL_DIFFUSER_THICKNESS} from './ExpresswayProfile';
type Section=[number,number];
const tunnelPerfMode=typeof location!=='undefined'&&(()=>{const q=new URLSearchParams(location.search);return q.get('perfMode')==='1';})();
export const TUNNEL_DETAIL_BUDGET={cableSegments:8,cableSupportSpacing:8,fanSegments:12,fanRingSegments:12,fanRingTubeSegments:4,fanFaceSegments:16} as const;
export type TunnelSpriteKind='phone'|'fire'|'exit'|'distance';
export function tunnelSpriteStations(a:number,b:number){const out:{s:number;side:-1|1;kind:TunnelSpriteKind}[]=[];for(let k=Math.ceil((a-40)/160);k*160+40<b;k++){out.push({s:k*160+40,side:k%2===0?-1:1,kind:'phone'});}return out;}
function tunnelSpriteMaterial(kind:TunnelSpriteKind){const c=document.createElement('canvas');c.width=roadTextureCap();c.height=c.width/2;const x=c.getContext('2d')!;x.scale(c.width/512,c.height/256);const palette={phone:'#075b91',fire:'#a52320',exit:'#087347',distance:'#39444d'};x.fillStyle='#182027';x.fillRect(0,0,512,256);x.fillStyle=palette[kind];x.fillRect(8,8,496,240);x.strokeStyle='#e7edf0';x.lineWidth=8;x.strokeRect(16,16,480,224);x.fillStyle='#fff';x.textAlign='center';x.font='bold 72px sans-serif';const labels={phone:['非常電話','EMERGENCY PHONE'],fire:['消火器','FIRE EXTINGUISHER'],exit:['非常口  →','EMERGENCY EXIT'],distance:['湾岸線','WANGAN LINE']};x.fillText(labels[kind][0],256,112);x.font='bold 34px sans-serif';x.fillText(labels[kind][1],256,178);if(kind==='phone'){x.lineWidth=13;x.beginPath();x.arc(256,210,22,Math.PI,0);x.stroke();}if(kind==='fire'){x.fillStyle='#fff';x.fillRect(238,194,36,35);x.fillRect(250,180,12,16);}if(kind==='exit'){x.fillStyle='#fff';x.beginPath();x.moveTo(420,205);x.lineTo(460,230);x.lineTo(420,250);x.fill();}const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide});}
// Vertical lower walls, quarter-ellipse shoulders, flat central crown.
export function usesProceduralTunnelConcrete(atlasOption:string|null){return atlasOption==='procedural';}
export function tunnelSection(extra=0):Section[]{
 const w=HALF_WIDTH+.7+extra, shoulder=3.35, crown=7.15+extra, radius=2.15+extra;
 const left:Section[]=[[-w,.48],[-w,2.4],[-w,shoulder]];
 for(let i=1;i<=8;i++){const t=i*Math.PI/16;left.push([-w+radius*(1-Math.cos(t)),shoulder+(crown-shoulder)*Math.sin(t)]);}
 return [...left,...left.slice().reverse().map(([x,y]):Section=>[-x,y])];
}
// Shared, deterministic tileable materials. No network assets or per-chunk textures.
export function tunnelSurfaceGeometry(a:number,b:number,section:Section[],uvAlongWall=false,shoulder=false){const p:number[]=[],uv:number[]=[],idx:number[]=[],normals:number[]=[];const rows=Math.ceil((b-a)/2),n=section.length;let distance=0;const u=section.map(([x,y],i)=>{if(i)distance+=Math.hypot(x-section[i-1][0],y-section[i-1][1]);return distance/2;});
 for(let i=0;i<=rows;i++){const s=a+(b-a)*i/rows;section.forEach(([o,y],j)=>{const v=point(s,o);p.push(v.x,v.y+y,v.z);uv.push(uvAlongWall?s/2:u[j],uvAlongWall?(shoulder?u[j]:section[j][1]/2):s/4);if(i&&j){const k=i*n+j;idx.push(k-n-1,k-n,k-1,k-1,k-n,k);}});}
 for(let i=0;i<=rows;i++){const at=a+(b-a)*i/rows;for(let j=0;j<n;j++){const [o,y]=section[j],before=point(at-.1,o),after=point(at+.1,o),tx=after.x-before.x,ty=after.y-before.y,tz=after.z-before.z;const lo=section[Math.max(0,j-1)],hi=section[Math.min(n-1,j+1)],cx=hi[0]-lo[0],cy=hi[1]-lo[1];const len=Math.hypot(tx,ty,tz)||1,cl=Math.hypot(cx,cy)||1;const ax=tx/len,ay=ty/len,az=tz/len,bx=cx/cl,by=cy/cl;let nx=-(ay*0-az*by),ny=-(az*bx-ax*0),nz=-(ax*by-ay*bx);const nl=Math.hypot(nx,ny,nz)||1;normals.push(nx/nl,ny/nl,nz/nl);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;}

export class TunnelV2{
 private panelMaps=createWanganPbrMaps('paintedConcrete');private concreteMaps=createWanganPbrMaps('concrete');private metalMaps=createWanganPbrMaps('galvanizedSteel');
 private panel=new T.MeshStandardMaterial({map:this.panelMaps.map,normalMap:this.panelMaps.normalMap,roughnessMap:this.panelMaps.roughnessMap,normalScale:new T.Vector2(.22,.22),roughness:.82,metalness:0,side:T.DoubleSide,emissive:0x000000,emissiveIntensity:0});
 private concrete=new T.MeshStandardMaterial({map:this.concreteMaps.map,normalMap:this.concreteMaps.normalMap,roughnessMap:this.concreteMaps.roughnessMap,normalScale:new T.Vector2(.16,.16),roughness:.96,side:T.DoubleSide,emissive:0x000000,emissiveIntensity:0});
 private outerMaps=createWanganPbrMaps('concrete');private outer=new T.MeshStandardMaterial({map:this.outerMaps.map,normalMap:this.outerMaps.normalMap,roughnessMap:this.outerMaps.roughnessMap,color:0x777d80,roughness:.95,side:T.DoubleSide});
 private metal=new T.MeshStandardMaterial({map:this.metalMaps.map,normalMap:this.metalMaps.normalMap,roughnessMap:this.metalMaps.roughnessMap,metalnessMap:this.metalMaps.metalnessMap,color:0xb4bdc0,metalness:.35,roughness:.65,side:T.DoubleSide});
 private darkMaps=createWanganPbrMaps('servicePlastic');private dark=new T.MeshStandardMaterial({map:this.darkMaps.map,normalMap:this.darkMaps.normalMap,roughnessMap:this.darkMaps.roughnessMap,color:0x252d31,roughness:.9,side:T.DoubleSide});
 private redMaps=createWanganPbrMaps('paintedMetal');private red=new T.MeshStandardMaterial({map:this.redMaps.map,normalMap:this.redMaps.normalMap,roughnessMap:this.redMaps.roughnessMap,metalnessMap:this.redMaps.metalnessMap,color:0x8e2524,roughness:.65,emissive:0x4a0808,emissiveIntensity:.3});
 // Fixture front face is textured from the shared tunnel atlas `fixture` region; remaining housing faces are neutral metal fallback only.
 private housing=new T.MeshStandardMaterial({color:0xb4bdc0,roughness:.72,metalness:.25});
 private halo=fixtureHalo(TUNNEL_LIGHT_COLOR);private haloGeometry=new T.PlaneGeometry(1,1);
 // The diffuser is an emitting surface, not a second painted texture: keep it neutral and let the existing light source define its glow.
 private led=new T.MeshBasicMaterial({color:TUNNEL_LIGHT_COLOR,fog:false,toneMapped:false});
 private ledAtlas=new T.MeshBasicMaterial({color:TUNNEL_LIGHT_COLOR,fog:false,toneMapped:false});
 private shoulder=new T.MeshStandardMaterial({color:0xb8b8b8,roughness:.95,side:T.DoubleSide,emissive:0x303030,emissiveIntensity:.35});
 private green=new T.MeshBasicMaterial({color:0x69c6a2});private spriteGeometry=new T.PlaneGeometry(1,1);private spriteMaterials=(['phone','fire','exit','distance'] as TunnelSpriteKind[]).map(tunnelSpriteMaterial);
 private atlasSettled:Promise<void>;public preload(){return this.atlasSettled;}
 private atlasReadyCallbacks:((map:T.Texture)=>void)[]=[];
 public onAtlasReady(callback:(map:T.Texture)=>void){if(this.atlasMap)callback(this.atlasMap);else if(!this.atlasFailed&&!this.atlasDisposed)this.atlasReadyCallbacks.push(callback);}
 private atlasMap:T.Texture|null=null;private atlasDisposed=false;private atlasFailed=false;
 private atlasGeometries=(['phone','fire','exit','distance'] as TunnelSpriteKind[]).map(atlasPlane);
 private atlasMaterial=new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide});
 private equipmentMaterial=new T.MeshStandardMaterial({roughness:.72,metalness:.1,side:T.DoubleSide});
 private atlasSurfaceMaterials=new Map<string,T.MeshStandardMaterial|T.MeshLambertMaterial>();
 private readonly proceduralConcrete=usesProceduralTunnelConcrete(new URLSearchParams(location.search).get('tunnelConcrete'));
 private atlasSurfaces:{mesh:T.Mesh;fallback:T.MeshStandardMaterial;region:AtlasRegion}[]=[];
 private applyAtlasSurface(mesh:T.Mesh,fallback:T.MeshStandardMaterial,region:AtlasRegion){const key=fallback.uuid+':'+region;let mat=this.atlasSurfaceMaterials.get(key);if(!mat){mat=this.hybridMaterials?diffuseStaticMaterial(fallback):fallback.clone();mat.map=this.atlasMap;if(mat instanceof T.MeshStandardMaterial){mat.normalMap=null;mat.roughnessMap=null;mat.metalnessMap=null;}mat.needsUpdate=true;mat.onBeforeCompile=shader=>{const [x0,y0,x1,y1]=atlasRegions[region];const g=atlasInset(),offset=[(x0+g)/1536,1-(y1-g)/1024],scale=[(x1-x0-2*g)/1536,(y1-y0-2*g)/1024];shader.uniforms.tunnelAtlasOffset={value:new T.Vector2(offset[0],offset[1])};shader.uniforms.tunnelAtlasScale={value:new T.Vector2(scale[0],scale[1])};shader.fragmentShader='uniform vec2 tunnelAtlasOffset; uniform vec2 tunnelAtlasScale;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP\nvec4 sampledDiffuseColor=texture2D(map,tunnelAtlasOffset+fract(vMapUv)*tunnelAtlasScale);\ndiffuseColor *= sampledDiffuseColor;\n#endif`);};mat.customProgramCacheKey=()=> 'wangan-atlas-uniform-v1';this.atlasSurfaceMaterials.set(key,mat);}mesh.material=mat;delete mesh.userData.pendingAtlasSurface;}
 private registerAtlasSurface(mesh:T.Mesh,fallback:T.MeshStandardMaterial,region:AtlasRegion){if(this.proceduralConcrete&&(region==='concrete'||region==='ceiling'))return mesh;if(this.atlasMap)this.applyAtlasSurface(mesh,fallback,region);else if(!this.atlasFailed){mesh.userData.pendingAtlasSurface=true;this.atlasSurfaces.push({mesh,fallback,region});}return mesh;}
 private phoneMaterial=new T.MeshStandardMaterial({color:0xbda344,roughness:.8});
 private equipmentGeometries=new Map<string,T.BufferGeometry>();
 private equipmentMeshes:{mesh:T.InstancedMesh<T.BufferGeometry,T.Material|T.Material[]>;fallback:T.Material;region:AtlasRegion;face:number}[]=[];
 private equipmentBindings=new Map<T.BufferGeometry,{fallback:T.Material;region:AtlasRegion;face:number}>();
 private equipmentGeometry(region:AtlasRegion,face:number,fallback:T.Material){
 const key=region+':'+face+':'+fallback.uuid;let g=this.equipmentGeometries.get(key);
 if(!g){g=atlasBoxFace(region,face);this.equipmentGeometries.set(key,g);this.equipmentBindings.set(g,{fallback,region,face});}return g;
 }
 private applyEquipment(mesh:T.InstancedMesh<T.BufferGeometry,T.Material|T.Material[]>,fallback:T.Material){mesh.material=[fallback,fallback===this.led?this.ledAtlas:this.equipmentMaterial];}
 private atlasMeshes:{mesh:T.InstancedMesh;index:number}[]=[];
 constructor(){this.halo.side=T.DoubleSide;this.halo.opacity=.85;this.halo.toneMapped=false;this.atlasSettled=new Promise<void>(resolve=>loadWanganAtlas(map=>{if(this.atlasDisposed){map.dispose();resolve();return;}this.atlasMap=map;for(const callback of this.atlasReadyCallbacks)callback(map);this.atlasReadyCallbacks=[];this.ledAtlas.map=map;this.ledAtlas.needsUpdate=true;this.atlasMaterial.map=map;this.atlasMaterial.needsUpdate=true;this.equipmentMaterial.map=map;this.equipmentMaterial.needsUpdate=true;for(const mesh of this.fanFaceMeshes){mesh.geometry=this.atlasFanFace;mesh.material=this.equipmentMaterial;}for(const {mesh,fallback,region} of this.atlasSurfaces)this.applyAtlasSurface(mesh,fallback,region);for(const {mesh,fallback} of this.equipmentMeshes)this.applyEquipment(mesh,fallback);for(const {mesh,index} of this.atlasMeshes){mesh.geometry=this.atlasGeometries[index];mesh.material=this.atlasMaterial;}this.clearAtlasPending();resolve();},()=>{this.atlasFailed=true;this.atlasReadyCallbacks=[];this.clearAtlasPending();resolve();}));}
 private clearAtlasPending(){for(const {mesh} of this.atlasSurfaces)delete mesh.userData.pendingAtlasSurface;this.atlasSurfaces=[];this.atlasMeshes=[];this.equipmentMeshes=[];this.fanFaceMeshes=[];}
 private box=new T.BoxGeometry(1,1,1);
 private fan=new T.CylinderGeometry(.56,.56,2.6,TUNNEL_DETAIL_BUDGET.fanSegments,1,true);
 private ring=new T.TorusGeometry(.53,.055,TUNNEL_DETAIL_BUDGET.fanRingTubeSegments,TUNNEL_DETAIL_BUDGET.fanRingSegments);
 private fanFace=new T.CircleGeometry(.49,TUNNEL_DETAIL_BUDGET.fanFaceSegments);
 private serviceCover=new T.MeshStandardMaterial({color:0x62686a,roughness:.85,metalness:.2});
 private cableAtlasFallback=new T.MeshStandardMaterial({color:0xb4bdc0,roughness:.75,metalness:.2,side:T.DoubleSide});
 private fixtureTrim=new T.MeshStandardMaterial({color:0x9ca5aa,roughness:.65,metalness:.35});
 private atlasFanFace=atlasGeometry(new T.CircleGeometry(.49,TUNNEL_DETAIL_BUDGET.fanFaceSegments),'fan');
 private fanFaceMeshes:T.InstancedMesh<T.BufferGeometry,T.Material>[]=[];
 private signGeometry=new T.PlaneGeometry(.72,.36).rotateY(Math.PI/2);private signMap=this.makeSign();
 private sign=new T.MeshBasicMaterial({map:this.signMap,side:T.DoubleSide});
 private makeSign(){const c=document.createElement('canvas');c.width=roadTextureCap();c.height=c.width/2;const x=c.getContext('2d')!;x.scale(c.width/512,c.height/256);x.fillStyle='#176849';x.fillRect(0,0,512,256);x.fillStyle='#eef5ee';x.font='bold 84px sans-serif';x.textAlign='center';x.fillText('非常口',256,102);x.font='bold 48px sans-serif';x.fillText('EXIT',256,176);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
 private readonly hybridMaterials=typeof location!=='undefined'&&new URLSearchParams(location.search).get('hybridBake')==='1'&&new URLSearchParams(location.search).get('hybridMaterials')==='1';
 private readonly hybridBake=typeof location!=='undefined'&&new URLSearchParams(location.search).get('hybridBake')==='1';
 private surface(a:number,b:number,section:Section[],mat:T.Material,uvAlongWall=false){const geometry=tunnelSurfaceGeometry(a,b,section,uvAlongWall,mat===this.shoulder);if(this.hybridBake&&(mat===this.panel||mat===this.concrete||mat===this.shoulder)){const rows=Math.ceil((b-a)/2),colors=new Float32Array((rows+1)*section.length*3);for(let i=0;i<=rows;i++){const gain=bakedFixtureGain(a+(b-a)*i/rows,TUNNEL_FIXTURE_SPACING,TUNNEL_FIXTURE_SPACING*.28);for(let j=0;j<section.length;j++){const k=(i*section.length+j)*3;colors[k]=1+.06*gain;colors[k+1]=1+.08*gain;colors[k+2]=1+.12*gain;}}geometry.setAttribute('color',new T.BufferAttribute(colors,3));mat.vertexColors=true;mat.needsUpdate=true;}return new T.Mesh(geometry,mat);}
 private portal(s:number,extra=.8){const inner=tunnelSection(),outer=tunnelSection(extra),p:number[]=[],uv:number[]=[],idx:number[]=[];inner.forEach(([x,y],i)=>{for(const [o,h] of [[x,y],outer[i]]){const v=point(s,o);p.push(v.x,v.y+h,v.z);uv.push(o/2,h/2);}if(i){const k=i*2;idx.push(k-2,k-1,k,k,k-1,k+1);}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return new T.Mesh(g,this.outer);}
 // Approach walls stay outside the existing barrier and road envelope.
 *approach(g:T.Group,a:number,b:number):Generator<T.Group,void,unknown>{
  const w=HALF_WIDTH+2.05;
  for(const boundary of [a,b]){
   const direction=boundary===a?1:-1;
   if(!tunnel(boundary-direction))continue;
   const length=24,rows=12;
   for(const side of [-1,1]){
    const p:number[]=[],uv:number[]=[],idx:number[]=[];
    for(let i=0;i<=rows;i++){
     const t=i/rows,s=boundary+direction*t*length,h=1.1+3.1*(1-t)*(1-t);
     for(const [o,y] of [[side*w,0],[side*w,h],[side*(w+.45),h],[side*(w+.45),0]]){
      const v=point(s,o);p.push(v.x,v.y+y,v.z);uv.push(y/2,s/4);
     }
     if(i)for(let j=0;j<3;j++){const k=i*4+j;idx.push(k-4,k-3,k,k,k-3,k+1);}
    }
    for(const i of [0,rows]){const k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    g.add(new T.Mesh(geo,this.outer));yield g;
   }
  }
 }
 *add(g:T.Group,a:number,b:number):Generator<T.Group,void,unknown>{
 const profile=tunnelSection(),w=HALF_WIDTH+.7;
 const doorS=((Math.floor(a/160)%3)+3)%3===1&&a+81<b?a+80:null;
 const leftWall=(section:Section[],mat:T.MeshStandardMaterial,region:AtlasRegion)=>{if(doorS===null){g.add(this.registerAtlasSurface(this.surface(a,b,section,mat,true),mat,region));return;}const lo=doorS-.84,hi=doorS+.84;for(const [start,end] of [[a,lo],[hi,b]])g.add(this.registerAtlasSurface(this.surface(start,end,section,mat,true),mat,region));const top=section[section.length-1][1],bottom=Math.max(section[0][1],2.70);if(top>bottom)g.add(this.registerAtlasSurface(this.surface(lo,hi,[[-w,bottom],[-w,top]],mat,true),mat,region));};
 leftWall(profile.slice(0,2),this.panel,'tile');g.add(this.registerAtlasSurface(this.surface(a,b,profile.slice(-2),this.panel,true),this.panel,'tile'));yield g;
 leftWall(profile.slice(1,3),this.concrete,'concrete');g.add(this.registerAtlasSurface(this.surface(a,b,profile.slice(2,-2),this.concrete),this.concrete,'concrete'),this.registerAtlasSurface(this.surface(a,b,profile.slice(-3,-1),this.concrete,true),this.concrete,'concrete'));yield g;
 g.add(this.surface(a,b,tunnelSection(.8),this.outer));for(const side of [-1,1]){const edge=side*(HALF_WIDTH+.12);g.add(this.registerAtlasSurface(this.surface(a,b,[[edge,0],[edge,.48],[side*w,.48]],this.shoulder,true),this.shoulder,'concrete'));}yield g;
 for(const s of [a,b])if(!tunnel(s===a?s-1:s+1)){const direction=s===a?-1:1;g.add(this.portal(s,1.15),this.portal(s+direction*.75,1.15),this.surface(Math.min(s,s+direction*.75),Math.max(s,s+direction*.75),tunnelSection(),this.concrete),this.surface(Math.min(s,s+direction*.75),Math.max(s,s+direction*.75),tunnelSection(1.15),this.outer));yield g;}
 const batches=new Map<T.Material,Map<T.BufferGeometry,T.Matrix4[]>>(),d=new T.Object3D();
 const add=(mat:T.Material,s:number,o:number,y:number,x:number,h:number,z:number,geo:T.BufferGeometry=this.box,rx=0)=>{const p=point(s,o),q=point(s+1,o);d.position.set(p.x,p.y+y,p.z);d.rotation.set(0,Math.atan2(p.x-q.x,p.z-q.z),0);d.rotateX(rx);d.scale.set(x,h,z);d.updateMatrix();let byGeo=batches.get(mat);if(!byGeo)batches.set(mat,byGeo=new Map());let list=byGeo.get(geo);if(!list)byGeo.set(geo,list=[]);list.push(d.matrix.clone());};
 for(const side of [-1,1]){
  for(const [o,y,radius] of [[w-.10,3.05,.065],[w-.09,2.75,.05]]){
   const section:Section[]=Array.from({length:TUNNEL_DETAIL_BUDGET.cableSegments+1},(_,i)=>{const angle=i*2*Math.PI/TUNNEL_DETAIL_BUDGET.cableSegments;return [side*o+radius*Math.cos(angle),y+radius*Math.sin(angle)];});
   g.add(this.registerAtlasSurface(this.surface(a,b,section,this.cableAtlasFallback),this.cableAtlasFallback,'metalPlain'));
  }
  for(let s=a+(tunnelPerfMode?16:TUNNEL_DETAIL_BUDGET.cableSupportSpacing)/2;s<b;s+=(tunnelPerfMode?16:TUNNEL_DETAIL_BUDGET.cableSupportSpacing)){add(this.metal,s,side*(w-.055),2.95,.10,.46,.10);add(this.metal,s,side*(w-.15),2.94,.28,.06,.12);add(this.metal,s,side*(w-.15),2.68,.28,.06,.12);}
 }
 for(let s=a+(tunnelPerfMode?16:TUNNEL_FIXTURE_SPACING)/2;s<b;s+=(tunnelPerfMode?16:TUNNEL_FIXTURE_SPACING))for(const side of [-1,1]){const diffuserY=TUNNEL_FIXTURE_HEIGHT-.05;add(this.housing,s,side*TUNNEL_FIXTURE_OFFSET,7.06,.60,.18,3.4,this.equipmentGeometry('fixture',3,this.housing));add(this.fixtureTrim,s-1.62,side*TUNNEL_FIXTURE_OFFSET,7.06,.64,.20,.12);add(this.fixtureTrim,s+1.62,side*TUNNEL_FIXTURE_OFFSET,7.06,.64,.20,.12);for(const edge of [-1,1])add(this.fixtureTrim,s,side*TUNNEL_FIXTURE_OFFSET+edge*.285,6.99,.045,.07,3.2);add(this.led,s,side*TUNNEL_FIXTURE_OFFSET,diffuserY,.48,TUNNEL_DIFFUSER_THICKNESS,3.2,this.equipmentGeometry('fixture',3,this.led));add(this.halo,s,side*TUNNEL_FIXTURE_OFFSET,diffuserY-TUNNEL_DIFFUSER_THICKNESS/2-.025,1.65,4.8,1,this.haloGeometry,Math.PI/2);add(this.halo,s,side*TUNNEL_FIXTURE_OFFSET,diffuserY-.12,1.45,.85,1,this.haloGeometry);}
 for(let s=a+(tunnelPerfMode?160:80);s<b;s+=(tunnelPerfMode?320:160))for(const o of [-.9,.9]){add(this.metal,s,o,6.32,1,1,1,this.fan,Math.PI/2);for(const end of [-1.3,1.3]){add(this.metal,s+end,o,6.32,1,1,1,this.ring);add(this.dark,s+end*.99,o,6.32,1,1,1,this.fanFace);for(const dx of [-.25,0,.25])add(this.metal,s+end*1.01,o+dx,6.32,.035,2*Math.sqrt(.49*.49-dx*dx),.04);}add(this.metal,s,o,6.88,.14,.5,.18);add(this.metal,s-1,o,7.02,.36,.16,.28);add(this.metal,s+1,o,7.02,.36,.16,.28);}
 for(let s=a+20;s<b;s+=160)for(const side of [Math.floor(a/160)%2===0?-1:1]){add(this.dark,s,side*(w-.07),1.35,.13,1.20,1.10);add(this.red,s,side*(w-.16),1.35,.12,1.10,1.00,this.equipmentGeometry('fireCabinet',side===1?1:0,this.red));add(this.metal,s,side*(w-.24),1.4,.04,.12,.22);for(const end of [-.52,.52])add(this.metal,s+end,side*(w-.15),1.35,.14,1.18,.045);}
 if(((Math.floor(a/160)%3)+3)%3===1){const s=a+80;if(s+1<b){add(this.dark,s,-w-.20,1.60,.07,2.32,1.82);add(this.metal,s,-w-.12,1.60,.08,2.20,1.68,this.equipmentGeometry('exitDoor',0,this.metal));for(const end of [-.88,.88])add(this.metal,s+end,-w-.025,1.60,.35,2.32,.08);add(this.metal,s,-w-.025,2.78,.35,.08,1.84);add(this.sign,s,-w+.015,2.98,1,1,1,this.signGeometry);}}
 for(let s=a+110;s<b;s+=160)for(const side of [Math.floor(a/160)%2===0?1:-1]){add(this.dark,s,side*(w-.09),1.72,.18,.86,.56);add(this.metal,s,side*(w-.20),1.72,.16,.80,.50,this.equipmentGeometry('electrical',side===1?1:0,this.metal));}
 for(const item of tunnelSpriteStations(a,b))if(item.kind==='phone'){add(this.dark,item.s,item.side*(w-.055),1.48,.10,.74,.34);add(this.phoneMaterial,item.s,item.side*(w-.13),1.48,.16,.68,.295,this.equipmentGeometry('phoneCabinet',item.side===1?1:0,this.phoneMaterial));}
 const spriteBatches=new Map<T.Material,T.Matrix4[]>();
 for(const item of tunnelSpriteStations(a,b)){const p=point(item.s,item.side*(w-.025));d.position.set(p.x,p.y+1.99,p.z);const q=point(item.s+1,item.side*(w-.025));d.rotation.set(0,Math.atan2(p.x-q.x,p.z-q.z)-item.side*Math.PI/2,0);const [x0,y0,x1,y1]=atlasRegions[item.kind];d.scale.set(.24*(x1-x0)/(y1-y0),.24,1);d.updateMatrix();const mat=this.spriteMaterials[(['phone','fire','exit','distance'] as TunnelSpriteKind[]).indexOf(item.kind)];const list=spriteBatches.get(mat)??[];list.push(d.matrix.clone());spriteBatches.set(mat,list);}
 for(const side of [-1,1]){g.add(this.surface(a,b,[[side*(w-.24),.495],[side*(w-.04),.495]],this.dark));for(let s=a+8;s<b-1;s+=40){add(this.serviceCover,s,side*(w-.14),.515,.19,.025,.42);for(const end of [-.12,0,.12])add(this.dark,s+end,side*(w-.14),.532,.15,.008,.018);}}
 for(const side of [-1,1])for(let s=a+12;s<b-1;s+=80){add(this.dark,s,side*(w-.10),.67,.14,.34,.24);add(this.metal,s,side*(w-.18),.67,.025,.30,.20,this.equipmentGeometry('grille',side===1?1:0,this.metal));}
 for(const [mat,list] of spriteBatches){const mesh=new T.InstancedMesh<T.BufferGeometry,T.Material>(this.spriteGeometry,mat,list.length);list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();const index=this.spriteMaterials.indexOf(mat as T.MeshBasicMaterial);if(index>=0){if(this.atlasMap){mesh.geometry=this.atlasGeometries[index];mesh.material=this.atlasMaterial;}else if(!this.atlasFailed)this.atlasMeshes.push({mesh,index});}g.add(mesh);}
 for(const [mat,byGeo] of batches)for(const [geo,list] of byGeo){const mesh=new T.InstancedMesh<T.BufferGeometry,T.Material|T.Material[]>(geo,mat,list.length);list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();if(geo===this.fanFace){const faceMesh=mesh as T.InstancedMesh<T.BufferGeometry,T.Material>;if(this.atlasMap){faceMesh.geometry=this.atlasFanFace;faceMesh.material=this.equipmentMaterial;}else if(!this.atlasFailed)this.fanFaceMeshes.push(faceMesh);}const binding=this.equipmentBindings.get(geo);if(binding){if(this.atlasMap)this.applyEquipment(mesh,binding.fallback);else if(!this.atlasFailed)this.equipmentMeshes.push({mesh,...binding});}g.add(mesh);yield g;}
 }
 dispose(){this.atlasDisposed=true;this.atlasReadyCallbacks=[];this.atlasMap?.dispose();this.atlasMaterial.dispose();this.fanFace.dispose();this.atlasFanFace.dispose();this.fanFaceMeshes=[];for(const m of this.atlasSurfaceMaterials.values())m.dispose();this.atlasSurfaceMaterials.clear();this.atlasSurfaces=[];this.equipmentMaterial.dispose();this.phoneMaterial.dispose();this.fixtureTrim.dispose();this.ledAtlas.dispose();this.shoulder.dispose();this.cableAtlasFallback.dispose();this.serviceCover.dispose();for(const g of this.equipmentGeometries.values())g.dispose();this.equipmentGeometries.clear();this.equipmentBindings.clear();this.equipmentMeshes=[];this.atlasGeometries.forEach(g=>g.dispose());this.atlasMeshes=[];for(const m of [this.panel,this.concrete,this.outer,this.metal,this.dark,this.red,this.housing,this.halo,this.led,this.green,this.sign,...this.spriteMaterials])m.dispose();for(const m of [...this.spriteMaterials,this.sign])m.map?.dispose();for(const tex of [this.signMap,this.halo.map!])tex.dispose();for(const g of [this.box,this.fan,this.ring,this.signGeometry,this.haloGeometry,this.spriteGeometry])g.dispose();}
}
