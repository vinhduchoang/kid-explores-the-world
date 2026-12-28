import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT_DIR, ensureDir, writeJsonFile } from "../../../scripts/lib/godot-cli.mjs";
import { sanitizeText } from "./evidence.mjs";

function sanitizeValue(value) {
  if (typeof value === "string") return sanitizeText(value);
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeValue(item)]));
  }
  return value;
}

function pickFpsRun(run) {
  return {
    run: run.run,
    valid: run.valid,
    invalidReason: run.invalidReason,
    loadToStartScreenMs: run.loadToStartScreenMs,
    tapToGameplayMs: run.tapToGameplayMs,
    visible: run.visible,
    visibleAfter: run.visibleAfter,
    audioBefore: run.audioBefore,
    audioAfter: run.audioAfter,
    fps: run.fps,
    droppedRatio: run.droppedRatio,
    sceneContentValid: run.sceneContentValid,
    drawCalls: run.stateAfter?.draw_calls,
    textureMemoryBytes: run.stateAfter?.texture_mem_bytes,
    sprites: run.stateAfter?.sprites,
    textures: run.stateAfter?.textures,
    frame: run.stateAfter?.frame,
    probeErrors: run.probeErrors,
    externalRequests: run.externalRequests,
    pageErrors: run.pageErrors,
    consoleErrors: run.consoleErrors,
    screenshots: run.screenshots,
  };
}

function pickLoadRun(run) {
  return {
    run: run.run,
    valid: run.valid,
    loadToStartScreenMs: run.loadToStartScreenMs,
    tapToGameplayMs: run.tapToGameplayMs,
    transferredBytes: run.transferredBytes,
    requestCount: run.requestCount,
    compression: run.compression,
    profile: run.profile,
    externalRequests: run.externalRequests,
    pageErrors: run.pageErrors,
    consoleErrors: run.consoleErrors,
  };
}

function pickLayout(run) {
  return {
    viewport: run.viewport,
    started: run.started,
    startScreenRect: run.startScreenRect,
    hudRect: run.hudRect,
    statusRect: run.statusRect,
    hudInsideViewport: run.hudInsideViewport,
    statusInsideViewport: run.statusInsideViewport,
    hudStatusOverlap: run.hudStatusOverlap,
    minTargetPx: run.minTargetPx,
    tapToGameplayMs: run.tapToGameplayMs,
    audioAfter: run.audioAfter,
    externalRequests: run.externalRequests,
    pageErrors: run.pageErrors,
    consoleErrors: run.consoleErrors,
    probeErrors: run.probeErrors,
    screenshots: run.screenshots,
  };
}

function curateS2(raw) {
  return {
    spike: "S2",
    runId: raw.runId,
    environment: raw.environment,
    build: raw.build,
    godotVersion: raw.godotVersion,
    scenario: raw.scenario,
    assets: raw.assets,
    rendererValid: raw.rendererValid,
    fpsRuns: raw.fpsRuns.map(pickFpsRun),
    loadProxyRuns: raw.loadProxyRuns.map(pickLoadRun),
    layoutRuns: raw.layoutRuns.map(pickLayout),
    rawAudioAndMemory: {
      audio: raw.rawAudioAndMemory.audio,
      memory: raw.rawAudioAndMemory.memory,
      renderer: raw.rawAudioAndMemory.renderer,
      environment: raw.rawAudioAndMemory.environment,
    },
    criteria: raw.criteria,
    limitations: raw.limitations,
  };
}

function pickWebPass(pass) {
  return {
    label: pass.label,
    cpuThrottleRate: pass.cpuThrottleRate,
    result: pass.result,
    externalRequests: pass.externalRequests,
    pageErrors: pass.pageErrors,
    consoleErrors: pass.consoleErrors,
  };
}

function curateS3(raw) {
  return {
    spike: "S3",
    runId: raw.runId,
    environment: raw.environment,
    build: raw.build,
    godotVersion: raw.godotVersion,
    nativeHeadless: raw.nativeHeadless,
    validationSelftest: raw.validationSelftest,
    webPasses: raw.webPasses.map(pickWebPass),
    comparison: raw.comparison,
    criteria: raw.criteria,
    limitations: raw.limitations,
  };
}

function pickState(state) {
  if (!state) return null;
  return {
    backend: state.backend,
    counter: state.counter,
    save_status: state.save_status,
    save_detail: state.save_detail,
    loaded_status: state.loaded_status,
    confirmation: state.confirmation,
    ready: state.ready,
  };
}

function pickPersistence(entry) {
  return {
    backend: entry.backend,
    initial: { state: pickState(entry.initial.state), pwa: entry.initial.pwa },
    pwa: entry.pwa,
    cacheKeys: entry.cacheKeys,
    cachedPaths: entry.cachedPaths,
    installability: entry.installability,
    persistRequest: entry.persistRequest,
    postSaveSettleMs: entry.postSaveSettleMs,
    afterSave: { state: pickState(entry.afterSave.state) },
    afterReload: { state: pickState(entry.afterReload.state) },
    afterRestart: { state: pickState(entry.afterRestart.state) },
    externalRequests: entry.externalRequests,
    pageErrors: entry.pageErrors,
    consoleErrors: entry.consoleErrors,
  };
}

