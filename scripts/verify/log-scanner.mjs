import fs from "node:fs";

// Exact, reviewed benign lines. Matching is whole-line equality after trimming,
// never a substring match. Add an entry only after observing the exact line and
// recording why it is safe.
export const GODOT_ALLOWLIST = [
  {
    text: "WARNING: res://addons/gut/gui/GutSceneTheme.tres:3 - ext_resource, invalid UID: uid://c6c7gnx36opr0 - using text path instead: res://addons/gut/fonts/AnonymousPro-Regular.ttf",
    reason:
      "GUT 9.7.1 theme references a font UID that differs from the imported AnonymousPro-Regular.ttf; Godot falls back to the valid text path.",
    observed_in: "GUT 9.7.1 logs under Godot 4.7.2",
  },
  {
    text: "WARNING: res://addons/gut/gui/NormalGui.tscn:5 - ext_resource, invalid UID: uid://bnh0lslf4yh87 - using text path instead: res://addons/gut/fonts/CourierPrime-Regular.ttf",
    reason:
      "GUT 9.7.1 NormalGui scene references a font UID that differs from the imported CourierPrime-Regular.ttf; Godot falls back to the valid text path.",
    observed_in: "GUT 9.7.1 logs under Godot 4.7.2",
  },
  {
    text: "WARNING: res://addons/gut/gui/MinGui.tscn:4 - ext_resource, invalid UID: uid://bnh0lslf4yh87 - using text path instead: res://addons/gut/fonts/CourierPrime-Regular.ttf",
    reason:
      "GUT 9.7.1 MinGui scene references a font UID that differs from the imported CourierPrime-Regular.ttf; Godot falls back to the valid text path.",
    observed_in: "GUT 9.7.1 logs under Godot 4.7.2",
  },
];

export const ALLOWED_GODOT_LOG_LINES = GODOT_ALLOWLIST.map((entry) => entry.text);

const BLOCKING_RULES = [
  { rule: "script_error", pattern: /SCRIPT ERROR\b/ },
  { rule: "user_error", pattern: /USER ERROR:/ },
  { rule: "engine_diagnostic", pattern: /^\s*(?:ERROR|WARNING|WARN):\s*/ },
  { rule: "parse_error", pattern: /Parse Error:/ },
  { rule: "script_load_failure", pattern: /Failed to load (?:script|resource)/ },
  { rule: "resource_load_failure", pattern: /Failed loading resource/ },
  { rule: "script_open_failure", pattern: /Can't (?:open|load) (?:script|resource)/ },
];

function normalizeAllowlist(allowlist) {
  return allowlist.map((entry) =>
    typeof entry === "string" ? { text: entry, reason: "caller-supplied allowlist" } : entry,
  );
}

function blockingRule(line) {
  return BLOCKING_RULES.find(({ pattern }) => pattern.test(line))?.rule ?? null;
}

export function scanGodotLog(text, allowlist = GODOT_ALLOWLIST) {
  const allowedEntries = normalizeAllowlist(allowlist);
  const allowedByText = new Map(allowedEntries.map((entry) => [entry.text.trim(), entry]));
  const blocking = [];
  const allowed = [];
  const lines = text.split(/\r?\n/);
  const ansiPattern = /\u001b\[[0-?]*[ -/]*[@-~]/g;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].replace(ansiPattern, "").trim();
    const rule = blockingRule(line);
    if (!rule) {
      continue;
    }
    const benign = allowedByText.get(line);
    if (benign) {
      allowed.push({ line: index + 1, text: line, rule, reason: benign.reason });
    } else {
      blocking.push({ line: index + 1, text: line, rule });
    }
  }

  return { ok: blocking.length === 0, blocking, allowed };
}

export function scanLogFile(filePath, allowlist = GODOT_ALLOWLIST) {
  if (!fs.existsSync(filePath)) {
    return {
      ok: false,
      blocking: [{ line: 0, text: `Log file missing: ${filePath}`, rule: "missing_log" }],
      allowed: [],
    };
  }
  return scanGodotLog(fs.readFileSync(filePath, "utf8"), allowlist);
}

export function formatLogScanFailures(scan) {
  return scan.blocking.map((entry) => `  line ${entry.line}: ${entry.text}`).join("\n");
}
