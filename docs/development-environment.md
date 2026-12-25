---
id: DEV-ENV
title: "Development Environment — Pinned Toolchain and S0a Bootstrap"
status: approved
version: 2
owner: engineering
last_updated: 2026-12-25
---

# Development Environment

> Scope: **Phase 1B / S0a environment bootstrap only**. This document describes the pinned toolchain, setup, sample checks, and known limitations. It is not the S0b verification harness (`docs/testing/verification-harness.md`). Approved at gate G2 (2026-12-25).

## 1. Pinned versions

| Component | Pin | Role | License |
|---|---|---|---|
| Godot Engine, standard build (not .NET/mono) | **4.7.2-stable** | Editor, headless test runtime, web export | MIT |
| GUT | **9.7.1** | Headless GDScript test runner, vendored in `addons/gut/` | MIT; bundled fonts under SIL OFL 1.1 |
| Node.js | **22.22.2** | Runs local scripts and Playwright | MIT |
| npm | **10.9.7** | Dependency installation and lockfile | Artistic-2.0 |
| `@playwright/test` | **1.66.1** | Browser smoke test | Apache-2.0 |
| Playwright-managed Chromium (Chrome for Testing) | **161.0.8219.4**, Playwright revision **1260** | Headless browser for the web smoke | BSD-3-Clause and bundled third-party licenses |
| Project placeholder icon `icon.svg` | Repository original | App icon / hidden boot image | CC0-1.0 |

**Why Godot 4.7.2:** it is the newest stable release with a documented test-runner pairing in this repository (GUT 9.7.1 on 4.7.2). Godot 4.8-stable was released later (2026-12-10) and GUT 9.7.1 predates it; upgrading is a separate change that must revalidate GUT, web export, and the browser smoke before the pin changes.

**Exact version string:** `godot --version` MUST start with `4.7.2.stable.official`. The official build tested here printed `4.7.2.stable.official.ed1daf0bf`.

## 2. Prerequisites

- Windows 11 is the tested host in S0a. The Node scripts use built-ins and `GODOT_BIN`; Linux and macOS are expected to work with the corresponding Godot build but were not exercised in S0a.
- Node.js 22.22.2 and npm 10.9.7 (Node >=22 is required by `package.json`).
- Godot 4.7.2-stable standard binary and the matching **4.7.2.stable** export templates.
- About 4 GB free disk: export templates ~2 GB, Playwright browsers ~1 GB, engine and packages ~0.3 GB, plus temporary space for archive download/extraction.
- No paid account, service, API key, or asset is required.

The Godot binary and export templates are machine prerequisites, not repository files. `npm run check` does not download them.

## 3. Install Godot and export templates

### 3.1 Download and verify

Official release page: <https://github.com/godotengine/godot/releases/tag/4.7.2-stable>

| File | Official URL | SHA-512 |
|---|---|---|
| Windows editor binary | <https://github.com/godotengine/godot/releases/download/4.7.2-stable/Godot_v4.7.2-stable_win64.exe.zip> | `83decd58fdf67b9d657958a1ae6bf1929c20785315a81effe245874cdc57acb709bf868e00778a96984338c1b29dafdb453c6847747694621c6ecf5da2259993` |
| Export templates | <https://github.com/godotengine/godot/releases/download/4.7.2-stable/Godot_v4.7.2-stable_export_templates.tpz> | `ca4d71c4d7b81dfc15d1a98baa07534aa95b03fdda78a0075b06672e1648d2e5f40980c9adc28d23e1b92e732ee7bf3461997aa804af74ec2fcd7a93ccb84079` |

The digests match `SHA512-SUMS.txt` in the same release. Verify before extracting, for example in Git Bash:

```bash
printf '%s  %s\n' \
  '83decd58fdf67b9d657958a1ae6bf1929c20785315a81effe245874cdc57acb709bf868e00778a96984338c1b29dafdb453c6847747694621c6ecf5da2259993' \
  'Godot_v4.7.2-stable_win64.exe.zip' | sha512sum -c -
```

