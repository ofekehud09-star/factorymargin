import test from "node:test";
import assert from "node:assert/strict";
import {endOfTurn,lipMovement,reactionFor,spokenCommand} from "../site/interview/conversation.mjs";
import {mouthTrack} from "../site/interview/hebrew-tts.mjs";
import {wordReport} from "../site/interview/word-report.mjs";
import {resampleVoice} from "../site/interview/local-speech.mjs";

test("a natural pause preserves a turn while sustained quiet after speech ends it", () => {
  const detect = endOfTurn();
  for (let now = 0; now < 10000; now += 100) assert.equal(detect(0.004,now),false);
  for (let now = 10000; now < 10700; now += 100) assert.equal(detect(0.04,now),false);
  assert.equal(detect(0.003,12000),false);
  assert.equal(detect(0.04,12400),false);
  assert.equal(detect(0.003,14700),false);
  assert.equal(detect(0.003,14800),true);
});

test("recent camera mouth motion briefly delays, but cannot stall, the mic endpoint", () => {
  const monitor = lipMovement();
  assert.equal(monitor({gap:0.05,width:0.6},0),-Infinity);
  assert.equal(monitor({gap:0.10,width:0.6},200),200);
  assert.equal(monitor(null,210),-Infinity);
  const detect = endOfTurn();
  [0,100,200,300].forEach(time => detect(0.03,time));
  assert.equal(detect(0.001,2700,2650),false);
  assert.equal(detect(0.001,3250,3240),true);
});

test("voice commands do not interrupt answers that merely mention an ending", () => {
  assert.equal(spokenCommand("סיימנו!"),"finish");
  assert.equal(spokenCommand("next question."),"skip");
  assert.equal(spokenCommand("סיימנו לעבוד על הפרויקט"),"");
  assert.equal(reactionFor("Measurement",true),"curious");
  assert.equal(reactionFor("Measurement",false),"nod");
});

test("mouth cues follow their audio timeline and close during silence", () => {
  const signal = new Float32Array(350).fill(0.25,35,315);
  const frame = mouthTrack(signal,1000,"amuf");
  assert.equal(frame(0),"closed");
  assert.equal(frame(0.045),"open");
  assert.equal(frame(0.24),"round");
  assert.equal(frame(0.30),"teeth");
  assert.equal(frame(0.33),"closed");
});

test("automatic microphone audio is downsampled across packet boundaries", () => {
  const chunks = [Float32Array.of(0.6,0.6),Float32Array.of(0.6,0,0,0)];
  const result = resampleVoice(chunks,48000);
  assert.equal(result.length,2);
  assert.ok(Math.abs(result[0] - 0.6) < 0.000001);
  assert.equal(result[1],0);
});

test("Word export packages Hebrew paragraphs with bidi and escaping", async () => {
  const blob = wordReport([{text:"שלום < &",level:1}],{rtl:true});
  assert.match(blob.type,/wordprocessingml/);
  const bytes = await blob.arrayBuffer();
  assert.equal(new DataView(bytes).getUint32(0,true),0x04034b50);
  const xml = new TextDecoder().decode(bytes);
  assert.match(xml,/word\/document\.xml/);
  assert.match(xml,/<w:bidi\/>/);
  assert.match(xml,/שלום &lt; &amp;/);
});
