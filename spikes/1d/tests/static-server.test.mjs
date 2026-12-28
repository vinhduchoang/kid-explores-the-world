import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createStaticServer } from "../tools/static-server.mjs";

test("serves scoped files with MIME types, compression, and no traversal", async (t) => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "spike-server-parent-"));
  const dir = path.join(parent, "public");
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(parent, "secret.json"), "sentinel-outside-root");
  fs.writeFileSync(path.join(dir, "index.html"), `<!doctype html><title>${"x".repeat(5000)}</title>`);
  fs.writeFileSync(path.join(dir, "data.wasm"), Buffer.alloc(5000, 7));
  const server = await createStaticServer({
    rootDir: dir,
    compress: true,
    logger: () => {},
  });
  t.after(async () => {
    await server.close();
    fs.rmSync(parent, { recursive: true, force: true });
  });

  const page = await fetch(`${server.origin}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-type"), /text\/html/);
  assert.match(page.headers.get("content-encoding") ?? "", /^(br|gzip)$/);
  assert.match(await page.text(), /<!doctype html>/);

  const wasm = await fetch(`${server.origin}/data.wasm`);
  assert.equal(wasm.headers.get("content-type"), "application/wasm");
  assert.equal((await wasm.arrayBuffer()).byteLength, 5000);

  for (const requestPath of ["/%2e%2e/secret.json", "/%2e%2e%5csecret.json", "/nested/%2e%2e/%2e%2e/secret.json"]) {
    const probe = await new Promise((resolve, reject) => {
      const req = http.request(
        { host: "127.0.0.1", port: server.port, path: requestPath, method: "GET" },
        (res) => {
          const chunks = [];
          res.on("data", (chunk) => chunks.push(chunk));
          res.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString("utf8") }));
        },
      );
      req.on("error", reject);
      req.end();
    });
    assert.equal(probe.status, 403, `unexpected traversal status for ${requestPath}`);
    assert.equal(probe.body.includes("sentinel-outside-root"), false);
  }

  await server.close();
  await assert.rejects(fetch(`${server.origin}/`));
});

test("does not serve dotfiles or external paths", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spike-server-dot-"));
  fs.writeFileSync(path.join(dir, ".env"), "secret");
  const server = await createStaticServer({ rootDir: dir });
  t.after(async () => {
    await server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const response = await fetch(`${server.origin}/.env`);
  assert.equal(response.status, 403);
});