In PowerShell, compare `(Get-FileHash .\Godot_v4.7.2-stable_win64.exe.zip -Algorithm SHA512).Hash.ToLower()` with the table value.

Extract the editor zip to any non-repository tool directory, for example `C:\tools\godot\4.7.2\`. On Windows use `Godot_v4.7.2-stable_win64_console.exe` as `GODOT_BIN`: it is the console wrapper that lets the scripts capture Godot output. The main `Godot_v4.7.2-stable_win64.exe` is the GUI executable.

### 3.2 Install export templates

Either install the `.tpz` through the Godot editor (**Editor → Manage Export Templates → Install from File**) or extract it manually so that the final directory contains `version.txt` with `4.7.2.stable` and the `web_nothreads_*.zip` files.

PowerShell:

```powershell
$tmp = Join-Path $env:TEMP "godot-4.7.2-templates"
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $tmp | Out-Null
tar -xf "$env:USERPROFILE\Downloads\Godot_v4.7.2-stable_export_templates.tpz" -C $tmp
$dest = Join-Path $env:APPDATA "Godot\export_templates"
New-Item -ItemType Directory -Force $dest | Out-Null
Remove-Item -Recurse -Force (Join-Path $dest "4.7.2.stable") -ErrorAction SilentlyContinue
Move-Item (Join-Path $tmp "templates") (Join-Path $dest "4.7.2.stable")
Get-Content (Join-Path $dest "4.7.2.stable\version.txt")
```

Git Bash:

```bash
tmp="$(mktemp -d)"
unzip -q "$HOME/Downloads/Godot_v4.7.2-stable_export_templates.tpz" -d "$tmp"
mkdir -p "$APPDATA/Godot/export_templates"
rm -rf "$APPDATA/Godot/export_templates/4.7.2.stable"
mv "$tmp/templates" "$APPDATA/Godot/export_templates/4.7.2.stable"
rm -rf "$tmp"
cat "$APPDATA/Godot/export_templates/4.7.2.stable/version.txt"
```

Expected output: `4.7.2.stable`.

### 3.3 Point the scripts at Godot

`GODOT_BIN` is the only required environment variable. If it is unset, scripts fall back to `godot` on `PATH`.

PowerShell:

```powershell
$env:GODOT_BIN = "C:\tools\godot\4.7.2\Godot_v4.7.2-stable_win64_console.exe"
& $env:GODOT_BIN --version
```

Git Bash:

```bash
export GODOT_BIN="C:/tools/godot/4.7.2/Godot_v4.7.2-stable_win64_console.exe"
"$GODOT_BIN" --version
```

Both must print a version starting with `4.7.2.stable.official`.

## 4. Install repository tooling

Run from the repository root in either shell:

```bash
npm ci
npx playwright install chromium
```

- `npm ci` installs the exact `@playwright/test` version from `package-lock.json`. Its `postinstall` step writes `node_modules/.gdignore` so Godot does not scan Playwright's bundled report SVGs as game assets.
- `npx playwright install chromium` downloads the browser revision selected by Playwright 1.66.1 (tested: Chrome for Testing 161.0.8219.4, revision 1260). The observed Windows download URL was <https://cdn.playwright.dev/builds/cft/161.0.8219.4/win64/chrome-win64.zip>; Playwright also installs its headless shell. The browser is not committed. Pin integrity comes from the locked Playwright version/revision (the package exposes no separate static browser digest). Set `PLAYWRIGHT_BROWSERS_PATH` first if a non-default browser cache is required.
- On Linux, Playwright may additionally need OS libraries installed with `npx playwright install --with-deps chromium`; that was not tested in S0a.

## 5. GUT test runner

GUT 9.7.1 is vendored under `addons/gut/` (only the addon directory, with `LICENSE.md` and trailing OFL font license in `addons/gut/fonts/OFL.txt`). Provenance:

- Source: <https://github.com/bitwes/Gut/archive/refs/tags/v9.7.1.zip>
- Archive SHA-256: `14969aa46adc84aa08cdd21b9f6d1a64addd92ae60b36f02d0521ed305aa4086`
- Version file: `addons/gut/plugin.cfg` declares `9.7.1`.
- Godot-generated `.import` sidecars for GUT's bundled fonts/images are included in the vendored tree so the vendored resources have stable UIDs. GUT is excluded from the exported web build.

Headless smoke suite (the default; two tests, zero failures expected):

```bash
npm test
# equivalent raw command:
# godot --headless --path . -s addons/gut/gut_cmdln.gd -gdir=res://test/smoke -ginclude_subdirs -gexit -gjunit_xml_file=res://artifacts/s0a/gut-smoke.junit.xml
```

`test/smoke/` checks the project name, that `application/run/main_scene` points to the bootstrap scene, that the scene loads, and the Vietnamese placeholder label text. On a fresh checkout with no `.godot/` class cache, `npm test` runs a headless import automatically, writes its output to `artifacts/s0a/gut-import.log`, and applies the same log scan before running GUT; `npm run check` still logs the import as its own step.

### Deliberate failure check

The failing suite is isolated at `test/deliberate/test_deliberate_failure.gd` and is not discovered by `npm test` or `npm run check`. Run it explicitly:

```bash
npm run test:deliberate-fail
```

Expected result: **exit code 1** (one failing test), with:

- `artifacts/s0a/gut-deliberate.log`
- `artifacts/s0a/gut-deliberate.junit.xml` containing `<failure>`

This is the only command in this bootstrap that is expected to fail. Do not add the file to the normal suite.

## 6. Web export and browser smoke

```bash
npm run export:web
```

Runs the pinned engine as `godot --headless --path . --export-release Web build/web/index.html`. Outputs go to `build/web/` (`index.html`, `index.js`, `index.wasm`, `index.pck`, audio worklets, and icons). Exports are ignored and never committed. The preset excludes GUT, tests, docs, and package metadata from the PCK. Thread support and the PWA wrapper are intentionally disabled in S0a.

```bash
npm run test:web
```

`test/web/smoke.spec.mjs` starts a dependency-free server on `127.0.0.1` using an ephemeral port, opens the exported build in Playwright-managed Chromium, verifies the Godot canvas is visible with usable dimensions, saves `artifacts/s0a/web-smoke.png`, and fails on browser console errors, uncaught page errors, or any request outside the local static origin (`data:`/`blob:` allowed). It does not verify canvas text automatically; inspect the screenshot for the Vietnamese placeholder. The headless GUT test asserts the label text.

Manual preview after exporting:

```bash
npm run serve:web
# open http://127.0.0.1:4173/ ; use another port if needed:
# npm run serve:web -- build/web 4174
```

The local server supplies `.wasm` as `application/wasm`, `.pck` as `application/octet-stream`, no-store caching, no directory listing, rejects malformed control-character paths without terminating, and only binds to loopback. The `serve:web` CLI only serves the exported build at `build/web`. The Playwright suite also includes a regression check that a malformed `/%00` request returns 400 and does not crash the server. No COOP/COEP headers are required while `variant/thread_support=false`; if thread support is enabled later, the host must send cross-origin isolation headers.

## 7. One-command check

```bash
GODOT_BIN="$GODOT_BIN" npm run check
# PowerShell:
# npm run check   (after $env:GODOT_BIN is set)
```

`npm run check` clears only ignored `artifacts/s0a/` and `build/web/`, then runs in order:

1. Godot version pin check
2. `godot --headless --path . --import`
3. GUT smoke suite
4. Web release export
5. Playwright web smoke

It scans captured Godot logs, writes `artifacts/s0a/check-summary.json` (S0a bootstrap evidence, **not** the S0b `verify` report), prints a pass/fail summary, and exits non-zero on any failure or zero-test suite.

Expected summary (long Godot output appears between these lines):

```text
S0a bootstrap check (not the S0b verify harness)
Godot pin: 4.7.2-stable

