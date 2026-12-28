import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  closeBrowser,
  browserEnvironment,
  cdpSession,
  isVisible,
  launchBrowser,
  newTrackedPage,
  processTreeWorkingSet,
  throttleNetwork,
} from "./browser-session.mjs";
import { hashTree, makeCriterion, openRun, parseRunArg } from "./evidence.mjs";
import { generateS2Assets } from "./generate-s2-assets.mjs";
import { exportSpikeWeb } from "./godot-web-export.mjs";
import { launchRawCdp } from "./raw-cdp.mjs";
import { rendererOK, sceneContentValid, tapLatency } from "./s2-validity.mjs";
import { createStaticServer } from "./static-server.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PROJECT = path.join(ROOT, "spikes", "1d", "s2-web");
const SCENARIO = JSON.parse(fs.readFileSync(path.join(PROJECT, "scenario.json"), "utf8"));
const fourG = { latency: 170, downloadBytesPerSec: 1125000, uploadBytesPerSec: 187500 };

async function waitForStart(page, timeout = 180000) {
  await page.waitForFunction(() => Boolean(window.__s2State?.start_screen_ready), null, { timeout });
}

async function waitForStarted(page, timeout = 30000) {
  await page.waitForFunction(() => Boolean(window.__s2State?.started), null, { timeout });
}

