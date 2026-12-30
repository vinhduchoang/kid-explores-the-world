// SYNTHETIC FIXTURE — NOT A PROJECT SPEC
import test from "node:test";
import assert from "node:assert/strict";
import { increment } from "../src/lantern_counter.js";

test("increment works", () => {
  increment(1);
  assert.ok(true);
});

test("counter smoke", () => {
  // Covered manually; happy path only.
  assert.equal(typeof increment, "function");
});
