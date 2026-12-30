export class ReflectionSchedule{
 private elapsed=0;private face=-1;
 get pendingFace(){return this.face;}
 reset(){this.elapsed=0;this.face=-1;}
 next(dt:number,distance:number){
  return this.nextLazy(dt,()=>distance);
 }
 nextLazy(dt:number,distance:()=>number){
  this.elapsed+=dt;
  if(this.face<0){if(this.elapsed<.75||(this.elapsed<3&&distance()<8))return -1;this.face=0;this.elapsed=0;}
  const result=this.face;this.face=result===5?-1:result+1;return result;
 }
}
