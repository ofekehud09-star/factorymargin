import test from "node:test";
import assert from "node:assert/strict";
import { createPrompt, generateQuestion, validateQuestion } from "../site/interview/dialogue.mjs";
import { piperIds, normalizeHebrewSpeech, wavAudio } from "../site/interview/hebrew-tts.mjs";

test("local AI receives recent interview answers and rejects invalid outputs", async () => {
  const options={language:"en",role:"Designer",organization:"Studio",job:"Accessibility",kind:"work",
    history:[{question:"What did you do?",answer:"I improved checkout."}]};
  assert.match(createPrompt(options),/I improved checkout/);
  assert.equal(await generateQuestion(async () => [{generated_text:"How did you validate the checkout changes?"}],options),
    "How did you validate the checkout changes?");
  assert.equal(validateQuestion("What did you do?","en",options.history),"");
  assert.equal(validateQuestion("<script>What would you change?</script>","en",[]),"");
});
test("Hebrew neural speech encodes phoneme padding and sentence markers", () => {
  const map={"^":[1],"$":[2],"_":[0],"ʃ":[5],"a":[7],"?":[9]};
  assert.deepEqual(piperIds("ʃa?",map),[1,0,5,0,7,0,9,0,2]);
});
test("dynamic Hebrew speech can read metrics and Latin acronyms", async () => {
  assert.match(normalizeHebrewSpeech("של 12% עם API"),/שתיים עשרה אחוז/);
  assert.doesNotMatch(normalizeHebrewSpeech("של 12% עם API"),/[A-Z0-9%]/);
  const wav = new DataView(await wavAudio(Float32Array.from([0,0.5,-0.5]),22050).arrayBuffer());
  assert.equal(wav.getUint32(24,true),22050);
  assert.equal(wav.getUint32(40,true),6);
});
