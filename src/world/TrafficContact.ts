export type ContactState={x:number;z:number;yaw:number;vx:number;vz:number;yawRate:number};
type Pose={x:number;z:number;yaw:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function resolveTrafficContact(q:ContactState,length:number,width:number,p:Pose,npcLength:number,npcWidth:number,_speed:number,npc?:ContactState,playerMass=1500,npcMass=1500){
 const axes=(a:number)=>[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]];
 const a=axes(q.yaw),b=axes(p.yaw),dx=q.x-p.x,dz=q.z-p.z;
 if(Math.hypot(dx,dz)>(length+npcLength)*.5+Math.hypot(width,npcWidth)*.5)return 0;
 let depth=Infinity,nx=0,nz=0;
 for(const [x,z] of [...a,...b]){
  const radius=(v:number[][],w:number,l:number)=>Math.abs(x*v[0][0]+z*v[0][1])*w/2+Math.abs(x*v[1][0]+z*v[1][1])*l/2;
  const d=dx*x+dz*z,overlap=radius(a,width,length)+radius(b,npcWidth,npcLength)-Math.abs(d);
  if(overlap<=0)return 0;if(overlap<depth){depth=overlap;nx=x*(d<0?-1:1);nz=z*(d<0?-1:1);}
 }
 // Small slop and partial positional correction avoid repeated full-depth popping.
 const correction=Math.max(0,depth-.015)*.8;
 const invPlayer=1/Math.max(1,playerMass),invNpc=npc?1/Math.max(1,npcMass):0,total=invPlayer+invNpc;
 q.x+=nx*correction*invPlayer/total;q.z+=nz*correction*invPlayer/total;
 if(npc){npc.x-=nx*correction*invNpc/total;npc.z-=nz*correction*invNpc/total;}
 const rvx=q.vx-(npc?.vx??0),rvz=q.vz-(npc?.vz??0),closing=rvx*nx+rvz*nz;
 if(closing>=0)return 0;
 // Vehicle body contacts are strongly damped, never super-elastic.
 const restitution=.06,normalImpulse=-(1+restitution)*closing/total;
 const tx=-nz,tz=nx,relativeTangent=rvx*tx+rvz*tz;
 const frictionImpulse=clamp(-relativeTangent/total,-.24*normalImpulse,.24*normalImpulse);
 const ix=normalImpulse*nx+frictionImpulse*tx,iz=normalImpulse*nz+frictionImpulse*tz;
 q.vx+=ix*invPlayer;q.vz+=iz*invPlayer;
 if(npc){npc.vx-=ix*invNpc;npc.vz-=iz*invNpc;}
 // Apply a bounded yaw impulse using approximate rectangular-body inertia.
 const lever=clamp(-((dx*tx+dz*tz)*.5),-length*.35,length*.35);
 const npcLever=clamp((dx*tx+dz*tz)*.5,-npcLength*.35,npcLength*.35);
 const playerInertia=Math.max(1,playerMass*(length*length+width*width)/12);
 q.yawRate=clamp(q.yawRate+(lever*normalImpulse)/playerInertia,-.8,.8);
 if(npc){const npcInertia=Math.max(1,npcMass*(npcLength*npcLength+npcWidth*npcWidth)/12);npc.yawRate=clamp(npc.yawRate-(npcLever*normalImpulse)/npcInertia,-.8,.8);}
 else q.yawRate*=.85;
 return -closing;
}
