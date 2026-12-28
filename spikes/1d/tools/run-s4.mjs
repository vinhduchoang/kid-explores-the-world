import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  closeBrowser,
  cdpSession,
  launchBrowser,
  newTrackedPage,
} from "./browser-session.mjs";
import { hashTree, makeCriterion, openRun, parseRunArg } from "./evidence.mjs";
import { exportSpikeWeb } from "./godot-web-export.mjs";
import { wrapPwa } from "./pwa-wrap.mjs";
import { createStaticServer } from "./static-server.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PROJECT = path.join(ROOT, "spikes", "1d", "s4-pwa");
const VIEWPORT = { width: 960, height: 540 };

async function waitReady(page, timeout = 120000) {
  await page.waitForFunction(() => window.__s4State && window.__s4State.ready === true, null, { timeout });
}

async function waitSaved(page, counter, backend, timeout = 15000) {
  const expectedStatus = backend === "userfs" ? "saved_pending_sync" : "saved";
  await page.waitForFunction(
    ({ expected, status }) => window.__s4State?.counter === expected && window.__s4State?.save_status === status,
    { expected: counter, status: expectedStatus },
    { timeout },
  );
}

async function state(page) {
  return page.evaluate(() => ({
    state: window.__s4State,
    pwa: window.__s4Pwa,
    controlled: Boolean(navigator.serviceWorker?.controller),
    events: window.__s4Events ?? [],
    persistRequest: undefined,
  }));
}

async function openApp(session, server, backend, { fault = null, initScript = null } = {}) {
  if (initScript) await session.context.addInitScript(initScript);
  const tracked = await newTrackedPage(session.context, server.origin);
  const query = new URLSearchParams({ backend });
  if (fault) query.set("fault", fault);
  await tracked.page.goto(`${server.origin}/index.html?${query}`, { waitUntil: "domcontentloaded", timeout: 240000 });
  await waitReady(tracked.page);
  return tracked;
}

async function waitPwaControlled(page) {
  await page.waitForFunction(() => window.__s4Pwa && (window.__s4Pwa.ready || window.__s4Pwa.error), null, { timeout: 30000 });
  let info = await page.evaluate(() => ({ ...window.__s4Pwa, controlled: Boolean(navigator.serviceWorker?.controller) }));
  if (info.error) throw new Error(`service worker registration failed: ${info.error}`);
  if (!info.controlled) {
    await page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
    await waitReady(page);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), null, { timeout: 30000 });
    info = await page.evaluate(() => ({ ...window.__s4Pwa, controlled: Boolean(navigator.serviceWorker?.controller) }));
  }
  return info;
}

async function cacheSnapshot(page) {
  return page.evaluate(async () => {
    const names = await caches.keys();
    const entries = {};
    for (const name of names) {
      const cache = await caches.open(name);
      entries[name] = (await cache.keys()).map((request) => new URL(request.url).pathname);
    }
    return entries;
  });
}

async function installability(page) {
  try {
    const cdp = await cdpSession(page);
    const response = await cdp.send("Page.getInstallabilityErrors");
    return { available: true, errors: response.installabilityErrors ?? [] };
  } catch (error) {
    return { available: false, error: String(error.message ?? error) };
  }
}

async function persistRequest(page) {
  const raw = await page.evaluate(() => window.__s4Bridge.persist());
  try {
    return JSON.parse(raw);
  } catch {
    return { ok: false, error: "could not parse persist response", raw };
  }
}

function assertClean(tracker, label) {
  if (tracker.external.length > 0) throw new Error(`${label}: external request observed`);
  if (tracker.pageErrors.length > 0) throw new Error(`${label}: page error ${tracker.pageErrors[0]}`);
  if (tracker.consoleErrors.length > 0) throw new Error(`${label}: console error ${tracker.consoleErrors[0]}`);
}

