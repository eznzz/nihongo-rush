import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposeWheels} from './candidate-wheel-proposals.mjs';
test('four named tires yield normalized axle dimensions without approval',()=>{
 const tire=(x,z)=>({node:'tire',center:[x,.1,z],size:[.05,.14,.14]});
 const r=proposeWheels({leftNegativeZ:[tire(-.2,-.3)],rightNegativeZ:[tire(.2,-.3)],leftPositiveZ:[tire(-.2,.3)],rightPositiveZ:[tire(.2,.3)]});
 assert.equal(r.complete,true);assert.equal(r.metrics.leftWheelbase,.6);assert.equal(r.metrics.negativeZTrack,.4);assert.equal(r.axis,null);assert.equal(r.forwardSign,null);
});
test('missing or invalid tire candidates remain incomplete',()=>{
 const r=proposeWheels({leftNegativeZ:[{node:'tire',center:[NaN,0,0],size:[1,1,1]}]});
 assert.equal(r.complete,false);assert.equal(r.metrics,null);
});
