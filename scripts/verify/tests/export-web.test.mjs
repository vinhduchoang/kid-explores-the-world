import test from "node:test";
import assert from "node:assert/strict";
import { exportWeb } from "../../export-web.mjs";

test("WebVerify is rejected outside debug mode", async () => {
  await assert.rejects(
    () => exportWeb({ preset: "WebVerify", mode: "release" }),
    /debug-only verification preset/,
  );
});
