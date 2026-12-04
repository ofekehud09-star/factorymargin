import test from "node:test";
import assert from "node:assert/strict";
import voice from "../site/interview/voice.js";
const { secondsRemaining, speechLocale, appendSpeech } = voice;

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