function curateS4(raw) {
  return {
    spike: "S4",
    runId: raw.runId,
    environment: raw.environment,
    build: raw.build,
    godotVersion: raw.godotVersion,
    pwa: raw.pwa,
    persistence: Object.fromEntries(
      Object.entries(raw.persistence).map(([key, entry]) => [key, pickPersistence(entry)]),
    ),
    clearSave: {
      localstorage: { after: pickState(raw.clearSave.localstorage.after.state), pageErrors: raw.clearSave.localstorage.pageErrors, externalRequests: raw.clearSave.localstorage.externalRequests },
      userfs: { after: pickState(raw.clearSave.userfs.after.state), pageErrors: raw.clearSave.userfs.pageErrors, externalRequests: raw.clearSave.userfs.externalRequests },
    },
    pendingReload: raw.pendingReload,
    denied: raw.denied,
    offline: {
      backend: raw.offline.backend,
      serverProvenUnreachable: raw.offline.serverProvenUnreachable,
      reloadFromServiceWorker: raw.offline.reloadFromServiceWorker,
      offlineState: pickState(raw.offline.offlineState),
      offlinePwa: raw.offline.offlinePwa,
      offlineDiagnosticsClean: raw.offline.offlineDiagnosticsClean,
      fullSiteClear: raw.offline.fullSiteClear,
      pageErrorsBeforeFullClear: raw.offline.pageErrorsBeforeFullClear,
      consoleErrorsBeforeFullClear: raw.offline.consoleErrorsBeforeFullClear,
      externalRequests: raw.offline.externalRequests,
    },
    criteria: raw.criteria,
    limitations: raw.limitations,
  };
}

export function curateEvidence({ runDir, outDir = path.join(ROOT_DIR, "docs", "gate-records", "evidence", "G4a") }) {
  const run = path.resolve(runDir);
  const target = path.resolve(outDir);
  ensureDir(target);
  ensureDir(path.join(target, "screenshots"));
  const s2 = JSON.parse(fs.readFileSync(path.join(run, "s2", "s2.json"), "utf8"));
  const s3 = JSON.parse(fs.readFileSync(path.join(run, "s3", "s3.json"), "utf8"));
  const s4 = JSON.parse(fs.readFileSync(path.join(run, "s4", "s4.json"), "utf8"));
  const curated = {
    s2: sanitizeValue(curateS2(s2)),
    s3: sanitizeValue(curateS3(s3)),
    s4: sanitizeValue(curateS4(s4)),
  };
  writeJsonFile(path.join(target, "s2.json"), curated.s2);
  writeJsonFile(path.join(target, "s3.json"), curated.s3);
  writeJsonFile(path.join(target, "s4.json"), curated.s4);
  const shots = [
    ["s2/screenshots/desktop-running-0.png", "screenshots/s2-desktop-running.png"],
    ["s2/screenshots/phone-start.png", "screenshots/s2-phone-start.png"],
    ["s2/screenshots/tablet-start.png", "screenshots/s2-tablet-start.png"],
    ["s4/screenshots/offline-reload.png", "screenshots/s4-offline-reload.png"],
  ];
  const copied = [];
  for (const [from, to] of shots) {
    const source = path.join(run, from);
    if (!fs.existsSync(source)) {
      throw new Error(`Required evidence screenshot is missing: ${from}`);
    }
    fs.copyFileSync(source, path.join(target, to));
    copied.push({ file: to, bytes: fs.statSync(source).size });
  }
  const isolationSource = path.join(ROOT_DIR, "artifacts", "spikes", "1d", "release-isolation.json");
  if (fs.existsSync(isolationSource)) {
    const isolation = sanitizeValue(JSON.parse(fs.readFileSync(isolationSource, "utf8")));
    writeJsonFile(path.join(target, "release-isolation.json"), isolation);
  }
  const criteria = [
    ...curated.s2.criteria.map((item) => ({ ...item, spike: "S2" })),
    ...curated.s3.criteria.map((item) => ({ ...item, spike: "S3" })),
    ...curated.s4.criteria.map((item) => ({ ...item, spike: "S4" })),
  ];
  writeJsonFile(path.join(target, "criteria-index.json"), {
    runId: path.basename(run),
    curatedAt: new Date().toISOString(),
    noGateDecision: true,
    criteria,
  });
  return { runId: path.basename(run), outDir: target, copied, criteria: criteria.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = process.argv.indexOf("--run");
  if (index < 0) {
    console.error("Usage: node spikes/1d/tools/curate-evidence.mjs --run <run-dir>");
    process.exit(1);
  }
  const result = curateEvidence({ runDir: process.argv[index + 1] });
  console.log(`Curated ${result.criteria} criteria and ${result.copied.length} screenshots into ${path.relative(ROOT_DIR, result.outDir)}`);
}