[1/5] Godot version: PASS
[2/5] Headless import: PASS
[3/5] GUT headless smoke test: PASS
[4/5] Web export: PASS
[5/5] Playwright web smoke: PASS

RESULT: PASS
Summary: artifacts/s0a/check-summary.json
Artifacts: artifacts/s0a/
```

Artifacts under `artifacts/s0a/`:

- `godot-version.log`, `import.log`, `gut-smoke.log`, `gut-smoke.junit.xml`
- `gut-import.log` when standalone `npm test` auto-imports on a fresh checkout
- `export.log`, `playwright.log`
- `web-smoke.png`
- `check-summary.json` with per-step status, exit code, log scan result, and artifact paths
- `playwright/` for failure traces/screenshots

All of `artifacts/`, `build/`, `.godot/`, and `node_modules/` are ignored.

### Log scan rules

The bootstrap scanner fails on `SCRIPT ERROR`, parse/script-load failures, and any `ERROR:`/`WARNING:` line not in the exact allowlist in `scripts/lib/godot-cli.mjs`. It is intentionally narrower than the S0b log scanner.

Three GUT 9.7.1 GUI-resource warnings are allowlisted by exact text and resource path: `GutSceneTheme.tres`, `NormalGui.tscn`, and `MinGui.tscn` reference font UIDs that differ from the UIDs Godot generates for the vendored font imports. Godot falls back to the text path, loads the fonts, and the suite passes. Do not broaden the allowlist to all invalid-UID warnings; new warnings must be investigated or recorded explicitly.

## 8. Fresh-clone and clean-directory procedure

For a normal fresh clone:

```bash
git clone <repository-url> kid-explores-the-world
cd kid-explores-the-world
# Install Godot + export templates per sections 3.1-3.2, then set GODOT_BIN.
npm ci
npx playwright install chromium
npm run check
```

For a clean-directory proof without inspecting git history, copy tracked and untracked non-ignored files into a temporary directory, then rebuild all repository-local dependencies:

```bash
staging="$(mktemp -d)"
pw="$(mktemp -d)"
git ls-files -co --exclude-standard -z | tar --null -T - -cf - | tar -xf - -C "$staging"
cd "$staging"
export PLAYWRIGHT_BROWSERS_PATH="$pw"
npm ci
npx playwright install chromium
GODOT_BIN="$GODOT_BIN" npm run check
```

The copy contains no `.godot`, `build`, `artifacts`, or `node_modules`. Godot, its export templates, and Node remain the documented machine prerequisites. `PLAYWRIGHT_BROWSERS_PATH` makes the browser a clean download rather than reusing an existing cache.

## 9. Troubleshooting

- **`Godot executable not found` / `GODOT_BIN does not exist`:** set `GODOT_BIN` to an existing executable; quote paths with spaces. On Windows point it at `*_console.exe`. Do not commit personal or machine-specific tool paths; the examples above use the generic `C:\tools\...` location.
- **Version mismatch:** remove any other Godot from `PATH` or set `GODOT_BIN` explicitly. The accepted prefix is `4.7.2.stable.official`; 4.8 or 4.7.1 does not satisfy the pin.
- **Export cannot find a template:** confirm `%APPDATA%\Godot\export_templates\4.7.2.stable\version.txt` contains `4.7.2.stable` and `web_nothreads_release.zip` is present. The `.tpz` must be extracted with its `templates/` contents flattened into the version directory, not left nested.
- **Playwright browser missing:** run `npx playwright install chromium` with the same `PLAYWRIGHT_BROWSERS_PATH` used for `npm run check`. Do not switch to a system Chrome as a workaround.
- **404/favicon console error:** the project icon is set to `res://icon.svg` and `html/export_icon=true`; re-export after editing `project.godot` or the icon. Do not ignore browser console errors.
- **Godot imports Playwright files:** ensure `node_modules/.gdignore` exists. It is generated by `npm ci`'s `postinstall`; rerun `npm ci` if it is missing.
- **Port 4173 in use:** use `npm run serve:web -- build/web 4174`, or let the Playwright test choose an ephemeral port.
- **Stale generated data:** `npm run check` resets `artifacts/s0a` and `build/web`. Remove `.godot/` only when diagnosing a corrupt import cache; it is regenerated by the import step.
- **GUT font UID warnings:** expected and allowlisted as described in section 7; they do not indicate test failure.

