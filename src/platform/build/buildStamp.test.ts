import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { resolveConfig } from 'vite';
import { describe, expect, it } from 'vitest';

import { SCHEMA_VERSION } from '../storage/defaults';
import {
  assertProductionStamp,
  formatBuildStamp,
  readBuildStamp,
  resolveBuildEnvironment,
  type BuildStamp,
} from './buildStamp';

/**
 * Build-stamp contract (CK-53; design §14.3, §14.6). The five fields come from
 * the Vite `define` seam, a production artifact rejects every placeholder, and
 * the displayed strings are locale-independent so two builds of one commit
 * produce the same text on any machine.
 */

const repoRoot = process.cwd();
const UTC_ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const validProductionStamp: BuildStamp = {
  appVersion: '1.2.3',
  gitSha: 'abc1234',
  buildTime: '2026-11-29T10:15:00.000Z',
  schemaVersion: SCHEMA_VERSION,
  environment: 'production',
};

const PLACEHOLDER_CASES: Array<[string, Partial<BuildStamp>]> = [
  ['the 0.0.0 app-version placeholder', { appVersion: '0.0.0' }],
  ['an empty git SHA', { gitSha: '' }],
  ['a whitespace git SHA', { gitSha: '   ' }],
  ['the documented unknown git-SHA fallback', { gitSha: 'unknown' }],
  ['a non-UTC timestamp', { buildTime: '2026-11-29T10:15:00+07:00' }],
  ['a date-only timestamp', { buildTime: '2026-11-29' }],
  ['an impossible calendar date', { buildTime: '2026-02-30T10:15:00.000Z' }],
  ['an older schema version', { schemaVersion: SCHEMA_VERSION - 1 }],
  ['a newer schema version', { schemaVersion: SCHEMA_VERSION + 1 }],
];

describe('readBuildStamp', () => {
  it('exposes all five fields from the injected constants', () => {
    const stamp = readBuildStamp();

    expect(Object.keys(stamp).toSorted()).toEqual([
      'appVersion',
      'buildTime',
      'environment',
      'gitSha',
      'schemaVersion',
    ]);
    expect(stamp.appVersion).toMatch(/^\d+\.\d+\.\d+$/);
    expect(stamp.gitSha).toMatch(/\S+/);
    expect(stamp.buildTime).toMatch(UTC_ISO_8601);
    expect(new Date(stamp.buildTime).toISOString()).toBe(stamp.buildTime);
    expect(stamp.schemaVersion).toBe(SCHEMA_VERSION);
    expect(['development', 'e2e', 'preview', 'production']).toContain(stamp.environment);
  });
});

describe('resolveBuildEnvironment', () => {
  const MODE_CASES: Array<[string, string]> = [
    ['development', 'development'],
    ['e2e', 'e2e'],
    ['preview', 'preview'],
    ['production', 'production'],
    ['staging', 'production'],
    ['', 'production'],
  ];

  it.each(MODE_CASES)('maps the %s mode to %s', (mode, expected) => {
    expect(resolveBuildEnvironment(mode)).toBe(expected);
  });

  it('injects environment e2e into the e2e build', async () => {
    const resolved = await resolveConfig(
      { configFile: join(repoRoot, 'vite.config.ts') },
      'build',
      'e2e',
    );

    expect(resolved.define?.__BUILD_ENV__).toBe(JSON.stringify('e2e'));
  });

  it('wires the production assertion into the build configuration', () => {
    expect(readFileSync(join(repoRoot, 'vite.config.ts'), 'utf8')).toContain(
      'assertProductionStamp(',
    );
  });
});

describe('assertProductionStamp', () => {
  it('accepts a complete production stamp', () => {
    expect(() => assertProductionStamp(validProductionStamp)).not.toThrow();
  });

  it.each(PLACEHOLDER_CASES)('rejects %s', (label, override) => {
    expect(
      () => assertProductionStamp({ ...validProductionStamp, ...override }),
      label,
    ).toThrow();
  });

  it('names every rejection reason in one error', () => {
    const broken: BuildStamp = {
      appVersion: '0.0.0',
      gitSha: 'unknown',
      buildTime: 'not-a-date',
      schemaVersion: -1,
      environment: 'production',
    };

    expect(() => assertProductionStamp(broken)).toThrow(
      /placeholder-app-version.*missing-git-sha.*invalid-build-time.*schema-version-mismatch/,
    );
  });

  it('leaves dev and e2e builds free to carry placeholders', () => {
    const placeholder: BuildStamp = {
      ...validProductionStamp,
      appVersion: '0.0.0',
      gitSha: 'unknown',
      buildTime: 'not-a-date',
      environment: 'e2e',
    };

    expect(() => assertProductionStamp(placeholder)).not.toThrow();
  });
});

describe('formatBuildStamp', () => {
  it('returns stable display strings for the About tab', () => {
    expect(formatBuildStamp(validProductionStamp)).toEqual({
      appVersion: '1.2.3',
      gitSha: 'abc1234',
      buildTime: '2026-11-29 10:15 UTC',
      schemaVersion: String(SCHEMA_VERSION),
      environment: 'production',
    });
  });

  it('is deterministic for the injected stamp', () => {
    expect(formatBuildStamp(readBuildStamp())).toEqual(formatBuildStamp(readBuildStamp()));
  });

  it('leaves an unparseable build time unchanged instead of inventing one', () => {
    const formatted = formatBuildStamp({ ...validProductionStamp, buildTime: 'not-a-date' });

    expect(formatted.buildTime).toBe('not-a-date');
  });
});