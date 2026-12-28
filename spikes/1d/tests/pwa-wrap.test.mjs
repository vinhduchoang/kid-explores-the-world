import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { wrapPwa } from "../tools/pwa-wrap.mjs";

test("the service worker precaches every exported build file and generated asset", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-pwa-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const file of ["index.html", "index.js", "index.wasm", "index.pck", "index.audio.worklet.js"]) {
    fs.writeFileSync(path.join(dir, file), `fixture ${file}`);
  }
  const result = wrapPwa(dir);
  const worker = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
  for (const file of result.files.map((item) => item.file)) {
    if (file === "sw.js") continue;
    assert.ok(result.precache.includes(`./${file}`), `expected ./${file} in precache`);
    assert.ok(worker.includes(`./${file}`), `expected ./${file} in worker source`);
  }
  assert.ok(result.precache.includes("./"));
  assert.ok(result.precache.includes("./index.html"));
  assert.equal(fs.existsSync(path.join(dir, "icon-192.png")), true);
  assert.equal(fs.existsSync(path.join(dir, "icon-512.png")), true);
});