async function runPersistenceScenario({ server, backend, profileDir, outDir, label }) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const session = await launchBrowser({ profileDir, viewport: VIEWPORT });
  let tracked;
  try {
    tracked = await openApp(session, server, backend);
    assertClean(tracked, `${label}-initial`);
    const pwa = await waitPwaControlled(tracked.page);
    const initial = await state(tracked.page);
    const cached = await cacheSnapshot(tracked.page);
    const install = await installability(tracked.page);
    const persist = await persistRequest(tracked.page);
    await tracked.page.screenshot({ path: path.join(outDir, `${label}-initial.png`) });
    await tracked.page.mouse.click(480, 270);
    await waitSaved(tracked.page, 1, backend);
    if (backend === "userfs") await tracked.page.waitForTimeout(1000);
    const afterSave = await state(tracked.page);
    await tracked.page.screenshot({ path: path.join(outDir, `${label}-saved.png`) });
    await tracked.page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
    await waitReady(tracked.page);
    const afterReload = await state(tracked.page);
    assertClean(tracked, `${label}-reload`);

    await closeBrowser(session);
    session.closed = true;

    const restarted = await launchBrowser({ profileDir, viewport: VIEWPORT });
    try {
      const trackedRestart = await newTrackedPage(restarted.context, server.origin);
      await trackedRestart.page.goto(`${server.origin}/index.html?backend=${backend}`, { waitUntil: "domcontentloaded", timeout: 120000 });
      await waitReady(trackedRestart.page);
      const afterRestart = await state(trackedRestart.page);
      assertClean(trackedRestart, `${label}-restart`);
      return {
        backend,
        initial,
        pwa,
        cacheKeys: Object.keys(cached),
        cachedPaths: Object.values(cached).flat(),
        installability: install,
        persistRequest: persist,
        postSaveSettleMs: backend === "userfs" ? 1000 : 0,
        afterSave,
        afterReload,
        afterRestart,
        externalRequests: tracked.external,
        pageErrors: tracked.pageErrors,
        consoleErrors: tracked.consoleErrors,
      };
    } finally {
      await closeBrowser(restarted);
    }
  } finally {
    if (!session.closed) await closeBrowser(session);
  }
}

async function runSaveClearScenario({ server, backend, profileDir }) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const session = await launchBrowser({ profileDir, viewport: VIEWPORT });
  try {
    const tracked = await openApp(session, server, backend);
    await tracked.page.mouse.click(480, 270);
    await waitSaved(tracked.page, 1, backend);
    const cdp = await cdpSession(tracked.page);
    if (backend === "localstorage") {
      await tracked.page.evaluate(() => localStorage.removeItem("s4-save-v1"));
    } else {
      await cdp.send("Storage.clearDataForOrigin", { origin: server.origin, storageTypes: "indexeddb" });
    }
    await tracked.page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
    await waitReady(tracked.page);
    const after = await state(tracked.page);
    assertClean(tracked, `clear-save-${backend}`);
    return { backend, after, pageErrors: tracked.pageErrors, externalRequests: tracked.external };
  } finally {
    await closeBrowser(session);
  }
}

async function runPendingReloadScenario({ server, backend, profileDir }) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const session = await launchBrowser({ profileDir, viewport: VIEWPORT });
  try {
    const tracked = await openApp(session, server, backend);
    await tracked.page.mouse.click(480, 270);
    const expectedStatus = backend === "userfs" ? "saved_pending_sync" : "saved";
    await tracked.page.waitForFunction(
      (status) => window.__s4State?.counter === 1 && window.__s4State?.save_status === status,
      expectedStatus,
      { timeout: 15000 },
    );
    const immediate = await state(tracked.page);
    await tracked.page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
    await waitReady(tracked.page);
    const after = await state(tracked.page);
    assertClean(tracked, `pending-${backend}`);
    return {
      backend,
      stateSeenBeforeReload: immediate.state,
      survived: after.state.counter === 1,
      afterReload: after.state,
      pageErrors: tracked.pageErrors,
      externalRequests: tracked.external,
    };
  } finally {
    await closeBrowser(session);
  }
}

