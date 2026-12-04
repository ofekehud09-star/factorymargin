import test from "node:test";
import assert from "node:assert/strict";
import coaching from "../site/interview/coaching.js";
const { rolePrompts, analyzeAnswer, questionKind } = coaching;

test("the interview asks materially different questions for product and software roles", () => {
  assert.match(rolePrompts("Product Manager","","en")[0], /deprioritized/);
  assert.match(rolePrompts("מפתח תוכנה","","he")[0], /תקלה/);
  assert.deepEqual(rolePrompts("Unique title","","en"),[]);
});
test("review detects concrete phrasing without mistaking a number for an outcome", () => {
  const good = analyzeAnswer("During rollout I measured latency. As a result we saved 12 hours, um, each week.", "Requirement: latency", "en");
  assert.equal(good.context,true);
  assert.equal(good.action,true);
  assert.equal(good.outcome,true);
  assert.equal(good.fillers,1);
  assert.deepEqual(good.requirementHits,["latency"]);
  assert.equal(analyzeAnswer("Three teams and 12 tickets","Prompt","en").outcome,false);
});
test("situational and closing prompts use distinct structures", () => {
  assert.equal(questionKind("How would you investigate this?"),"situational");
  assert.equal(questionKind("אילו שאלות תרצו לשאול את המראיין?"),"closing");
});
test("a volunteered family issue prompts an optional follow-up, not a preset job question", () => {
  const result = coaching.conversationQuestion({language:"he",history:[
    {question:"ספרו על עצמכם.",answer:"אני לא בקשר עם אבא שלי.",followup:false},
  ],candidates:["שאלת עבודה"],limit:5});
  assert.match(result,/מה הוביל לריחוק/);
  assert.match(result,/אם נוח לכם/);
});
test("different answers to the same question yield different follow-ups", () => {
  const next = answer => coaching.conversationQuestion({
    language:"en",history:[{question:"Describe a challenge.",answer,followup:false}],
    candidates:["What interests you in this role?"],limit:5,
  });
  assert.match(next("I saved 12 hours."),/12 hours/);
  assert.match(next("I built a workflow."),/What changed/);
});
