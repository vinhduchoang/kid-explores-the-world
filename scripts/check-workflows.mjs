#!/usr/bin/env node
/**
 * Structural check for project agents, skills, and plan/retro workflow docs.
 * This is a docs/tooling guard, not a substitute for skill evals or human review.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const rel = (p) => path.relative(ROOT, p).replaceAll(path.sep, "/");

function read(file) {
  try {
    return fs.readFileSync(path.join(ROOT, file), "utf8");
  } catch (error) {
    errors.push(`${file}: unreadable (${error.message})`);
    return "";
  }
}

function frontmatter(file, rawText) {
  // Git checkouts on Windows may normalize tracked files to CRLF; parse both.
  const text = rawText.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) {
    errors.push(`${file}: frontmatter must start on line 1`);
    return {};
  }
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!match) {
    errors.push(`${file}: frontmatter closing marker missing`);
    return {};
  }
  try {
    return YAML.parse(match[1]) ?? {};
  } catch (error) {
    errors.push(`${file}: invalid YAML frontmatter (${error.message})`);
    return {};
  }
}

// Regression guard: a CRLF working tree must parse exactly like LF.
{
  const probe = frontmatter(
    "frontmatter CRLF self-test",
    "---\r\nname: crlf-probe\r\ndescription: crlf self-test fixture description\r\n---\r\n",
  );
  if (probe.name !== "crlf-probe") errors.push("frontmatter CRLF self-test failed");
}

function checkDescriptor(file, expectedName, body, options = {}) {
  const fm = frontmatter(file, body);
  const keys = Object.keys(fm).sort();
  const allowed = options.allowedKeys ?? ["description", "name"];
  const extra = keys.filter((key) => !allowed.includes(key));
  if (extra.length) errors.push(`${file}: unexpected frontmatter field(s): ${extra.join(", ")}`);
  if (typeof fm.name !== "string" || !/^[a-z0-9-]{3,64}$/.test(fm.name)) {
    errors.push(`${file}: invalid name '${fm.name ?? ""}'`);
  } else if (expectedName && fm.name !== expectedName) {
    errors.push(`${file}: name '${fm.name}' does not match '${expectedName}'`);
  }
  if (typeof fm.description !== "string" || fm.description.trim().length < 20) {
    errors.push(`${file}: description is missing/too short`);
  } else if (fm.description.length > 1024) {
    errors.push(`${file}: description exceeds 1024 characters`);
  }
  return fm;
}

function listFiles(dir, suffix) {
  const out = [];
  if (!fs.existsSync(path.join(ROOT, dir))) return out;
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(suffix)) out.push(`${dir}/${entry.name}`);
  }
  return out.sort();
}

const agents = listFiles(".claude/agents", ".md").filter((f) => !f.endsWith("/README.md"));
const workflowAgents = [
  "product-owner",
  "qa-lead",
  "technical-lead",
  "developer",
  "code-reviewer",
  "retrospective-facilitator",
];
for (const name of workflowAgents) {
  if (!agents.includes(`.claude/agents/${name}.md`)) errors.push(`missing workflow agent: ${name}`);
}

for (const file of agents) {
  const body = read(file);
  if (!body) continue;
  const base = path.basename(file, ".md");
  checkDescriptor(file, base, body);
  if (!/^## Skills$/m.test(body)) errors.push(`${file}: missing '## Skills' section`);
  if (workflowAgents.includes(base)) {
    if (!/Retro note/.test(body)) errors.push(`${file}: missing Retro note requirement`);
    if (!/cannot approve|never approve|not approve|never self-approv/i.test(body)) {
      errors.push(`${file}: missing approval-boundary statement`);
    }
  }
}

const skillDirs = fs.existsSync(path.join(ROOT, ".claude/skills"))
  ? fs.readdirSync(path.join(ROOT, ".claude/skills"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];
for (const skill of skillDirs) {
  const file = `.claude/skills/${skill}/SKILL.md`;
  if (!fs.existsSync(path.join(ROOT, file))) {
    errors.push(`${file}: missing SKILL.md`);
    continue;
  }
  const body = read(file);
  checkDescriptor(file, skill, body);
  if (!fs.existsSync(path.join(ROOT, `.claude/skills/${skill}/CHANGELOG.md`))) {
    errors.push(`.claude/skills/${skill}/CHANGELOG.md: missing`);
  }
  for (const match of body.matchAll(/`(references\/[A-Za-z0-9._-]+\.md)`/g)) {
    const ref = `.claude/skills/${skill}/${match[1]}`;
    if (!fs.existsSync(path.join(ROOT, ref))) errors.push(`${file}: referenced file missing: ${match[1]}`);
  }
  if (["deep-plan", "deep-implement"].includes(skill) && !/Retro/.test(body)) {
    errors.push(`${file}: workflow skill must mention retro/retro notes`);
  }
}

const requiredSkillsByAgent = {
  "product-owner": ["product-owner-planning", "deep-plan"],
  "qa-lead": ["qa-lead-test-planning", "deep-plan"],
  "technical-lead": ["technical-lead-planning", "deep-plan"],
  developer: ["tdd-ddd-implementation", "deep-implement"],
  "code-reviewer": ["evidence-based-code-review", "deep-implement"],
  "retrospective-facilitator": ["agent-retrospective", "deep-plan", "deep-implement"],
};
for (const [agent, requiredSkills] of Object.entries(requiredSkillsByAgent)) {
  const body = read(`.claude/agents/${agent}.md`);
  if (!body) continue;
  for (const skill of requiredSkills) {
    if (!skillDirs.includes(skill)) errors.push(`.claude/agents/${agent}.md: referenced skill missing: ${skill}`);
    if (!body.includes(`\`${skill}\``)) errors.push(`.claude/agents/${agent}.md: missing skill reference: ${skill}`);
  }
}

const invokedRolesByWorkflow = {
  "deep-plan": ["product-owner", "qa-lead", "technical-lead", "retrospective-facilitator"],
  "deep-implement": ["developer", "code-reviewer", "retrospective-facilitator"],
};
for (const [workflow, roles] of Object.entries(invokedRolesByWorkflow)) {
  const body = read(`.claude/skills/${workflow}/SKILL.md`);
  for (const role of roles) {
    if (!body.includes(role)) errors.push(`.claude/skills/${workflow}/SKILL.md: missing invoked role: ${role}`);
  }
}

for (const file of listFiles("docs/roadmap-plans", ".md").filter((f) => !f.endsWith("/README.md"))) {
  const fm = frontmatter(file, read(file));
  if (fm.status === "closed") errors.push(`${file}: closed plan must be archived under docs/roadmap-plans/archive/`);
}

for (const required of [
  ".claude/skills/deep-plan/SKILL.md",
  ".claude/skills/deep-implement/SKILL.md",
  "docs/roadmap-plans/README.md",
  "docs/roadmap-plans/archive/README.md",
  "docs/templates/roadmap-plan.md",
  "docs/retros/README.md",
  "docs/templates/retrospective.md",
  "docs/retros/playbook/README.md",
  "docs/researchs/workflows/README.md",
  "docs/researchs/workflows/research.md",
  "docs/researchs/workflows/sources.md",
]) {
  if (!fs.existsSync(path.join(ROOT, required))) errors.push(`missing required workflow doc/skill: ${required}`);
}

// Reject personal host paths in committed workflow instruction/docs files.
const scanRoots = [
  ".claude",
  "CLAUDE.md",
  "docs/way-of-working.md",
  "docs/researchs/workflows",
  "docs/roadmap-plans",
  "docs/retros",
  "docs/templates",
  "package.json",
  "scripts/check-workflows.mjs",
];
const personalPath = /(?:[A-Za-z]:[\\/]Users[\\/]|\/Users\/|\/home\/[^/]+\/)/;
function scanDir(entry) {
  const abs = path.join(ROOT, entry);
  if (!fs.existsSync(abs)) return;
  const stat = fs.statSync(abs);
  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(abs)) scanDir(`${entry}/${child}`);
  } else if (/\.(md|mjs|js|json)$/.test(entry)) {
    const text = fs.readFileSync(abs, "utf8");
    if (personalPath.test(text)) errors.push(`${entry}: contains a personal host path`);
  }
}
for (const root of scanRoots) scanDir(root);

if (errors.length) {
  console.error(`workflow check: FAIL (${errors.length} issue(s))`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`workflow check: PASS (${agents.length} agents, ${skillDirs.length} skills, ${rel(path.join(ROOT, "docs/researchs/workflows"))} research root)`);