function hashBytes(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function assertScenario(state) {
  const checks = [
    [state.sprites === SCENARIO.sprites, `expected ${SCENARIO.sprites} sprites, got ${state.sprites}`],
    [state.textures === SCENARIO.textures, `expected ${SCENARIO.textures} textures, got ${state.textures}`],
    [state.audio_streams === SCENARIO.audio_streams, "audio stream count mismatch"],
    [Array.isArray(state.overlay_rect) && state.overlay_rect[2] >= 300 && state.overlay_rect[3] >= 300, "start target too small"],
  ];
  for (const [ok, message] of checks) if (!ok) throw new Error(`S2 scenario assertion failed: ${message}`);
}

async function runFpsScenario({ server, environment, repetitions, outDir }) {
  const results = [];
  for (let index = 0; index < repetitions; index += 1) {
    const session = await launchBrowser({ viewport: { width: 1280, height: 720 }, dpr: 1 });
    const tracked = await newTrackedPage(session.context, server.origin);
    const { page } = tracked;
    try {
      await page.bringToFront();
      await page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
      await waitForStart(page);
      const before = await page.evaluate(() => ({
        state: window.__s2State,
        audio: window.__s2AudioStates?.() ?? [],
        readyAt: window.__s2Probe?.readyAt,
        visibility: document.visibilityState,
        focused: document.hasFocus(),
        navigation: performance.getEntriesByType("navigation")[0]?.toJSON?.() ?? null,
      }));
      assertScenario(before.state);
      const visible = await isVisible(page);
      const firstShot = await page.screenshot({ path: path.join(outDir, `desktop-start-${index}.png`) });
      await page.mouse.click(640, 360);
      await waitForStarted(page);
      await page.waitForTimeout(SCENARIO.warmup_seconds * 1000);
      const secondShot = await page.screenshot({ path: path.join(outDir, `desktop-running-${index}.png`) });
      if (firstShot.length < 10000 || hashBytes(firstShot) === hashBytes(secondShot)) {
        throw new Error("Blank-canvas validity control failed before FPS sampling.");
      }
      const fps = await page.evaluate((ms) => window.__s2SampleFps(ms), SCENARIO.fps_seconds * 1000);
      const after = await page.evaluate(() => ({
        state: window.__s2State,
        audio: window.__s2AudioStates?.() ?? [],
        startedAt: window.__s2Probe?.startedAt,
        tapAt: window.__s2Probe?.tapAt,
        errors: window.__s2Probe?.errors ?? [],
        visibility: document.visibilityState,
        focused: document.hasFocus(),
      }));
      const sceneDrawn = sceneContentValid(after.state, SCENARIO);
      const invalidReason = !visible
        ? "page was not visible and focused"
        : after.visibility !== "visible" || !after.focused
          ? `page lost foreground during sampling (${after.visibility}, focused=${after.focused})`
        : !rendererOK(environment).ok
          ? rendererOK(environment).reason
          : fps.count === 0
            ? "zero frame samples"
            : !sceneDrawn
              ? "sprite layer not demonstrably rendered (draw calls/texture memory/counts)"
              : after.errors.length > 0
                ? `probe errors: ${after.errors.join("; ")}`
                : null;
      const run = {
        run: index,
        valid: invalidReason === null,
        invalidReason,
        visible,
        visibleAfter: after.visibility === "visible" && after.focused,
        loadToStartScreenMs: before.readyAt,
        tapToGameplayMs: tapLatency({ tapAt: after.tapAt, startedAt: after.startedAt }),
        audioBefore: before.audio,
        audioAfter: after.audio,
        fps,
        droppedRatio: fps.count ? fps.droppedOver20Ms / fps.count : null,
        stateAfter: after.state,
        sceneContentValid: sceneDrawn,
        probeErrors: after.errors,
        externalRequests: tracked.external,
        pageErrors: tracked.pageErrors,
        consoleErrors: tracked.consoleErrors,
        screenshots: [`desktop-start-${index}.png`, `desktop-running-${index}.png`],
        startScreenshotBytes: firstShot.length,
      };
      if (tracked.external.length > 0) run.valid = false, (run.invalidReason = "external request observed");
      if (tracked.pageErrors.length > 0) run.valid = false, (run.invalidReason = `page errors: ${tracked.pageErrors.join("; ")}`);
      results.push(run);
    } finally {
      await closeBrowser(session);
    }
  }
  return results;
}

async function runLoadProxyScenario({ server, outDir, repetitions }) {
  const results = [];
  for (let index = 0; index < repetitions; index += 1) {
    const session = await launchBrowser({ viewport: { width: 1280, height: 720 }, dpr: 1 });
    const tracked = await newTrackedPage(session.context, server.origin);
    const { page } = tracked;
    try {
      const cdp = await cdpSession(page);
      await throttleNetwork(cdp, { ...fourG });
      const requestStart = server.requests.length;
      await page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
      await waitForStart(page, 240000);
      const ready = await page.evaluate(() => ({
        readyAt: window.__s2Probe?.readyAt,
        state: window.__s2State,
        audio: window.__s2AudioStates?.() ?? [],
      }));
      assertScenario(ready.state);
      await page.mouse.click(640, 360);
      await waitForStarted(page);
      const started = await page.evaluate(() => ({
        startedAt: window.__s2Probe?.startedAt,
        tapAt: window.__s2Probe?.tapAt,
      }));
      const requests = server.requests.slice(requestStart);
      const transferredBytes = requests.reduce((sum, entry) => sum + entry.bytes, 0);
      results.push({
        run: index,
        valid: ready.readyAt !== null && ready.readyAt > 0 && started.tapAt !== undefined,
        loadToStartScreenMs: ready.readyAt,
        tapToGameplayMs: tapLatency({ tapAt: started.tapAt, startedAt: started.startedAt }),
        transferredBytes,
        requestCount: requests.length,
        compression: [...new Set(requests.map((entry) => entry.contentEncoding).filter(Boolean))],
        externalRequests: tracked.external,
        pageErrors: tracked.pageErrors,
        consoleErrors: tracked.consoleErrors,
        profile: fourG,
      });
    } finally {
      await closeBrowser(session);
    }
  }
  return results;
}

async function runLayoutScenario({ server, viewport, outDir }) {
  const session = await launchBrowser({
    viewport: { width: viewport.width, height: viewport.height },
    dpr: viewport.dpr,
    touch: true,
  });
  const tracked = await newTrackedPage(session.context, server.origin);
  const { page } = tracked;
  try {
    await page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
    await waitForStart(page);
    const before = await page.evaluate(() => ({ state: window.__s2State, probe: window.__s2Probe?.errors }));
    assertScenario(before.state);
    await page.screenshot({ path: path.join(outDir, `${viewport.name}-start.png`) });
    await page.touchscreen.tap(viewport.width / 2, viewport.height / 2);
    await waitForStarted(page);
    await page.screenshot({ path: path.join(outDir, `${viewport.name}-running.png`) });
    const after = await page.evaluate(() => ({
      state: window.__s2State,
      startedAt: window.__s2Probe?.startedAt,
      tapAt: window.__s2Probe?.tapAt,
      audio: window.__s2AudioStates?.() ?? [],
      probe: window.__s2Probe?.errors ?? [],
    }));
    const viewportLogical = after.state.viewport;
    const inside = (rect) => rect[0] >= 0 && rect[1] >= 0 && rect[0] + rect[2] <= viewportLogical[0] + 1 && rect[1] + rect[3] <= viewportLogical[1] + 1;
    const overlap = (a, b) => !(a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1]);
    return {
      viewport,
      started: after.state.started,
      startScreenRect: after.state.overlay_rect,
      hudRect: after.state.hud_rect,
      statusRect: after.state.status_rect,
      hudInsideViewport: inside(after.state.hud_rect),
      statusInsideViewport: inside(after.state.status_rect),
      hudStatusOverlap: overlap(after.state.hud_rect, after.state.status_rect),
      minTargetPx: after.state.min_target_px,
      tapToGameplayMs: tapLatency({ tapAt: after.tapAt, startedAt: after.startedAt }),
      audioAfter: after.audio,
      externalRequests: tracked.external,
      pageErrors: tracked.pageErrors,
      consoleErrors: tracked.consoleErrors,
      probeErrors: after.probe,
      screenshots: [`${viewport.name}-start.png`, `${viewport.name}-running.png`],
    };
  } finally {
    await closeBrowser(session);
  }
}

