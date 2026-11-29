import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { resolveConfig } from 'vite';
import { describe, expect, it } from 'vitest';

import { readBuildStamp } from '../platform/build/buildStamp';
import { SCHEMA_VERSION } from '../platform/storage/defaults';
import { readRepoFile } from './repoFile';

// `npm test` and `npx vitest` both run from the package root.
const repoRoot = process.cwd();

type PackageManifest = {
  version: string;
  packageManager: string;
  engines: { node: string };
  scripts: Record<string, string>;
};

const packageJson = JSON.parse(readRepoFile('package.json')) as PackageManifest;

const readEnginesLowerBound = (range: string): string => {
  const firstComparatorSet = range.split('||')[0] ?? '';
  const lowerBound = firstComparatorSet
    .trim()
    .split(/\s+/)
    .find((comparator) => comparator.startsWith('>='));

  if (!lowerBound) {
    throw new Error(`engines.node has no ">=" lower bound: ${range}`);
  }
  return lowerBound.slice('>='.length);
};

type CheckResult = { status: number; stderr: string };

/** Runs the real preinstall guard with a simulated runtime version. */
const checkNodeVersion = (nodeVersion: string): CheckResult => {
  try {
    execFileSync(process.execPath, ['scripts/check-node.mjs', '--simulate-node', nodeVersion], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return { status: 0, stderr: '' };
  } catch (error) {
    const failure = error as { status?: number; stderr?: string };
    return { status: failure.status ?? -1, stderr: failure.stderr ?? '' };
  }
};

describe('Node toolchain pinning', () => {
  it('keeps .nvmrc equal to the engines.node lower bound', () => {
    expect(readRepoFile('.nvmrc').trim()).toBe(readEnginesLowerBound(packageJson.engines.node));
  });

  it('pins an exact npm version in packageManager', () => {
    expect(packageJson.packageManager).toMatch(/^npm@\d+\.\d+\.\d+$/);
  });

  it('runs the Node guard from the preinstall hook', () => {
    expect(packageJson.scripts.preinstall).toBe('node scripts/check-node.mjs');
  });

  it.each(['22.22.2', '24.15.0', '26.0.0'])('accepts Node %s inside the range', (version) => {
    expect(checkNodeVersion(version)).toEqual({ status: 0, stderr: '' });
  });

  it.each(['22.22.1', '23.0.0', '24.14.9'])('rejects Node %s outside the range', (version) => {
    expect(checkNodeVersion(version).status).toBe(1);
  });

  it('rejects Node 25 with a message naming the version', () => {
    const result = checkNodeVersion('25.0.0');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('25.0.0');
  });
});

type LintConfig = {
  categories?: Record<string, string>;
  rules?: Record<string, unknown>;
};

describe('Lint gate', () => {
  it('fails on findings and enables the defect categories at error level', () => {
    const lintConfig = JSON.parse(readRepoFile('.oxlintrc.json')) as LintConfig;

    expect(packageJson.scripts.lint).toContain('--deny-warnings');
    expect(lintConfig.categories).toMatchObject({ correctness: 'error', suspicious: 'error' });
    expect(lintConfig.rules?.['no-unused-vars']).toBe('error');
  });
});

const BUILD_STAMP_CONSTANTS = [
  '__APP_VERSION__',
  '__GIT_SHA__',
  '__BUILD_TIME__',
  '__SCHEMA_VERSION__',
  '__BUILD_ENV__',
];

describe('Build stamp seam', () => {
  it('injects every stamp constant and declares it for TypeScript', () => {
    const viteConfig = readRepoFile('vite.config.ts');
    const envTypes = readRepoFile('src/vite-env.d.ts');

    for (const constant of BUILD_STAMP_CONSTANTS) {
      expect(viteConfig).toContain(`${constant}:`);
      expect(envTypes).toContain(`declare const ${constant}`);
    }
  });

  it('reads the five stamp fields from the injected constants', () => {
    const stamp = readBuildStamp();

    expect(Object.keys(stamp).toSorted()).toEqual([
      'appVersion',
      'buildTime',
      'environment',
      'gitSha',
      'schemaVersion',
    ]);
    expect(stamp.appVersion).toBe(packageJson.version);
    expect(stamp.gitSha).toMatch(/\S+/);
    expect(stamp.buildTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(stamp.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it('reports an environment from the allowed union', () => {
    const allowedEnvironments = ['development', 'e2e', 'preview', 'production'];

    expect(allowedEnvironments).toContain(readBuildStamp().environment);
  });

  it('keeps the Vite schema-version define equal to the storage schema version', async () => {
    const resolvedConfig = await resolveConfig(
      { configFile: join(repoRoot, 'vite.config.ts') },
      'build',
      'production',
    );

    // Vite holds define values already serialized, so compare in JSON form.
    expect(resolvedConfig.define?.__SCHEMA_VERSION__).toBe(JSON.stringify(SCHEMA_VERSION));
  });
});