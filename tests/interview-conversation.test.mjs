import test from "node:test";
import assert from "node:assert/strict";
import {endOfTurn,reactionFor,spokenCommand} from "../site/interview/conversation.mjs";
import {mouthTrack} from "../site/interview/hebrew-tts.mjs";
import {wordReport} from "../site/interview/word-report.mjs";

test("a natural pause preserves a turn while sustained quiet after speech ends it", () => {
  const detect = endOfTurn();
  for (let now = 0; now < 10000; now += 100) assert.equal(detect(0.004,now),false);
  for (let now = 10000; now < 10700; now += 100) assert.equal(detect(0.04,now),false);
  assert.equal(detect(0.003,12000),false);
  assert.equal(detect(0.04,12400),false);
  assert.equal(detect(0.003,14900),false);
  assert.equal(detect(0.003,15000),true);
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
