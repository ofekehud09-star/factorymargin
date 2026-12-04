import test from "node:test";
import assert from "node:assert/strict";
import interview from "../site/interview/app.js";
const { makeQuestions, answerNotes } = interview;

test("English and Hebrew practice have independent question banks", () => {
  assert.match(makeQuestions("en", 0, "", "")[0], /Tell me/);
  assert.match(makeQuestions("he", 0, "", "")[0], /ספרו/);
  assert.notEqual(makeQuestions("en", 0, "", "")[0], makeQuestions("en", 1, "", "")[0]);
});
test("role and first two distinct job requirements tailor the questions", () => {
  const prompts = makeQuestions("en", 0, "Developer", "APIs\nAPIs\nTesting\nSecurity");
  assert.equal(prompts.length, 5);
  assert.match(prompts[1], /Developer/);
  assert.match(prompts[2], /APIs/);
  assert.match(prompts[3], /Testing/);
  assert.equal(prompts.filter(question => question.includes("Security")).length, 0);
});
test("answer notes distinguish blank answers and check for concrete numbers", () => {
  assert.deepEqual(answerNotes("  "), ["empty"]);
  assert.deepEqual(answerNotes("Saved 10 hours"), ["short", "number"]);
  assert.deepEqual(answerNotes("I helped"), ["short", "check"]);
});
test("military practice uses role and interview purpose instead of the company questions", () => {
  const prompts = makeQuestions("he", 2, "תפקיד הדרכה", "", {kind:"military", organization:"ראיון מיון"});
  assert.match(prompts[0], /תפקיד הדרכה · ראיון מיון/);
  assert.match(prompts[1], /בצוות תחת לחץ/);
});
test("the company is included in the interview context", () => {
  assert.match(makeQuestions("en", 0, "Designer", "", {kind:"work", organization:"Example Company"})[1],
    /Designer · Example Company/);
});
test("expanded civilian practice includes role scenarios and the actual posting requirements", () => {
  const prompts = makeQuestions("en", 0, "Product Manager", "Activation\nUser interviews",
    {kind:"work",expanded:true});
  assert(prompts.some(q => q.includes("feature you deprioritized")));
  assert(prompts.some(q => q.includes("Activation drops")));
  assert(prompts.some(q => q.includes("User interviews")));
  assert(prompts.some(q => q.includes("measure success")));
});
test("follow-ups respond to measurable claims or ask for a concrete example", () => {
  assert.match(interview.followUp("en","I saved 12 hours",0), /How did you measure/);
  assert.match(interview.followUp("he","פתרתי את הבעיה",2), /מה השתנה/);
  assert.match(interview.followUp("he","הייתה בעיה",2), /דוגמה אחת/);
  assert.equal(interview.followUp("en","",0),"");
  assert.equal(interview.followUp("en","A response",1),"");
});
