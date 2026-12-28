import assert from "node:assert/strict";
import test from "node:test";
import { rendererOK, sceneContentValid, tapLatency } from "../tools/s2-validity.mjs";

const scenario = { sprites: 300, textures: 6, audio_streams: 1 };

test("renderer validity fails closed when WebGL identity is unavailable", () => {
  assert.equal(rendererOK({ webgl: { webgl: true, renderer: "unavailable" } }).ok, false);
  assert.equal(rendererOK({ webgl: { webgl: true, renderer: "" } }).ok, false);
  assert.equal(rendererOK({ webgl: { webgl: false, renderer: "x" } }).ok, false);
  assert.equal(rendererOK({ webgl: { webgl: true, renderer: "SwiftShader" } }).ok, false);
  assert.equal(rendererOK({ webgl: { webgl: true, renderer: "ANGLE (NVIDIA GeForce RTX 5060)" } }).ok, true);
});

test("rendered-scene validity rejects an invisible or missing sprite layer", () => {
  const good = { sprites: 300, textures: 6, audio_streams: 1, draw_calls: 305, texture_mem_bytes: 14829169 };
  assert.equal(sceneContentValid(good, scenario), true);
  assert.equal(sceneContentValid({ ...good, draw_calls: 5 }, scenario), false);
  assert.equal(sceneContentValid({ ...good, texture_mem_bytes: 0 }, scenario), false);
  assert.equal(sceneContentValid({ ...good, sprites: 0 }, scenario), false);
  assert.equal(sceneContentValid({ ...good, audio_streams: 0 }, scenario), false);
});

test("tap latency uses the pointer timestamp, not an earlier ready marker", () => {
  assert.equal(tapLatency({ readyAt: 1000, tapAt: 1200, startedAt: 1260 }), 60);
  assert.equal(tapLatency({ tapAt: null, startedAt: 1260 }), null);
  assert.equal(tapLatency({ tapAt: 1300, startedAt: 1260 }), null);
});
