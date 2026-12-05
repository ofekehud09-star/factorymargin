import test from "node:test";
import assert from "node:assert/strict";
import {candidateReply,endOfTurn,lipMovement,reactionFor,spokenCommand,trimTurn} from "../site/interview/conversation.mjs";
import {mouthTrack} from "../site/interview/hebrew-tts.mjs";
import {wordReport} from "../site/interview/word-report.mjs";
import {resampleVoice} from "../site/interview/local-speech.mjs";
import {exposeDurations,phonemeFrames} from "../site/interview/piper-timing.mjs";
import {speechPhrases} from "../site/interview/speech-phrases.mjs";

test("a natural pause preserves a turn while sustained quiet after speech ends it", () => {
  const detect = endOfTurn();
  for (let now = 0; now < 10000; now += 100) assert.equal(detect(0.004,now),false);
  for (let now = 10000; now < 10700; now += 100) assert.equal(detect(0.04,now),false);
  assert.equal(detect(0.003,11800),false);
  assert.equal(detect(0.04,12400),false);
  assert.equal(detect(0.003,13700),false);
  assert.equal(detect(0.003,13800),true);
});

test("recent camera mouth motion briefly delays, but cannot stall, the mic endpoint", () => {
  const monitor = lipMovement();
  assert.equal(monitor({gap:0.05,width:0.6},0),-Infinity);
  assert.equal(monitor({gap:0.10,width:0.6},200),200);
  assert.equal(monitor(null,210),-Infinity);
  const detect = endOfTurn();
  [0,100,200,300].forEach(time => detect(0.03,time));
  assert.equal(detect(0.001,1700,1650),false);
  assert.equal(detect(0.001,2050,2040),true);
});

test("The interviewer answers the candidate, repeats the prompt, and changes topic", () => {
  const context = {language:"he",job:"ניהול ישיבות עם לקוחות",prompt:"מה עשיתם בפרויקט?"};
  assert.match(candidateReply("מה הדרישות של התפקיד",context).speech,/ניהול ישיבות/);
  assert.match(candidateReply("מה השכר?",context).speech,/אין לי נתוני שכר/);
  assert.deepEqual(candidateReply("אפשר לחזור על השאלה?",context),{speech:context.prompt,type:"repeat"});
  assert.match(candidateReply("אני רוצה לדבר על אוטומציה",context).speech,/אוטומציה/);
  assert.equal(candidateReply("ניהלתי ישיבות עם לקוחות",context),null);
  assert.equal(trimTurn(new Float32Array(48000),1400).length,29760);
});

test("A greeting followed by a social question gets a reply with or without ASR punctuation", () => {
  const he = {language:"he",interviewer:"noa",prompt:"ספרו על עצמכם."};
  for (const text of ["היי, מה שלומך?", "היי מה שלומך", "שלום מהשלומך", "הי מה שלומכם", "היי, מה שלום ח?", "היי, משלום, חה?"]) {
    assert.deepEqual(candidateReply(text,he),{
      speech:"שלומי טוב, תודה ששאלתם. איך אצלכם?",type:"social",
    });
  }
  assert.match(candidateReply("היי",he).speech,/מה שלומכם/);
  assert.match(candidateReply("Hi how are you",{language:"en"}).speech,/doing well/);
  assert.equal(candidateReply("היי אני מפתח ועובד בתוכנה",he),null);
});

test("several social turns keep the interview prompt and the selected role available", () => {
  let previous = "";
  const context = {language:"he",role:"ניהול מוצר",job:"ניהול ספקים\nהמשרד נמצא בחיפה",prompt:"ספרו על עצמכם",interviewer:"amir"};
  for (const [text,expected] of [["היי",/נעים להכיר/],["מה קורה",/שלומי טוב/],["בסדר גמור תודה",/שמח לשמוע/]]) {
    const turn = candidateReply(text,{...context,previous});
    assert.equal(turn.type,"social");
    assert.match(turn.speech,expected);
    previous = turn.type;
  }
  assert.deepEqual(candidateReply("בוא נתחיל",{...context,previous}),{speech:context.prompt,type:"repeat"});
  assert.deepEqual(candidateReply("בונתחיל.",{...context,previous}),{speech:context.prompt,type:"repeat"});
  assert.match(candidateReply("לאיזה תפקיד בחרתי להתראיין",context).speech,/ניהול מוצר/);
  assert.match(candidateReply("איפה המשרד?",context).speech,/חיפה/);
  assert.match(candidateReply("מה שעות העבודה?",context).speech,/לא מופיע/);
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

test("Piper duration output maps the actual long vowel and final lip closure to their times", () => {
  const map = {"^":[1],"_":[0],"$":[2],a:[4],m:[5]};
  const timings = phonemeFrames("am",map,[1,1,12,1,5,1,1]);
  const audio = new Float32Array(2200).fill(0.2);
  const poses = mouthTrack(audio,1000,"am",timings);
  assert.equal(poses(0.6),"open");
  assert.equal(poses(1.6),"closed");
  assert.equal(phonemeFrames("am",map,[1]).length,0);
  const graph = exposeDurations(Uint8Array.of(8,8,58,2,8,1).buffer);
  assert.equal(graph[2],58);
  assert.ok(new TextDecoder().decode(graph).includes("/Ceil_output_0"));
});

test("voice synthesis can start with the first natural clause of an unseen answer", () => {
  const full = "לפי תיאור המשרה שהזנתם, ניהול מוצר כולל עבודה עם לקוחות ועם אנשים מהצוות. איך הייתם מתחילים?";
  const parts = speechPhrases(full);
  assert.equal(parts[0],"לפי תיאור המשרה שהזנתם,");
  assert.equal(parts.join(" "),full);
  assert.deepEqual(speechPhrases("ספרו על עצמכם."),["ספרו על עצמכם."]);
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
