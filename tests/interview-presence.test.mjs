import test from "node:test";
import assert from "node:assert/strict";
import { frameObservation } from "../site/interview/presence.mjs";

function pose(x, tilt) {
  const landmarks = [];
  landmarks[0] = {x,y:0.3,visibility:0.9};
  landmarks[11] = {x:x - 0.12,y:0.5,visibility:0.9};
  landmarks[12] = {x:x + 0.12,y:0.5 + tilt,visibility:0.9};
  return landmarks;
}
test("framing and image-plane shoulder angle are independent observations", () => {
  assert.deepEqual(frameObservation(pose(0.5,0),1.33),{centered:true,level:true});
  assert.deepEqual(frameObservation(pose(0.22,0.12),1.33),{centered:false,level:false});
});
test("uncertain landmarks do not produce a posture observation", () => {
  const landmarks = pose(0.5,0);
  landmarks[12].visibility = 0.4;
  assert.equal(frameObservation(landmarks,1.33),null);
});
