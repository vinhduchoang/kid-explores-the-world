import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, markGodotIgnored } from "./lib/godot-cli.mjs";

// Godot scans every non-hidden project directory for importable assets.
// node_modules contains Playwright dashboard SVGs that should never become
// project resources, so keep the directory out of Godot's filesystem scan.
const nodeModules = path.join(ROOT_DIR, "node_modules");
if (fs.existsSync(nodeModules)) {
  markGodotIgnored(nodeModules);
}