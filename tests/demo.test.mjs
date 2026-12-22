import { test } from "node:test";
import assert from "node:assert/strict";
import { demoState, DEMO_NOW } from "../src/demo.mjs";
import { normalizeState, isFreshState, liveMocks } from "../src/core.mjs";
import { catchUp } from "../src/catch-up.mjs";
import { today0, now, freezeNow, CH } from "../src/plan-data.mjs";

test("the sample state is valid: nothing is dropped on load", () => {
  const s = demoState();
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(s))), s);
  assert.equal(isFreshState(s), false);
  assert.ok(Object.keys(s.chapters).every(id => CH[id]), "every chapter id exists");
  assert.ok(liveMocks(s).length >= 5);
});

test("on the demo date the plan looks alive: some done, a little behind", () => {
  const s = demoState(), r = catchUp(id => (s.chapters[id] ? s.chapters[id].s : 0), today0(new Date(DEMO_NOW)));
  assert.ok(r.done >= 20, "done " + r.done);
  assert.ok(r.behind >= 1 && r.behind <= 4, "behind " + r.behind);
});

test("the clock can be frozen for the demo and released", () => {
  freezeNow(DEMO_NOW);
  assert.equal(now().getFullYear(), 2026);
  assert.equal(today0().getDate(), new Date(DEMO_NOW).getDate());
  freezeNow(null);
  assert.ok(Math.abs(now() - Date.now()) < 1000);
});