## 10. Known limitations and out of scope

- **S0b is not implemented.** There is no `verify` command, JSON report contract, full log scanner, spec linter, debug test bridge, content validator, or visual/perf/a11y harness yet. `npm run check` is a bootstrap-only predecessor.
- **No gameplay/content.** No FEAT-001 or FEAT-004 simulation, UI, content, save system, audio, localization, parent gate, or online behavior exists. The main scene is a placeholder.
- **No PWA/offline support or service worker yet.** Web export is a static WebGL2 build; PWA work belongs to Phase 1D.
- **Single-browser coverage.** The smoke uses Playwright-managed Chromium on Windows only. Mobile Safari, touch, low-end devices, and FPS/RAM budgets are not covered.
- **Canvas assertions are visual.** Playwright checks the canvas, screenshot, console, page errors, and network requests; it cannot read canvas text. GUT covers the label text, and the screenshot is inspected manually.
- **Godot/templates are not automatically installed.** They are checksum-verified machine prerequisites. Repository-internal dependencies are reproducible from the lockfile and Playwright pin.
- **No public-release notice bundle yet.** Web builds embed Godot Engine; public distribution must include Godot's MIT license/notice (and any later asset notices). S0a builds are local bootstrap evidence only.

## 11. Security, privacy, and no-secret rules

