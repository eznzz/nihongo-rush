export type ContactState={x:number;z:number;yaw:number;vx:number;vz:number;yawRate:number};
type Pose={x:number;z:number;yaw:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function resolveTrafficContact(q:ContactState,length:number,width:number,p:Pose,npcLength:number,npcWidth:number,_speed:number,npc?:ContactState,playerMass=1500,npcMass=1500){
 const axes=(a:number)=>[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]];
 const a=axes(q.yaw),b=axes(p.yaw),dx=q.x-p.x,dz=q.z-p.z;
 if(Math.hypot(dx,dz)>(length+npcLength)*.5+Math.hypot(width,npcWidth)*.5)return 0;
 let depth=Infinity,nx=0,nz=0;
 for(const [x,z] of [...a,...b]){const radius=(v:number[][],w:number,l:number)=>Math.abs(x*v[0][0]+z*v[0][1])*w/2+Math.abs(x*v[1][0]+z*v[1][1])*l/2;const d=dx*x+dz*z,overlap=radius(a,width,length)+radius(b,npcWidth,npcLength)-Math.abs(d);if(overlap<=0)return 0;if(overlap<depth){depth=overlap;nx=x*(d<0?-1:1);nz=z*(d<0?-1:1);}}
 const correction=npc?Math.max(0,depth-.015)*.8:depth+.005,invPlayer=1/Math.max(1,playerMass),invNpc=npc?1/Math.max(1,npcMass):0,total=invPlayer+invNpc;
 q.x+=nx*correction*invPlayer/total;q.z+=nz*correction*invPlayer/total;if(npc){npc.x-=nx*correction*invNpc/total;npc.z-=nz*correction*invNpc/total;}
 const contactArm=(basis:number[][],w:number,l:number,dirX:number,dirZ:number,offsetX:number,offsetZ:number)=>{const project=(x:number,z:number,axis:number[])=>x*axis[0]+z*axis[1];const du=project(dirX,dirZ,basis[0]),dv=project(dirX,dirZ,basis[1]);let u:number,v:number;if(Math.abs(du)>=Math.abs(dv)){u=Math.sign(du||1)*w/2;v=clamp(project(offsetX,offsetZ,basis[1]),-l/2,l/2);}else{v=Math.sign(dv||1)*l/2;u=clamp(project(offsetX,offsetZ,basis[0]),-w/2,w/2);}return {x:basis[0][0]*u+basis[1][0]*v,z:basis[0][1]*u+basis[1][1]*v};};
 const armA=contactArm(a,width,length,-nx,-nz,dx,dz),armB=contactArm(b,npcWidth,npcLength,nx,nz,-dx,-dz);
 const otherVx=npc?.vx??-Math.sin(p.yaw)*_speed,otherVz=npc?.vz??-Math.cos(p.yaw)*_speed;
 const avx=q.vx+q.yawRate*armA.z,avz=q.vz-q.yawRate*armA.x;
 const bvx=otherVx+(npc?.yawRate??0)*armB.z,bvz=otherVz-(npc?.yawRate??0)*armB.x;
 const rvx=avx-bvx,rvz=avz-bvz,closing=rvx*nx+rvz*nz;if(closing>=0)return 0;
 const inertiaA=Math.max(1,playerMass*(length*length+width*width)/12),inertiaB=npc?Math.max(1,npcMass*(npcLength*npcLength+npcWidth*npcWidth)/12):Infinity,invInertiaA=1/inertiaA,invInertiaB=npc?1/inertiaB:0;
 const crossA=armA.z*nx-armA.x*nz,crossB=armB.z*nx-armB.x*nz;
 const normalMass=total+crossA*crossA*invInertiaA+crossB*crossB*invInertiaB;
 const restitution=.04,normalImpulse=-(1+restitution)*closing/normalMass,tx=-nz,tz=nx,relativeTangent=rvx*tx+rvz*tz;
 const tangentA=armA.z*tx-armA.x*tz,tangentB=armB.z*tx-armB.x*tz,tangentMass=total+tangentA*tangentA*invInertiaA+tangentB*tangentB*invInertiaB;
 const frictionImpulse=clamp(-relativeTangent/tangentMass,-.32*normalImpulse,.32*normalImpulse),ix=normalImpulse*nx+frictionImpulse*tx,iz=normalImpulse*nz+frictionImpulse*tz;
 q.vx+=ix*invPlayer;q.vz+=iz*invPlayer;q.yawRate=clamp(q.yawRate+(armA.z*ix-armA.x*iz)*invInertiaA,-.8,.8);
 if(npc){npc.vx-=ix*invNpc;npc.vz-=iz*invNpc;npc.yawRate=clamp(npc.yawRate-(armB.z*ix-armB.x*iz)*invInertiaB,-.8,.8);}
 else q.yawRate*=.85;
 return -closing;
}
