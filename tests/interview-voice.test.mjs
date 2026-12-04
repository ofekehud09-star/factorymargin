import test from "node:test";
import assert from "node:assert/strict";
import voice from "../site/interview/voice.js";
const { secondsRemaining, speechLocale, appendSpeech } = voice;

test("voice metrics disregard leading and trailing quiet and omit insufficient signals", () => {
  assert.equal(voice.summarizeSignal(Array(40).fill(0.002)),null);
  const levels = [...Array(5).fill(0.002),...Array(15).fill(0.08),...Array(11).fill(0.002),
    ...Array(12).fill(0.05),...Array(10).fill(0.002)];
  assert.deepEqual(voice.summarizeSignal(levels),{seconds:5.3,signalSeconds:2.7,gaps:1,peak:0.08});
});

test("the five-minute trial uses a deadline and never displays a negative time", () => {
  assert.equal(secondsRemaining(301000, 1000), 300);
  assert.equal(secondsRemaining(301000, 300500), 1);
  assert.equal(secondsRemaining(301000, 300999), 1);
  assert.equal(secondsRemaining(301000, 301100), 0);
});
test("the spoken language is independent of the interface", () => {
  assert.equal(speechLocale("he"), "he-IL");
  assert.equal(speechLocale("en"), "en-US");
});
test("only final new transcript segments are added, without exceeding the input limit", () => {
  const final = transcript => Object.assign([{transcript}], {isFinal:true});
  const pending = Object.assign([{transcript:"pending"}], {isFinal:false});
  assert.equal(appendSpeech("Saved text ", [final("old"),pending,final("new words")], 1, 15), "Saved text new ");
});
test("quiet periods are only counted between active microphone samples", () => {
  const silence = Array(12).fill(0);
  assert.equal(voice.countQuietGaps([...silence,0.1,...silence,0.1,...silence]),1);
  assert.equal(voice.signalLevel(Uint8Array.from([128,128])),0);
});
test("voice selection favors the most natural option within the chosen language", () => {
  const voices = [
    {name:"Default",lang:"en-US",default:true},
    {name:"Neural English",lang:"en-GB"},
    {name:"Neural Hebrew",lang:"he-IL"},
  ];
  assert.equal(voice.rankVoices(voices,"en")[0].name,"Neural English");
  assert.deepEqual(voice.rankVoices(voices,"he").map(item => item.name),["Neural Hebrew"]);
  assert.equal(voice.formatForSpeech("Start here  ·  Then move on"),"Start here. Then move on");
});
