import { describe, expect, it } from 'vitest';

import {
  REQUIRED_GATE_SCRIPTS,
  REQUIRED_GATE_STAGES,
  findDeployingWorkflows,
  findMissingScripts,
  jobBody,
  npmRunTargets,
  runCommands,
  stagePosition,
  workflowJobIds,
} from '../test/ciWorkflowChecks';
import { listRepoFiles, readRepoFile } from '../test/repoFile';

const workflowText = readRepoFile('.github/workflows/ci.yml');
const readme = readRepoFile('README.md');

type PackageManifest = {
  packageManager?: string;
  scripts?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

type Lockfile = {
  packages?: Record<string, { version?: string; devDependencies?: Record<string, string> }>;
};

const packageJson = JSON.parse(readRepoFile('package.json')) as PackageManifest;
const lockfile = JSON.parse(readRepoFile('package-lock.json')) as Lockfile;

/** The files under `.github/workflows/`, read for the single-deployer check. */
const workflowFiles = (): { path: string; text: string }[] =>
  listRepoFiles('.github/workflows')
    .filter((path) => /\.ya?ml$/.test(path))
    .map((path) => ({ path, text: readRepoFile(path) }));

describe('CI workflow triggers', () => {
  it('runs on a push to main, a pull request targeting main, and manual dispatch', () => {
    expect(workflowText).toMatch(/^on:\s*$/m);
    expect(workflowText).toMatch(/^\s{2}push:\s*$/m);
    expect(workflowText).toMatch(/^\s{2}pull_request:\s*$/m);
    expect(workflowText).toMatch(/^\s{2}workflow_dispatch:\s*$/m);
  });

  it('cancels superseded runs in the same ref', () => {
    expect(workflowText).toMatch(/^concurrency:\s*$/m);
    expect(workflowText).toContain('cancel-in-progress: true');
    expect(workflowText).toContain('group: ci-${{ github.ref }}');
  });
});

describe('CI gate job', () => {
  const gate = jobBody(workflowText, 'gate');
  const gateCommands = runCommands(gate);

  it('runs every required stage in release order', () => {
    const positions = REQUIRED_GATE_STAGES.map((stage) => stagePosition(gateCommands, stage));

    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual(positions.toSorted((left, right) => left - right));
  });

  it('runs only commands the package manifest defines', () => {
    const scripts = packageJson.scripts ?? {};

    expect(findMissingScripts(scripts, gateCommands)).toEqual([]);
    expect(npmRunTargets(gateCommands)).toEqual(
      expect.arrayContaining([...REQUIRED_GATE_SCRIPTS]),
    );
  });

  it('runs the same e2e command as the local full gate', () => {
    const e2eCommand = gateCommands.find((command) => command.startsWith('npm run test:e2e'));

    expect(packageJson.scripts?.['test:e2e']).toBe('playwright test');
    expect(e2eCommand).toMatch(/^npm run test:e2e(?: -- --pass-with-no-tests)?$/);
    expect(readme).toContain('npm run test:e2e');
  });

  it('reads Node from .nvmrc and npm from the package manager field', () => {
    expect(gate).toMatch(/node-version-file:\s*\.nvmrc/);
    expect(gate).toMatch(/cache:\s*npm/);
    expect(packageJson.packageManager).toMatch(/^npm@\d+\.\d+\.\d+$/);
  });

  it('uploads dist as an artifact retained for at least 14 days', () => {
    const uploadBlock = gate.slice(gate.indexOf('name: Upload the tested production artifact'));
    const retentionDays = /retention-days:\s*(\d+)/.exec(uploadBlock)?.[1];
    const buildPosition = gate.search(/^\s*run:\s*npm run build\s*$/m);
    const uploadPosition = gate.indexOf('name: Upload the tested production artifact');

    expect(gate).toMatch(/runs-on:\s*ubuntu-latest/);
    expect(uploadPosition).toBeGreaterThan(buildPosition);
    expect(uploadBlock).toContain('uses: actions/upload-artifact@v4');
    expect(uploadBlock).toContain('name: production-dist');
    expect(uploadBlock).toMatch(/path:\s*dist\//);
    expect(Number(retentionDays)).toBeGreaterThanOrEqual(14);
  });
});

describe('CI deploy job', () => {
  const deploy = jobBody(workflowText, 'deploy');
  const deployCommands = runCommands(deploy);

  it('is named deploy, needs the gate, and only runs for a push to main', () => {
    const condition = /^\s*if:\s*(.+)$/m.exec(deploy)?.[1];

    expect(deploy).toMatch(/^\s*name:\s*deploy\s*$/m);
    expect(deploy).toMatch(/^\s*needs:\s*gate\s*$/m);
    expect(deploy).toMatch(/^\s*environment:\s*production\s*$/m);
    expect(condition).toContain("github.event_name == 'push'");
    expect(condition).toContain("github.ref == 'refs/heads/main'");
    expect(condition).not.toContain('pull_request');
  });

  it('downloads the tested artifact instead of rebuilding it', () => {
    expect(deploy).toContain('uses: actions/download-artifact@v4');
    expect(deploy).toContain('name: production-dist');
    expect(deploy).toMatch(/path:\s*dist\s*$/m);
    expect(deployCommands.some((command) => command.startsWith('npm run build'))).toBe(false);
  });

  it('deploys with the Wrangler version pinned by the manifest and lockfile', () => {
    const wranglerVersion = packageJson.devDependencies?.wrangler;

    expect(wranglerVersion).toMatch(/^\d+\.\d+\.\d+$/);
    expect(lockfile.packages?.['']?.devDependencies?.wrangler).toBe(wranglerVersion);
    expect(lockfile.packages?.['node_modules/wrangler']?.version).toBe(wranglerVersion);
    expect(workflowText).not.toContain('@latest');

    const wranglerCommands = runCommands(workflowText).filter((command) =>
      command.includes('wrangler'),
    );
    expect(wranglerCommands).toEqual([`npx --no-install wrangler@${wranglerVersion} deploy`]);
    expect(workflowText).not.toMatch(/\bwrangler\s+deploy\b/);
    expect(deployCommands.indexOf('npm ci')).toBeLessThan(
      deployCommands.indexOf(wranglerCommands[0]),
    );
    expect(readme).toContain(`npx --no-install wrangler@${wranglerVersion} deploy`);
  });

  it('reads Cloudflare credentials only from secrets and never through VITE_*', () => {
    const secretNames = Array.from(
      workflowText.matchAll(/\$\{\{\s*secrets\.([A-Za-z0-9_]+)\s*\}\}/g),
      (match) => match[1],
    );

    expect(secretNames.toSorted()).toEqual(['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN']);
    expect(workflowText).toContain('CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}');
    expect(workflowText).toContain('CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}');
    expect(workflowText).not.toMatch(/VITE_[A-Z0-9_]*\s*:\s*\$\{\{\s*secrets\./i);
  });
});

describe('workflow inventory and required checks', () => {
  it('is the only workflow file, and the only one that deploys', () => {
    const files = workflowFiles();

    expect(files.map((file) => file.path)).toEqual(['.github/workflows/ci.yml']);
    expect(findDeployingWorkflows(files)).toEqual(['.github/workflows/ci.yml']);
  });

  it('documents the same required check names as the workflow jobs', () => {
    const jobIds = workflowJobIds(workflowText);

    expect(jobIds).toEqual(['gate', 'deploy']);
    for (const jobId of jobIds) {
      expect(readme).toContain(`\`${jobId}\``);
    }
    expect(readme).toMatch(/required status check/i);
  });
});