async function runRawAudioAndMemory({ server, outDir }) {
  const profileDir = path.join(outDir, "raw-profile");
  fs.rmSync(profileDir, { recursive: true, force: true });
  const raw = await launchRawCdp({ profileDir, width: 1280, height: 720, dpr: 1 });
  try {
    await raw.activate();
    const beforeProcs = processTreeWorkingSet(profileDir);
    await raw.navigate(`${server.origin}/`);
    await raw.waitFor("window.__s2State && window.__s2State.start_screen_ready", 240000);
    const beforeExpr =
      "JSON.stringify({state:window.__s2State,audio:window.__s2AudioStates?.()??[],readyAt:window.__s2Probe?.readyAt,visibility:document.visibilityState,focused:document.hasFocus(),renderer:(()=>{const c=document.createElement('canvas');const g=c.getContext('webgl2')||c.getContext('webgl');const e=g?.getExtension('WEBGL_debug_renderer_info');return g?(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'unavailable'):'no-webgl';})(),activation:navigator.userActivation?.hasBeenActive})";
    let before = JSON.parse(await raw.evaluate(beforeExpr));
    if (before.visibility !== "visible" || !before.focused) {
      await raw.activate();
      before = JSON.parse(await raw.evaluate(beforeExpr));
    }
    if (before.visibility !== "visible" || !before.focused) {
      throw new Error(
        `Raw audio/memory validity control failed: page visibility=${before.visibility}, focused=${before.focused}.`,
      );
    }
    assertScenario(before.state);
    await raw.screenshot(path.join(outDir, "raw-start.png"));
    await raw.click(640, 360);
    await raw.waitFor("window.__s2State && window.__s2State.started", 30000);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const after = JSON.parse(
      await raw.evaluate(
        "JSON.stringify({state:window.__s2State,audio:window.__s2AudioStates?.()??[],startedAt:window.__s2Probe?.startedAt,errors:window.__s2Probe?.errors??[],activation:navigator.userActivation?.hasBeenActive})",
      ),
    );
    await raw.screenshot(path.join(outDir, "raw-running.png"));
    await new Promise((resolve) => setTimeout(resolve, 9000));
    const afterProcs = processTreeWorkingSet(profileDir);
    const envJSON = JSON.parse(await raw.evaluate("JSON.stringify({userAgent:navigator.userAgent})"));
    return {
      audio: {
        audioBefore: before.audio,
        audioAfter: after.audio,
        activationBefore: before.activation,
        activationAfter: after.activation,
        gestureActivated: Boolean(after.activation) && !before.activation,
        contextStartedSuspended: before.audio.length === 1 && before.audio[0] === "suspended",
        contextRunningAfterTap: after.audio.length === 1 && after.audio[0] === "running",
        started: after.state.started,
        audioStarted: after.state.audio_started,
        startedAtMs: after.startedAt,
        visibility: before.visibility,
        focused: before.focused,
        foregroundValid: before.visibility === "visible" && before.focused === true,
        rawErrors: [...raw.errors, ...raw.consoleErrors, ...after.errors],
        screenshots: ["raw-start.png", "raw-running.png"],
      },
      memory: {
        before: beforeProcs,
        after: afterProcs,
        deltaBytes: beforeProcs.available && afterProcs.available ? afterProcs.bytes - beforeProcs.bytes : null,
        note: "visible, focused page; process-tree working set for a dedicated Chromium profile; includes browser overhead and excludes GPU/driver internals",
      },
      environment: envJSON,
      renderer: before.renderer,
    };
  } finally {
    await raw.close();
  }
}