async function runDeniedScenario({ server, backend, fault, profileDir, initScript = null }) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const session = await launchBrowser({ profileDir, viewport: VIEWPORT });
  try {
    const tracked = await openApp(session, server, backend, { fault, initScript });
    await tracked.page.mouse.click(480, 270);
    await tracked.page.waitForFunction(() => window.__s4State?.counter === 1, null, { timeout: 15000 });
    await tracked.page.waitForFunction(() => window.__s4State?.save_status === "not_saved", null, { timeout: 15000 });
    const after = await state(tracked.page);
    return {
      backend,
      injectedFault: fault ?? "browser storage API throws on setItem",
      counterIncremented: after.state.counter === 1,
      saveStatus: after.state.save_status,
      notShownAsSaved: after.state.save_status !== "saved",
      pageErrors: tracked.pageErrors,
      consoleErrors: tracked.consoleErrors,
      externalRequests: tracked.external,
      usedInjection: Boolean(fault) || backend === "localstorage",
    };
  } finally {
    await closeBrowser(session);
  }
}

async function runOfflineAndFullClearScenario({ buildDir, backend, profileDir, outDir }) {
  fs.rmSync(profileDir, { recursive: true, force: true });
  const server = await createStaticServer({ rootDir: buildDir, compress: true });
  const session = await launchBrowser({ profileDir, viewport: VIEWPORT });
  try {
    const tracked = await openApp(session, server, backend);
    const page = tracked.page;
    await waitPwaControlled(page);
    await page.mouse.click(480, 270);
    await waitSaved(page, 1, backend);
    await server.close();
    let serverReachable = true;
    try {
      await fetch(`${server.origin}/`, { signal: AbortSignal.timeout(2000) });
    } catch {
      serverReachable = false;
    }
    if (serverReachable) throw new Error("Offline validity control failed: server is still reachable.");
    await session.context.setOffline(true);
    const response = await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    await waitReady(page);
    const offline = await state(page);
    await page.screenshot({ path: path.join(outDir, "offline-reload.png") });
    assertClean(tracked, "offline-reload");
    const offlineDiagnosticsClean =
      tracked.external.length === 0 && tracked.pageErrors.length === 0 && tracked.consoleErrors.length === 0;
    const cdp = await cdpSession(page);
    let fullClear;
    try {
      await cdp.send("Storage.clearDataForOrigin", { origin: server.origin, storageTypes: "all" });
      await page.reload({ waitUntil: "domcontentloaded", timeout: 12000 });
      await waitReady(page, 12000);
      fullClear = { offlineAfterClear: true, note: "page loaded after clear; inspect whether it came from memory or cache" };
    } catch (error) {
      fullClear = { offlineAfterClear: false, error: String(error.message ?? error).split("\n")[0] };
    }
    return {
      backend,
      serverProvenUnreachable: !serverReachable,
      reloadFromServiceWorker: Boolean(response?.fromServiceWorker()),
      offlineState: offline.state,
      offlinePwa: offline.pwa,
      offlineDiagnosticsClean,
      fullSiteClear: fullClear,
      pageErrorsBeforeFullClear: tracked.pageErrors,
      consoleErrorsBeforeFullClear: tracked.consoleErrors,
      externalRequests: tracked.external,
    };
  } finally {
    await closeBrowser(session);
    await server.close().catch(() => {});
  }
}

function requirementList(wrapper, buildFiles) {
  return wrapper.files.map((item) => item.file).filter((file) => file !== "sw.js");
}

