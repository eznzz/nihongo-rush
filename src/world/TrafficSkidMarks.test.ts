import {it,expect} from 'vitest';
import * as T from 'three';
import {TrafficSkidMarks} from './TrafficSkidMarks';
it('writes visible asphalt ribbons from wheel movement after impact',()=>{const marks=new TrafficSkidMarks();const a=[-1,1,-1,1].map((x,i)=>new T.Vector3(x,0,i<2?0:1));marks.add(2,a,.5);marks.add(2,a.map(p=>p.clone().add(new T.Vector3(0,0,.2))),.5);expect(marks.segmentCount).toBe(4);const mesh=marks.root.children[0] as T.Mesh,alpha=mesh.geometry.getAttribute('markAlpha') as T.BufferAttribute;expect(Array.from(alpha.array as Float32Array).some(v=>v>0)).toBe(true);marks.dispose();});
it('clears wheel continuity when collision skid ends',()=>{const marks=new TrafficSkidMarks();const p=[0,1,2,3].map(x=>new T.Vector3(x,0,0));marks.add(0,p,.5);marks.clearSlot(0);marks.add(0,p.map(v=>v.clone().add(new T.Vector3(0,0,1))),.5);expect(marks.segmentCount).toBe(0);marks.dispose();});
