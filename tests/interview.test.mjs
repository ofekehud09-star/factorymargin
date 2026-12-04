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
