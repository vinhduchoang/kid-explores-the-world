(() => {
  const probe = {
    loadedAt: performance.now(),
    readyAt: null,
    tapAt: null,
    startedAt: null,
    audioContexts: [],
    errors: [],
    fps: null,
  };
  window.__s2Probe = probe;

  const OriginalAudioContext = window.AudioContext || window.webkitAudioContext;
  if (OriginalAudioContext) {
    const ProbedAudioContext = function (...args) {
      const context = new OriginalAudioContext(...args);
      probe.audioContexts.push(context);
      return context;
    };
    ProbedAudioContext.prototype = OriginalAudioContext.prototype;
    Object.setPrototypeOf(ProbedAudioContext, OriginalAudioContext);
    window.AudioContext = ProbedAudioContext;
    if (window.webkitAudioContext) window.webkitAudioContext = ProbedAudioContext;
  }

  window.addEventListener("error", (event) => {
    probe.errors.push(String(event.message || event.error || "window error"));
  });
  window.addEventListener("unhandledrejection", (event) => {
    probe.errors.push(String(event.reason || "unhandled rejection"));
  });
  window.addEventListener(
    "pointerdown",
    () => {
      if (probe.tapAt === null) probe.tapAt = performance.now();
    },
    { capture: true, passive: true },
  );

  window.__s2Update = (jsonString) => {
    try {
      const state = JSON.parse(jsonString);
      window.__s2State = state;
      if (state.start_screen_ready && probe.readyAt === null) probe.readyAt = performance.now();
      if (state.started && probe.startedAt === null) probe.startedAt = performance.now();
    } catch (error) {
      probe.errors.push(`state parse failed: ${String(error)}`);
    }
  };

  window.__s2SampleFps = (durationMs) =>
    new Promise((resolve) => {
      const times = [];
      const start = performance.now();
      const tick = (timestamp) => {
        times.push(timestamp);
        if (timestamp - start >= durationMs) {
          const deltas = times.slice(1).map((value, index) => value - times[index]);
          const sorted = [...deltas].sort((a, b) => a - b);
          const quantile = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))];
          const result = {
            count: deltas.length,
            durationMs: timestamp - start,
            p50Ms: quantile(0.5),
            p95Ms: quantile(0.95),
            maxMs: sorted[sorted.length - 1],
            droppedOver20Ms: deltas.filter((value) => value > 20).length,
            meanFps: deltas.length ? (1000 * deltas.length) / (timestamp - times[0]) : 0,
          };
          probe.fps = result;
          resolve(result);
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    });

  window.__s2AudioStates = () => probe.audioContexts.map((context) => context.state);
})();
