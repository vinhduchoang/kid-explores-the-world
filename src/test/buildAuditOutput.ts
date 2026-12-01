/**
 * Shared harness for the production build-output audit
 * (`src/platform/buildOutput.test.ts`; CK-32, CK-50, CK-52).
 *
 * The audit builds a private `dist-audit/` through Vite's JS API instead of
 * reading the shared `dist/`: CI runs `npm test` before `npm run build`, and
 * the preview and E2E servers may hold `dist/`. The manifest is emitted for
 * this audit only, so the production config still ships exactly the CI
 * artifact.
 *
 * Building and reading live here so the audit file stays focused on the
 * assertions; the pure manifest helpers stay in `buildOutputChecks.ts`.
 */

import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { build } from 'vite';

import type { ViteManifest } from './buildOutputChecks';

/** The private audit output directory, resolved from the package root. */
export const AUDIT_DIR = join(process.cwd(), 'dist-audit');

/** Reads one audit-output-relative file as UTF-8. */
export const readAuditFile = (relativePath: string): string =>
  readFileSync(join(AUDIT_DIR, relativePath), 'utf8');

/** Reads the emitted Vite module manifest. */
export const readViteManifest = (): ViteManifest =>
  JSON.parse(readAuditFile('.vite/manifest.json')) as ViteManifest;

/** Lists files under the audit output (or a subdirectory) with POSIX separators. */
export const listAuditFiles = (relativeDirectory = ''): string[] => {
  const absoluteDirectory =
    relativeDirectory === '' ? AUDIT_DIR : join(AUDIT_DIR, relativeDirectory);
  if (!existsSync(absoluteDirectory)) return [];

  return readdirSync(absoluteDirectory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath =
      relativeDirectory === '' ? entry.name : `${relativeDirectory}/${entry.name}`;
    return entry.isDirectory() ? listAuditFiles(relativePath) : [relativePath];
  });
};

/**
 * Builds the private audit output in the production environment.
 *
 * Vitest runs with NODE_ENV=test; Workbox's generateSW then emits its raw
 * runtime without the injected precache manifest. Reproducing the production
 * environment makes the worker under audit the shipped one.
 */
export const buildAuditOutput = async (): Promise<void> => {
  rmSync(AUDIT_DIR, { recursive: true, force: true });
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    await build({
      root: process.cwd(),
      configFile: join(process.cwd(), 'vite.config.ts'),
      mode: 'production',
      logLevel: 'warn',
      // `manifest` is audit-only input; the production build does not ship it.
      build: { outDir: 'dist-audit', emptyOutDir: true, manifest: true },
    });
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
};

/** Keeps the private audit directory out of the repository and CI workspace. */
export const removeAuditOutput = (): void => {
  rmSync(AUDIT_DIR, { recursive: true, force: true });
};