export async function runS4({ run = null } = {}) {
  const current = run ?? openRun({ spike: "S4" });
  const outDir = current.dirFor("s4");
  const logs = current.dirFor("s4/logs");
  const shots = current.dirFor("s4/screenshots");
  const profiles = current.dirFor("s4/profiles");
  const exported = await exportSpikeWeb({
    projectDir: PROJECT,
    outDir: path.join(outDir, "build"),
    logDir: logs,
    label: "s4",
  });
  const wrapper = wrapPwa(exported.output);
  const servedBuild = hashTree(exported.output);
  const buildFiles = wrapper.files.map((item) => item.file);
  const server = await createStaticServer({ rootDir: exported.output, compress: true });
  let persistence;
  let localClear;
  let userClear;
  let pending;
  let deniedLocal;
  let deniedUser;
  let offline;
  try {
    persistence = {};
    for (const backend of ["localstorage", "userfs"]) {
      persistence[backend] = await runPersistenceScenario({
        server,
        backend,
        profileDir: path.join(profiles, `persist-${backend}`),
        outDir: shots,
        label: `persist-${backend}`,
      });
    }
    localClear = await runSaveClearScenario({
      server,
      backend: "localstorage",
      profileDir: path.join(profiles, "clear-localstorage"),
    });
    userClear = await runSaveClearScenario({
      server,
      backend: "userfs",
      profileDir: path.join(profiles, "clear-userfs"),
    });
    pending = {};
    for (const backend of ["localstorage", "userfs"]) {
      pending[backend] = await runPendingReloadScenario({
        server,
        backend,
        profileDir: path.join(profiles, `pending-${backend}`),
      });
    }
    deniedLocal = await runDeniedScenario({
      server,
      backend: "localstorage",
      profileDir: path.join(profiles, "denied-localstorage"),
      initScript: () => {
        Storage.prototype.setItem = function () {
          throw new DOMException("S4 injected storage denial", "QuotaExceededError");
        };
      },
    });
    deniedUser = await runDeniedScenario({
      server,
      backend: "userfs",
      fault: "deny-userfs-write",
      profileDir: path.join(profiles, "denied-userfs"),
    });
  } finally {
    await server.close();
  }
  offline = await runOfflineAndFullClearScenario({
    buildDir: exported.output,
    backend: "localstorage",
    profileDir: path.join(profiles, "offline-localstorage"),
    outDir: shots,
  });

  const expectedPaths = requirementList(wrapper, buildFiles).map((file) => `/${file}`);
  const cachedLocal = persistence.localstorage.cachedPaths;
  const cachedUser = persistence.userfs.cachedPaths;
  const missingLocal = expectedPaths.filter((item) => !cachedLocal.includes(item));
  const missingUser = expectedPaths.filter((item) => !cachedUser.includes(item));
  const persisted = (entry) =>
    entry.afterReload.state.counter === 1 && entry.afterRestart.state.counter === 1;
  const localPersistPass = persisted(persistence.localstorage);
  const userPersistPass = persisted(persistence.userfs);
  const diagnostics = [persistence.localstorage.installability, persistence.userfs.installability];
  const installAvailable = diagnostics.some((item) => item.available);
  const installErrors = diagnostics.flatMap((item) => item.errors ?? []);

  const criteria = [
    makeCriterion({
      id: "S4-OFFLINE-RELOAD",
      target: "first load online, then reload offline from the service worker",
      value: {
        serverProvenUnreachable: offline.serverProvenUnreachable,
        reloadFromServiceWorker: offline.reloadFromServiceWorker,
        counterRestored: offline.offlineState.counter,
        diagnosticsClean: offline.offlineDiagnosticsClean,
      },
      kind: "measured",
      status:
        offline.serverProvenUnreachable &&
        offline.reloadFromServiceWorker &&
        offline.offlineState.counter === 1 &&
        offline.offlineDiagnosticsClean
          ? "pass"
          : "fail",
      samples: 1,
      deviceClass: "desktop-chromium",
      reason: "Local server was stopped and proven unreachable, browser offline mode was enabled, and the controlled page reloaded from the worker.",
      limitation: "Browser-tab offline in Chromium only; installed PWA launch and iOS/Safari offline are unverified.",
    }),
    makeCriterion({
      id: "S4-LOCALSTORAGE-PERSIST",
      target: "save/restore across reload and browser reopen",
      value: {
        afterReload: persistence.localstorage.afterReload.state.counter,
        afterRestart: persistence.localstorage.afterRestart.state.counter,
      },
      kind: "measured",
      status: localPersistPass ? "pass" : "fail",
      samples: 2,
      deviceClass: "desktop-chromium",
      reason: "localStorage commit was followed by reload and a persistent-profile browser restart.",
      limitation: "Chromium desktop only; backgrounding/OS suspension was not exercised; no real eviction, quota pressure or iOS Safari.",
    }),
    makeCriterion({
      id: "S4-USERFS-PERSIST",
      target: "Godot user:// save restores across reload and browser reopen",
      value: {
        afterReload: persistence.userfs.afterReload.state.counter,
        afterRestart: persistence.userfs.afterRestart.state.counter,
        confirmation: persistence.userfs.afterSave.state.confirmation,
      },
      kind: "measured",
      status: userPersistPass ? "pass" : "fail",
      samples: 2,
      deviceClass: "desktop-chromium",
      reason: "The user:// file was closed and read back and given a 1 s post-save dwell; reload and reopen restored the counter in this Chromium profile.",
      limitation: "Chromium desktop only; backgrounding/OS suspension was not exercised; user:// durability is asynchronous browser storage and was not tested under iOS eviction or quota pressure. Immediate reload without dwell is reported separately.",
    }),
    makeCriterion({
      id: "S4-PENDING-RELOAD",
      target: "an immediate reload after mutation never claims unconfirmed user:// data is saved; pending loss is reported",
      value: {
        localstorage: {
          survived: pending.localstorage.survived,
          saveStatusBeforeReload: pending.localstorage.stateSeenBeforeReload.save_status,
          afterReloadCounter: pending.localstorage.afterReload.counter,
        },
        userfs: {
          survived: pending.userfs.survived,
          saveStatusBeforeReload: pending.userfs.stateSeenBeforeReload.save_status,
          afterReloadCounter: pending.userfs.afterReload.counter,
          afterReloadStatus: pending.userfs.afterReload.save_status,
        },
      },
      kind: "measured",
      status:
        pending.localstorage.survived === true &&
        pending.localstorage.stateSeenBeforeReload.save_status === "saved" &&
        pending.userfs.stateSeenBeforeReload.save_status === "saved_pending_sync" &&
        (pending.userfs.survived
          ? pending.userfs.afterReload.save_status === "saved_restored"
          : pending.userfs.afterReload.save_status === "new")
          ? "pass"
          : "fail",
      samples: 2,
      deviceClass: "desktop-chromium",
      reason:
        "localStorage survived an immediate reload after its synchronous commit; user:// was labelled saved_pending_sync rather than saved, and its immediate-reload outcome is recorded explicitly.",
      limitation:
        "An immediate reload after user:// write can lose the value while browser storage sync is pending; this is a known save-latency limitation, not a durability pass.",
    }),
    makeCriterion({
      id: "S4-DENIED-LOCALSTORAGE",
      target: "rejected storage write keeps the app usable and never shows saved",
      value: {
        counterIncremented: deniedLocal.counterIncremented,
        saveStatus: deniedLocal.saveStatus,
        notShownAsSaved: deniedLocal.notShownAsSaved,
      },
      kind: "measured",
      status: deniedLocal.counterIncremented && deniedLocal.saveStatus === "not_saved" && deniedLocal.notShownAsSaved && deniedLocal.pageErrors.length === 0 ? "pass" : "fail",
      samples: 1,
      deviceClass: "desktop-chromium",
      reason: "Storage.prototype.setItem threw QuotaExceededError before app boot; the app incremented in memory and reported not_saved without an uncaught error.",
      limitation: "Fault injection does not reproduce Safari private mode or browser-blocked-storage policy.",
    }),
    makeCriterion({
      id: "S4-DENIED-USERFS",
      target: "a rejected user:// write keeps the app usable and never shows saved",
      value: {
        counterIncremented: deniedUser.counterIncremented,
        saveStatus: deniedUser.saveStatus,
        notShownAsSaved: deniedUser.notShownAsSaved,
        injection: "spike-only app fault flag, not browser IndexedDB denial",
      },
      kind: "emulated",
      status: "unknown",
      samples: 1,
      deviceClass: "desktop-chromium",
      reason: "Only an app-level write-failure path was injected; a real IndexedDB denial that still boots the Godot runtime was not established.",
      limitation: "Do not use as evidence that Godot user:// fallback works under blocked IndexedDB.",
    }),
    makeCriterion({
      id: "S4-CLEARED-SAVE",
      target: "cleared save data reloads to a safe default without crashing",
      value: {
        localstorage: { counter: localClear.after.state.counter, status: localClear.after.state.save_status },
        userfs: { counter: userClear.after.state.counter, status: userClear.after.state.save_status },
      },
      kind: "measured",
      status:
        localClear.after.state.counter === 0 &&
        userClear.after.state.counter === 0 &&
        localClear.pageErrors.length === 0 &&
        userClear.pageErrors.length === 0
          ? "pass"
          : "fail",
      samples: 2,
      deviceClass: "desktop-chromium",
      reason: "Removing the save key or IndexedDB data while leaving the worker cache in place reloaded a clean zero state without an uncaught error.",
      limitation: "Progress is unrecoverable after cleared save data; a full site-data clear also removes offline capability.",
    }),
    makeCriterion({
      id: "S4-FULL-SITE-CLEAR",
      target: "clearing all site data removes offline capability too (recorded limitation, not a save pass)",
      value: offline.fullSiteClear,
      kind: "measured",
      status: "unknown",
      samples: 1,
      deviceClass: "desktop-chromium",
      reason: "A full origin clear is destructive; the expected loss of offline reload is recorded rather than treated as retained progress.",
      limitation: "No client-side scheme can retain save data when all origin storage is erased.",
    }),
    makeCriterion({
      id: "S4-INSTALLABILITY-DIAGNOSTIC",
      target: "Chromium exposes no installability blocker for the throwaway manifest/worker",
      value: { available: installAvailable, diagnostics, missingPrecacheLocal: missingLocal, missingPrecacheUser: missingUser },
      kind: installAvailable && installErrors.length === 0 && missingLocal.length === 0 && missingUser.length === 0 ? "measured" : "proxy",
      status: installAvailable && installErrors.length === 0 && missingLocal.length === 0 && missingUser.length === 0 ? "pass" : "unknown",
      samples: 2,
      deviceClass: "desktop-chromium",
      reason: installAvailable
        ? "Chromium diagnostics returned no errors and every build file was present in the worker cache."
        : "Chromium installability diagnostic API was unavailable in this run.",
      limitation: "Diagnostics are not an install or Home Screen launch; real installation is unverified.",
    }),
    makeCriterion({
      id: "S4-IOS-STORAGE",
      target: "iOS Safari storage eviction and Home Screen persistence",
      value: null,
      kind: "unverified",
      status: "unknown",
      samples: 0,
      deviceClass: "ios",
      reason: "No iOS/Safari hardware or simulator was available.",
    }),
    makeCriterion({
      id: "S4-HOME-SCREEN",
      target: "install to Home Screen and launch offline as an installed app",
      value: null,
      kind: "unverified",
      status: "unknown",
      samples: 0,
      deviceClass: "ios",
      reason: "No real device install or installed-app launch was performed.",
    }),
  ];

  const summary = {
    spike: "S4",
    runId: current.id,
    environment: current.environment({ viewport: VIEWPORT }),
    build: servedBuild,
    godotVersion: exported.godotVersion,
    pwa: { version: wrapper.version, manifest: wrapper.manifest, precache: wrapper.precache, buildFiles },
    persistence,
    clearSave: { localstorage: localClear, userfs: userClear },
    pendingReload: pending,
    denied: { localstorage: deniedLocal, userfs: deniedUser },
    offline,
    criteria,
    limitations: [
      "Chromium 161 on Windows 11 only; no Android, iOS Safari, installed PWA launch or Home Screen test.",
      "Backgrounding/OS suspension/freeze lifecycle was not exercised; only reload and browser-restart persistence are claimed.",
      "localStorage and user:// both rely on browser origin storage; they are alternatives, not independent backups.",
      "Complete site-data clearing removes both save and offline cache; progress is then unrecoverable.",
      "Installability diagnostics are not real installation.",
    ],
  };
  current.writeJson("s4/s4.json", summary);
  return { dir: outDir, result: summary };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const runDir = parseRunArg();
    const run = openRun({ spike: "S4", runDir });
    const { dir, result } = await runS4({ run });
    console.log(`S4 evidence written: ${path.relative(ROOT, dir)}`);
    console.log(`Criteria: ${result.criteria.map((item) => `${item.id}=${item.status}`).join(", ")}`);
  } catch (error) {
    console.error(`S4 spike failed: ${error.stack ?? error.message}`);
    process.exitCode = 1;
  }
}
