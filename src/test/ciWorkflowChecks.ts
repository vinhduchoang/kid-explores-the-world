/**
 * Pure readers for the CI-workflow audit (`src/platform/ciWorkflow.test.ts`;
 * CK-51).
 *
 * The committed YAML is the contract, so it is asserted as text: a YAML parser
 * would add a dependency for one audit and would hide the exact command lines
 * the release gate must run.
 */

import type { RepoTextFile } from './repoFile';

/**
 * Required gate stages in release order. The E2E entry allows trailing flags
 * because the suite may run with `--pass-with-no-tests` while specs are absent.
 */
export const REQUIRED_GATE_STAGES: readonly RegExp[] = [
  /^npm ci$/,
  /^npm run typecheck$/,
  /^npm run lint$/,
  /^npm test$/,
  /^npm run build$/,
  /^npm run build:e2e$/,
  /^npm run test:e2e(?: |$)/,
];

/** Package scripts every gate command must resolve to. */
export const REQUIRED_GATE_SCRIPTS = [
  'typecheck',
  'lint',
  'test',
  'build',
  'build:e2e',
  'test:e2e',
] as const;

/** Returns the YAML body of one job in the workflow's `jobs:` mapping. */
export const jobBody = (workflow: string, jobId: string): string => {
  const jobsSection = workflow.split(/^jobs:\s*$/m)[1];
  if (!jobsSection) {
    throw new Error('the workflow has no jobs section');
  }

  const lines = jobsSection.split('\n');
  const body: string[] = [];
  let insideJob = false;
  let jobFound = false;

  for (const line of lines) {
    const jobHeader = /^  ([a-z][a-z0-9-]*):\s*$/.exec(line);
    if (jobHeader) {
      if (insideJob) {
        break;
      }
      insideJob = jobHeader[1] === jobId;
      jobFound = jobFound || insideJob;
      continue;
    }
    if (insideJob) {
      body.push(line);
    }
  }

  if (!jobFound) {
    throw new Error(`the workflow has no job "${jobId}"`);
  }
  return body.join('\n');
};

/** Every job ID declared under `jobs:`, in file order. */
export const workflowJobIds = (workflow: string): string[] => {
  const jobsSection = workflow.split(/^jobs:\s*$/m)[1] ?? '';
  return Array.from(jobsSection.matchAll(/^  ([a-z][a-z0-9-]*):\s*$/gm), (match) => match[1]);
};

/** Lists the `run:` commands of a job body in file order. */
export const runCommands = (yaml: string): string[] =>
  yaml
    .split('\n')
    .map((line) => /^\s*(?:- )?run:\s*(.+)$/.exec(line)?.[1]?.trim())
    .filter((command): command is string => command !== undefined && command !== '');

/** The package script a gate command invokes (`npm test` becomes `test`). */
export const npmRunTargets = (commands: readonly string[]): string[] =>
  commands.flatMap((command) => {
    const runTarget = /^npm run ([\w:-]+)/.exec(command);
    if (runTarget) {
      return [runTarget[1]];
    }
    return command === 'npm test' ? ['test'] : [];
  });

/** Package scripts a gate command references but the manifest does not define. */
export const findMissingScripts = (
  scripts: Readonly<Record<string, string>>,
  commands: readonly string[],
): string[] => npmRunTargets(commands).filter((script) => !Object.hasOwn(scripts, script));

/** The position of one stage in a command list, or -1. */
export const stagePosition = (commands: readonly string[], stage: RegExp): number =>
  commands.findIndex((command) => stage.test(command));

/** Workflow files that contain a Wrangler deploy command. */
export const findDeployingWorkflows = (workflows: readonly RepoTextFile[]): string[] =>
  workflows
    .filter((workflow) => /\bwrangler\b[\s\S]*\bdeploy\b/i.test(workflow.text))
    .map((workflow) => workflow.path);