export async function runS2({ run = null } = {}) {
  const current = run ?? openRun({ spike: "S2" });
  const outDir = current.dirFor("s2");
  const logs = current.dirFor("s2/logs");
  const shots = current.dirFor("s2/screenshots");
  const assetManifest = generateS2Assets();
  const exported = await exportSpikeWeb({
    projectDir: PROJECT,
    outDir: path.join(outDir, "build"),
    logDir: logs,
    label: "s2",
  });
  fs.copyFileSync(path.join(PROJECT, "probe.js"), path.join(exported.output, "probe.js"));
  exported.build = hashTree(exported.output);
  const server = await createStaticServer({ rootDir: exported.output, compress: true, cacheControl: "no-store" });
  try {
    const envSession = await launchBrowser({ viewport: { width: 1280, height: 720 }, dpr: 1 });
    let environment;
    try {
      const tracked = await newTrackedPage(envSession.context, server.origin);
      await tracked.page.goto(`${server.origin}/`, { waitUntil: "domcontentloaded", timeout: 240000 });
      await waitForStart(tracked.page);
      environment = await browserEnvironment(envSession, tracked.page);
      await closeBrowser(envSession);
    } catch (error) {
      await closeBrowser(envSession);
      throw error;
    }
    environment.os = current.environment().osRelease;
    const renderer = rendererOK(environment);
    const fpsRuns = await runFpsScenario({ server, environment, repetitions: 3, outDir: shots, logs });
    const loadRuns = await runLoadProxyScenario({ server, outDir: shots, repetitions: 3 });
    const layoutRuns = [];
    for (const viewport of SCENARIO.viewports.filter((item) => item.class === "layout-emulation")) {
      layoutRuns.push(await runLayoutScenario({ server, viewport, outDir: shots }));
    }
    const raw = await runRawAudioAndMemory({ server, outDir: shots });
    const validFps = fpsRuns.filter((item) => item.valid);
    const fpsSampleCount = validFps.reduce((sum, item) => sum + item.fps.count, 0);
    const worstP95 = validFps.length ? Math.max(...validFps.map((item) => item.fps.p95Ms)) : null;
    const worstDroppedRatio = validFps.length ? Math.max(...validFps.map((item) => item.droppedRatio)) : null;
    const meanFpsValues = validFps.map((item) => item.fps.meanFps);
    const worstMeanFps = meanFpsValues.length ? Math.min(...meanFpsValues) : null;
    const refreshHz = environment.observedRafHz;
    const pacingPass = validFps.length === 3 && worstP95 <= 20 && worstDroppedRatio <= 0.01;
    const fpsPass = pacingPass && worstMeanFps >= 59.5;
    const fpsStatus = !renderer.ok || validFps.length !== 3 ? "unknown" : fpsPass ? "pass" : "fail";
    const loadValues = loadRuns.filter((item) => item.valid).map((item) => item.loadToStartScreenMs);
    const desktopLayout = layoutRuns.find((item) => item.viewport.class !== "layout-emulation");
    const criteria = [
      makeCriterion({
        id: "S2-DESKTOP-FPS",
        target: "60 FPS desktop (mean >= 59.5 FPS; p95 frame interval <= 20 ms; frames >20 ms <= 1%)",
        value: { worstP95Ms: worstP95, worstDroppedRatio, worstMeanFps, meanFpsValues, observedRafHz: refreshHz, validRuns: validFps.length },
        kind: renderer.ok ? "measured" : "proxy",
        status: fpsStatus,
        samples: fpsSampleCount,
        deviceClass: "desktop-chromium",
        reason: !renderer.ok
          ? renderer.reason
          : fpsPass
            ? `Worst mean was ${worstMeanFps?.toFixed(2)} FPS with p95 ${worstP95?.toFixed(2)} ms.`
            : `Literal 60 FPS was not met: worst mean ${worstMeanFps?.toFixed(2)} FPS, p95 ${worstP95?.toFixed(2)} ms, dropped ratio ${worstDroppedRatio?.toFixed(4)}.`,
        limitation: "One Windows desktop and Chromium build only; observed rAF cadence is not an independent hardware-refresh measurement and no phone/tablet GPU was measured.",
      }),
      makeCriterion({
        id: "S2-DESKTOP-START",
        target: "first interactive start screen loads; first tap starts scene",
        value: {
          loadToStartScreenMs: fpsRuns.map((item) => item.loadToStartScreenMs),
          tapToGameplayMs: fpsRuns.map((item) => item.tapToGameplayMs),
        },
        kind: "measured",
        status: fpsRuns.every((item) => item.valid && item.tapToGameplayMs !== null) ? "pass" : "fail",
        samples: fpsRuns.length,
        reason: "Playwright mouse interaction reached start screen and gameplay in 3 runs.",
      }),
      makeCriterion({
        id: "S2-4G-LOAD",
        target: "<= 10 s to interactive start screen on a 4G connection",
        value: { loadMs: loadValues, profile: fourG, transferredBytes: loadRuns.map((item) => item.transferredBytes) },
        kind: "proxy",
        status: "unknown",
        samples: loadRuns.length,
        deviceClass: "real-network",
        reason: "Only CDP 4G-shaped network throttling on localhost HTTP/1.1 was measured; not a real 4G device/network.",
        limitation: "CDP proxy does not slow CPU/GPU or emulate TLS variability; real network and mobile remain unverified.",
      }),
      makeCriterion({
        id: "S2-AUDIO-FIRST-TAP",
        target: "audio is gated by one tap and functions after it",
        value: {
          suspendedBeforeTap: raw.audio.contextStartedSuspended,
          runningAfterTap: raw.audio.contextRunningAfterTap,
          audioPlayingAfterTap: raw.audio.audioStarted,
          foregroundValid: raw.audio.foregroundValid,
          gestureActivated: raw.audio.gestureActivated,
          errors: raw.audio.rawErrors,
        },
        kind: raw.audio.contextStartedSuspended && raw.audio.foregroundValid ? "measured" : "unverified",
        status:
          raw.audio.contextStartedSuspended && raw.audio.foregroundValid
            ? raw.audio.contextRunningAfterTap &&
              raw.audio.audioStarted &&
              raw.audio.gestureActivated &&
              raw.audio.rawErrors.length === 0
              ? "pass"
              : "fail"
            : "unknown",
        samples: 1,
        deviceClass: "desktop-chromium",
        reason:
          raw.audio.contextStartedSuspended && raw.audio.foregroundValid
            ? "Visible, focused raw Chromium started with a suspended AudioContext under the explicit activation policy; the first tap activated the page and started it."
            : "The raw Chromium baseline was hidden/unfocused or did not start suspended; gesture gating cannot be claimed.",
        limitation: "Context state is measured; audible output was not judged by a human and mobile audio is unverified.",
      }),
      makeCriterion({
        id: "S2-TOUCH-START",
        target: "single-finger tap starts the scene on phone/tablet layouts",
        value: layoutRuns.map((item) => ({ viewport: item.viewport.name, started: item.started, hudInside: item.hudInsideViewport, statusInside: item.statusInsideViewport, tapToGameplayMs: item.tapToGameplayMs, audioAfter: item.audioAfter })),
        kind: "emulated",
        status: "unknown",
        samples: layoutRuns.length,
        deviceClass: "mobile",
        reason: "Playwright touchscreen taps in resized desktop Chromium are an emulation, not phone/tablet hardware.",
        limitation: "No real mobile device or browser is available.",
      }),
      makeCriterion({
        id: "S2-LAYOUT",
        target: "UI is not obscured at tested layouts",
        value: layoutRuns.map((item) => ({
          viewport: item.viewport.name,
          hudInside: item.hudInsideViewport,
          statusInside: item.statusInsideViewport,
          overlap: item.hudStatusOverlap,
          minTargetPx: item.minTargetPx,
        })),
        kind: "emulated",
        status: "unknown",
        samples: layoutRuns.length,
        deviceClass: "mobile",
        reason: "Viewport resize and touch are emulated; screenshots are available for human review.",
        limitation: "Real device safe areas, notches, text scaling and performance are unverified.",
      }),
      makeCriterion({
        id: "S2-RAM",
        target: "RAM budget (numeric threshold not approved)",
        value: raw.memory,
        kind: "proxy",
        status: "unknown",
        samples: raw.memory.after.available ? 1 : 0,
        deviceClass: "desktop-chromium",
        reason: "Browser process-tree working set is a proxy, not app-private memory; no numeric budget is approved.",
        limitation: "Includes browser overhead; excludes GPU/driver memory; no mobile measurement.",
      }),
      makeCriterion({
        id: "S2-MOBILE-FPS",
        target: ">= 30 FPS on mid-range Android and older iPhone/iPad",
        value: null,
        kind: "unverified",
        status: "unknown",
        samples: 0,
        deviceClass: "mobile",
        reason: "No real Android or iOS hardware was available.",
      }),
      makeCriterion({
        id: "S2-MOBILE-LOAD",
        target: "<= 10 s on real 4G mobile devices",
        value: null,
        kind: "unverified",
        status: "unknown",
        samples: 0,
        deviceClass: "mobile",
        reason: "No real mobile device or cellular network was available.",
      }),
    ];
    const summary = {
      spike: "S2",
      runId: current.id,
      environment,
      rendererValid: renderer,
      scenario: SCENARIO,
      build: exported.build,
      godotVersion: exported.godotVersion,
      assets: assetManifest,
      fpsRuns,
      loadProxyRuns: loadRuns,
      layoutRuns,
      rawAudioAndMemory: raw,
      criteria,
      limitations: [
        "Synthetic workload and synthetic placeholder assets; not production art, audio, voice, text or effects.",
        "One Windows 11 desktop host and Playwright Chromium 161; no physical Android/iOS devices.",
        "CDP 4G profile is a network-only proxy; no mobile CPU/GPU slowdown.",
        "Memory is browser process-tree working set, not app-private memory or VRAM.",
        "AudioContext state proves unlocking, not audible sound quality.",
      ],
    };
    current.writeJson("s2/s2.json", summary);
    return { dir: outDir, result: summary };
  } finally {
    await server.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const runDir = parseRunArg();
    const run = openRun({ spike: "S2", runDir });
    const { dir, result } = await runS2({ run });
    console.log(`S2 evidence written: ${path.relative(ROOT, dir)}`);
    console.log(`Criteria: ${result.criteria.map((item) => `${item.id}=${item.status}`).join(", ")}`);
  } catch (error) {
    console.error(`S2 spike failed: ${error.stack ?? error.message}`);
    process.exitCode = 1;
  }
}
