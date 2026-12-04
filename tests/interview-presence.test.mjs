import test from "node:test";
import assert from "node:assert/strict";
import { frameObservation, observeCamera, summarizeFrames } from "../site/interview/presence.mjs";

function pose(x, tilt) {
  const landmarks = [];
  landmarks[0] = {x,y:0.3,visibility:0.9};
  landmarks[11] = {x:x - 0.12,y:0.5,visibility:0.9};
  landmarks[12] = {x:x + 0.12,y:0.5 + tilt,visibility:0.9};
  return landmarks;
}
test("framing reports detection coverage separately from usable-frame alignment", () => {
  const good = frameObservation(pose(0.5, 0), 1.33);
  const offCenter = frameObservation(pose(0.21, 0), 1.33);
  assert.deepEqual(summarizeFrames([good,good,good,good,offCenter,null,null,null]),
    {count:5,visible:63,centered:80,level:100});
  assert.deepEqual(summarizeFrames([null,good]),{count:1,visible:50});
});
test("framing and image-plane shoulder angle are independent observations", () => {
  assert.deepEqual(frameObservation(pose(0.5,0),1.33),{centered:true,level:true});
  assert.deepEqual(frameObservation(pose(0.22,0.12),1.33),{centered:false,level:false});
});
test("uncertain landmarks do not produce a posture observation", () => {
  const landmarks = pose(0.5,0);
  landmarks[12].visibility = 0.4;
  assert.equal(frameObservation(landmarks,1.33),null);
});
test("the camera preview survives a failed model load, then releases the camera on exit", async () => {
  const controller = new AbortController();
  let released = false;
  const stream = {getTracks:() => [{stop:() => { released = true; }}]};
  const video = {srcObject:null,play:async () => {}};
  let failure;
  const result = await observeCamera(video,() => {},detail => { failure = detail; },controller.signal,{
    open:async constraints => { assert.equal(constraints.audio,false); return stream; },
    load:async () => { throw new Error("Simulated model outage"); },
  });
  assert.equal(result,undefined);
  assert.equal(video.srcObject,stream);
  assert.deepEqual(failure,{previewAvailable:true});
  controller.abort();
  assert.equal(released,true);
  assert.equal(video.srcObject,null);
});
