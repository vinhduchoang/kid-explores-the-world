import { defineConfig } from '@playwright/test';

/**
 * Ports and output directories are environment-overridable so concurrent e2e
 * lanes can each build and serve on their own ports without editing this file.
 */
const prodPort = Number(process.env.PW_PROD_PORT ?? 4173);
const e2ePort = Number(process.env.PW_E2E_PORT ?? 4174);
const prodDist = process.env.PW_DIST_PROD ?? 'dist';
const e2eDist = process.env.PW_DIST_E2E ?? 'dist-e2e';

const viewport16x9 = { width: 1280, height: 720 };
const viewport4x3 = { width: 1024, height: 768 };

/**
 * Production builds must never run bridge-dependent specs: the test bridge
 * (`window.__sciencePups`) exists only in the VITE_E2E build.
 */
const productionSpecs = [
  'offline.spec.ts',
  'network.spec.ts',
  'performance.spec.ts',
  'deployment.spec.ts',
];

const e2eSpecs = [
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
];

/**
 * Each suite matches by basename at any depth, so concurrent lanes can keep
 * their specs in `e2e/platform/`, `e2e/kid/`, or `e2e/operations/` without
 * this config listing folder paths.
 */
const specMatchers = (specs: string[]): string[] => specs.map((spec) => `**/${spec}`);

/**
 * Builds one output directory, then serves it with Vite preview.
 *
 * `--bypass-lock` is required because Vite 8 allows one build/preview per
 * project root + mode and ignores port/outDir when checking. Both servers here
 * are intentional, and Phase 8 lanes start the same pair on their own ports.
 */
const buildAndPreview = (script: string, port: number, outDir: string): string =>
  `npm run ${script} -- --outDir ${outDir} --bypass-lock` +
  ` && npm run preview -- --port ${port} --outDir ${outDir} --bypass-lock`;

type LaneOptions = {
  name: string;
  baseURL: string;
  viewport: { width: number; height: number };
  specs: string[];
};

/** One viewport lane; only `name`, `baseURL`, `viewport` and `testMatch` differ. */
const lane = ({ name, baseURL, viewport, specs }: LaneOptions) => ({
  name,
  use: { baseURL, viewport },
  testMatch: specMatchers(specs),
});

export default defineConfig({
  testDir: 'e2e',
  // Offline specs must observe the real service worker registration.
  use: { serviceWorkers: 'allow' },
  webServer: [
    {
      // dist and dist-e2e stay separate so the servers never race on files.
      command: buildAndPreview('build', prodPort, prodDist),
      url: `http://localhost:${prodPort}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      command: buildAndPreview('build:e2e', e2ePort, e2eDist),
      url: `http://localhost:${e2ePort}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
  projects: [
    lane({
      name: 'prod-16x9',
      baseURL: `http://localhost:${prodPort}`,
      viewport: viewport16x9,
      specs: productionSpecs,
    }),
    lane({
      name: 'prod-4x3',
      baseURL: `http://localhost:${prodPort}`,
      viewport: viewport4x3,
      specs: productionSpecs,
    }),
    lane({
      name: 'e2e-16x9',
      baseURL: `http://localhost:${e2ePort}`,
      viewport: viewport16x9,
      specs: e2eSpecs,
    }),
    lane({
      name: 'e2e-4x3',
      baseURL: `http://localhost:${e2ePort}`,
      viewport: viewport4x3,
      specs: e2eSpecs,
    }),
  ],
});