- Do not commit personal absolute paths, usernames in tool paths, environment files, tokens, or credentials. Use `GODOT_BIN`, `PLAYWRIGHT_BROWSERS_PATH`, and documented placeholders.
- Do not commit `.godot/`, `build/`, `artifacts/`, `node_modules/`, Playwright reports, or exported credentials. `.gitignore` covers these plus `.env*`, keys, and IDE clutter including `.idea/`.
- The app performs no analytics, tracking, telemetry, advertising, chat, or runtime network calls; the web smoke asserts that every request stays on the local static server. Test tooling downloads tools/browsers only during setup.
- No child PII or accounts exist in S0a. Do not add any to bootstrap fixtures.

## 12. Third-party licenses and sources

| Component | Source | License / notice |
|---|---|---|
| Godot Engine 4.7.2-stable | <https://github.com/godotengine/godot/releases/tag/4.7.2-stable> | MIT; notice in Godot's `COPYRIGHT.txt` / license files |
| GUT 9.7.1 | <https://github.com/bitwes/Gut/releases/tag/v9.7.1> | MIT (`addons/gut/LICENSE.md`); bundled fonts SIL OFL 1.1 (`addons/gut/fonts/OFL.txt`) |
| `@playwright/test` 1.66.1 and `playwright` / `playwright-core` | <https://www.npmjs.com/package/@playwright/test/v/1.66.1> | Apache-2.0; package `NOTICE` and `ThirdPartyNotices.txt` |
| Playwright-managed Chromium (Chrome for Testing 161.0.8219.4) | Installed by `npx playwright install chromium` | BSD-3-Clause and third-party notices bundled with the browser; development/test only |
| Node.js 22.22.2 / npm 10.9.7 | <https://nodejs.org/> | MIT / Artistic-2.0; machine prerequisites |
| `icon.svg` | Repository original, created for S0a | CC0-1.0 |

No paid tools, fonts, assets, or services are used.

## Changelog

- 2026-12-21 — v1: initial S0a environment bootstrap documentation; Godot 4.7.2-stable, GUT 9.7.1, Playwright 1.66.1; pending G2 owner review.
- 2026-12-25 — v2: incorporated independent-review fixes: standalone GUT auto-import (logged and log-scanned), malformed-path server guard and regression, narrower preview-server CLI root, disk-space estimate, log-scan line accuracy, and wording corrections. Approved at G2 by product owner Vinh Hoang on 2026-12-25.