import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import pricing from "../site/billcheck/billcheck.js";
const { calculate, examples } = pricing;

test("upfront, monthly and exit fees appear in the correct months", () => {
  assert.deepEqual(calculate([10, 2, 20, 5, 7, 9], 4), [2200, 3700, 6200, 9600]);
});
test("promo can extend beyond the comparison and zero-month promo uses regular price", () => {
  assert.deepEqual(calculate([2, 12, 10, 0, 0, 0], 2), [200, 400]);
  assert.deepEqual(calculate([2, 0, 10, 0, 0, 0], 2), [1000, 2000]);
});
test("extrapolation uses exact cents through 60 months", () => {
  assert.equal(calculate([0, 0, 0.29, 0.01, 0, 0], 60).at(-1), 1800);
});
test("the lower advertised price can lose over a longer comparison", () => {
  assert.deepEqual(examples[0].map(o => calculate(o, 3).at(-1)), [21300, 30400]);
  assert.deepEqual(examples[0].map(o => calculate(o, 12).at(-1)), [121200, 106900]);
});
test("both languages expose the same controls and link to each other", () => {
  const read = name => readFileSync(new URL("../site/billcheck/" + name, import.meta.url), "utf8");
  const en = read("index.html"), he = read("he.html");
  assert.match(en, /lang="en" dir="ltr"/);
  assert.match(he, /lang="he" dir="rtl"/);
  assert.match(en, /id="language"[^>]+href="he.html"/);
  assert.match(he, /id="language"[^>]+href="index.html"/);
  const ids = html => [...html.matchAll(/<input id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids(en), ids(he));
  assert.equal(ids(en).length, 13);
});
