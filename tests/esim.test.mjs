import test from "node:test";
import assert from "node:assert/strict";
import pricing from "../site/billcheck/esim.js";
const {tripCost} = pricing;
const plan = {price:12,included:5,validity:15,addOn:2,addOnPrice:5};
test("charges two whole add-ons to cover three extra GB", () => {
  assert.deepEqual(tripCost(plan,{days:10,usage:8}),{count:2,cents:2200});
});
test("requires the base validity to span the trip", () => {
  assert.deepEqual(tripCost(plan,{days:16,usage:3}),{reason:"expired"});
});
test("rejects data shortfall without an eligible add-on", () => {
  assert.deepEqual(tripCost({...plan,addOn:0},{days:15,usage:5.01}),{reason:"low"});
  assert.deepEqual(tripCost({...plan,addOn:0},{days:15,usage:5}),{count:0,cents:1200});
});
test("decimal boundaries do not create an extra top-up", () => {
  assert.deepEqual(tripCost({...plan,included:0.1,addOn:0.1},{days:10,usage:0.3}),{count:2,cents:2200});
});
