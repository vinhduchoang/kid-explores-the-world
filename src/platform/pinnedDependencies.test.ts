// @vitest-environment node

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  EXACT_SEMVER,
  engineAccepts,
  findLockfileMismatches,
  findNonExactVersions,
  findToolchainIssues,
  type Lockfile,
  type PackageManifest,
} from '../test/pinnedDependencyChecks';
import { readRepoFile } from '../test/repoFile';

/**
 * Pinned-dependency audit (CK-43; BR-21; design §14.3).
 *
 * Reproducible installs need exact versions in the manifest, the same versions
 * at the lockfile root and in the resolved tree, and one Node/npm toolchain
 * agreed by `engines.node`, `.nvmrc`, and `packageManager`.
 */

const packageJson = JSON.parse(readRepoFile('package.json')) as PackageManifest;
const lockfile = JSON.parse(readRepoFile('package-lock.json')) as Lockfile;
const nvmrc = readRepoFile('.nvmrc');

describe('exact dependency pins', () => {
  it('pins every dependency and devDependency, including wrangler', () => {
    const declared = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    expect(findNonExactVersions(packageJson)).toEqual([]);
    expect(Object.keys(declared).length).toBeGreaterThan(0);
    for (const version of Object.values(declared)) {
      expect(version).toMatch(EXACT_SEMVER);
    }
    expect(packageJson.devDependencies?.wrangler).toMatch(EXACT_SEMVER);
  });

  it.each([
    '^1.2.3',
    '~1.2.3',
    '*',
    'latest',
    '1.2',
    'git+https://example.com/demo.git',
    'https://example.com/demo.tgz',
  ])('rejects the floating range %s', (version) => {
    expect(findNonExactVersions({ dependencies: { demo: version } })).not.toEqual([]);
  });

  it('accepts an exact version and an exact prerelease', () => {
    expect(findNonExactVersions({ dependencies: { demo: '1.2.3' } })).toEqual([]);
    expect(findNonExactVersions({ dependencies: { demo: '1.2.3-beta.1' } })).toEqual([]);
  });
});

describe('lockfile agreement', () => {
  it('commits a lockfile and resolves every declared version to the same version', () => {
    expect(existsSync(join(process.cwd(), 'package-lock.json'))).toBe(true);
    expect(lockfile.packages).toBeDefined();
    expect(findLockfileMismatches(packageJson, lockfile)).toEqual([]);
  });

  it('reports a drifted root pin', () => {
    const drifted = JSON.parse(JSON.stringify(lockfile)) as Lockfile;
    const root = drifted.packages?.[''];
    if (root === undefined) {
      throw new Error('fixture lockfile has no root package');
    }
    root.devDependencies = { ...root.devDependencies, wrangler: '9.9.9' };

    expect(findLockfileMismatches(packageJson, drifted)).not.toEqual([]);
  });

  it('reports a lockfile with no root record', () => {
    expect(findLockfileMismatches(packageJson, {})).not.toEqual([]);
  });
});

describe('toolchain agreement', () => {
  it('pins Node in engines and .nvmrc and npm in packageManager', () => {
    expect(findToolchainIssues(packageJson, nvmrc)).toEqual([]);
  });

  it('accepts the .nvmrc version inside each engine band and rejects the next major', () => {
    expect(engineAccepts('>=22.22.2 <23', '22.22.2')).toBe(true);
    expect(engineAccepts('>=22.22.2 <23', '23.0.0')).toBe(false);
    expect(engineAccepts('>=22.22.2 <23 || >=24.15 <25 || >=26', '26.0.0')).toBe(true);
  });

  it('reports a missing engine, a floating .nvmrc, and an unpinned npm', () => {
    expect(findToolchainIssues({ packageManager: 'npm@10.9.7' }, '22.22.2')).not.toEqual([]);
    expect(findToolchainIssues(packageJson, '22')).not.toEqual([]);
    expect(findToolchainIssues({ ...packageJson, packageManager: 'npm@^10' }, nvmrc)).not.toEqual(
      [],
    );
  });
});