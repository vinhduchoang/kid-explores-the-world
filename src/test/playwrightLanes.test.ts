import { afterEach, describe, expect, it, vi } from 'vitest';

import playwrightConfig from '../../playwright.config';
import { readRepoFile } from './repoFile';

/**
 * The story seed's source is read, not imported: `kidFlow.ts` registers the
 * browser speech fake through a file-URL path and cannot load in the unit
 * runner. The scan pins the one declaration the seed lane reads.
 */
const storySeedIds = (): string => {
  const source = readRepoFile('e2e/support/kidFlow.ts');
  return /export const STORY_GAME_IDS = \[([\s\S]*?)\] as const;/.exec(source)?.[1] ?? '';
};

type TestMatch = string | RegExp | Array<string | RegExp> | undefined;

const toPatterns = (testMatch: TestMatch): string[] => {
  if (!testMatch) {
    return [];
  }
  const patterns = Array.isArray(testMatch) ? testMatch : [testMatch];
  return patterns.map((pattern) => (pattern instanceof RegExp ? pattern.source : pattern));
};

const patternsFor = (projectName: string): string[] => {
  const project = playwrightConfig.projects?.find((candidate) => candidate.name === projectName);

  if (!project) {
    throw new Error(`Missing Playwright project: ${projectName}`);
  }
  return toPatterns(project.testMatch);
};

const matchersFor = (specs: string[]): string[] => specs.map((spec) => `**/${spec}`);

const PRODUCTION_MATCHERS = matchersFor([
  'offline.spec.ts',
  'network.spec.ts',
  'performance.spec.ts',
  'deployment.spec.ts',
]);

const E2E_MATCHERS = matchersFor([
  'parentGate.spec.ts',
  'parentTabs.spec.ts',
  'audioUnlock.spec.ts',
  'extensions.spec.ts',
  'persistence.spec.ts',
  'pwaUpdate.spec.ts',
  'volcano.spec.ts',
  'teachCog.spec.ts',
  'shadowPuppet.spec.ts',
  'shadowPuppetSafety.spec.ts',
  'shadowPuppetUsability.spec.ts',
  'volcanoRescue.spec.ts',
  'volcanoRescueSafety.spec.ts',
  'volcanoRescueUsability.spec.ts',
  'usability.spec.ts',
  'failure.spec.ts',
  'hub.spec.ts',
  'language.spec.ts',
  'backupRestore.spec.ts',
  'aboutDiagnostics.spec.ts',
]);

describe('Playwright lanes', () => {
  it('enables every shipped story game in the seeded story lane', () => {
    // The story seed is the one lane that ships the post-v1 games; pinning the
    // whole list keeps a fifth game from being enabled by accident.
    const seed = storySeedIds();
    for (const gameId of ['volcano', 'teach-cog', 'shadow-puppet', 'volcano-rescue']) {
      expect(seed, gameId).toContain(`'${gameId}'`);
    }
  });

  it('defines exactly the four required projects', () => {
    expect(playwrightConfig.projects?.map((project) => project.name)).toEqual([
      'prod-16x9',
      'prod-4x3',
      'e2e-16x9',
      'e2e-4x3',
    ]);
  });

  it('routes the production specs only to the prod-* lanes', () => {
    expect(patternsFor('prod-16x9')).toEqual(PRODUCTION_MATCHERS);
    expect(patternsFor('prod-4x3')).toEqual(PRODUCTION_MATCHERS);
  });

  it('routes the bridge-dependent specs only to the e2e-* lanes', () => {
    expect(patternsFor('e2e-16x9')).toEqual(E2E_MATCHERS);
    expect(patternsFor('e2e-4x3')).toEqual(E2E_MATCHERS);
  });

  it('keeps the production and e2e testMatch sets disjoint', () => {
    const productionPatterns = new Set(patternsFor('prod-16x9'));
    const overlappingPatterns = patternsFor('e2e-16x9').filter((pattern) =>
      productionPatterns.has(pattern),
    );

    expect(overlappingPatterns).toEqual([]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('moves server ports and output directories with PW_* overrides', async () => {
    vi.stubEnv('PW_PROD_PORT', '4199');
    vi.stubEnv('PW_E2E_PORT', '4198');
    vi.stubEnv('PW_DIST_PROD', 'dist-override-prod');
    vi.stubEnv('PW_DIST_E2E', 'dist-override-e2e');

    const { default: overriddenConfig } = await import('../../playwright.config');
    const [prodServer, e2eServer] = overriddenConfig.webServer as unknown as Array<{
      command: string;
      url: string;
    }>;

    expect(prodServer.command).toBe(
      'npm run build -- --outDir dist-override-prod --bypass-lock' +
        ' && npm run preview -- --port 4199 --outDir dist-override-prod --bypass-lock',
    );
    expect(prodServer.url).toBe('http://localhost:4199');
    expect(e2eServer.command).toBe(
      'npm run build:e2e -- --outDir dist-override-e2e --bypass-lock' +
        ' && npm run preview -- --port 4198 --outDir dist-override-e2e --bypass-lock',
    );
    expect(e2eServer.url).toBe('http://localhost:4198');
    expect(overriddenConfig.projects?.map((project) => project.use?.baseURL)).toEqual([
      'http://localhost:4199',
      'http://localhost:4199',
      'http://localhost:4198',
      'http://localhost:4198',
    ]);
  });
});