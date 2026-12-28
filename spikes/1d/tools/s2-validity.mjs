export function rendererOK(environment) {
  if (!environment?.webgl?.webgl) return { ok: false, reason: "WebGL unavailable" };
  const renderer = String(environment.webgl.renderer ?? "").trim();
  if (!renderer || /^unavailable$/i.test(renderer)) {
    return { ok: false, reason: "WebGL renderer identity unavailable; cannot classify as hardware measurement" };
  }
  if (/swiftshader|llvmpipe|software/i.test(renderer)) return { ok: false, reason: `software renderer: ${renderer}` };
  return { ok: true, reason: renderer };
}

export function sceneContentValid(state, scenario) {
  return Boolean(
    state &&
      state.sprites === scenario.sprites &&
      state.textures === scenario.textures &&
      state.audio_streams === scenario.audio_streams &&
      Number.isFinite(state.draw_calls) &&
      state.draw_calls >= scenario.sprites &&
      Number.isFinite(state.texture_mem_bytes) &&
      state.texture_mem_bytes > 0,
  );
}

export function tapLatency(probe) {
  if (!probe || probe.tapAt === null || probe.tapAt === undefined || probe.startedAt === null || probe.startedAt === undefined) {
    return null;
  }
  const value = probe.startedAt - probe.tapAt;
  return value >= 0 ? value : null;
}
