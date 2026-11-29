import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

import {
  assertProductionStamp,
  resolveBuildEnvironment,
  type BuildStamp,
} from './src/platform/build/buildStamp.ts';
import { pwaOptions } from './src/platform/pwa/pwaOptions.ts';
import { SCHEMA_VERSION } from './src/platform/storage/defaults.ts';

const packageJson = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { version: string };

/** CI supplies GIT_SHA for archives without `.git`; local builds ask git. */
const readGitSha = (): string => {
  if (process.env.GIT_SHA) {
    return process.env.GIT_SHA;
  }
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    // A source archive without .git still builds; the release gate rejects
    // this documented fallback before anything reaches production.
    return 'unknown';
  }
};

export default defineConfig(({ mode }) => {
  // Build the stamp once, assert it, and inject exactly those values: the
  // artifact cannot claim a different stamp from the one that was checked.
  const buildStamp: BuildStamp = {
    appVersion: packageJson.version,
    gitSha: readGitSha(),
    buildTime: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
    environment: resolveBuildEnvironment(mode),
  };
  assertProductionStamp(buildStamp);

  return {
    // The production origin is the site root; a subpath deploy is unsupported.
    base: '/',
    define: {
      __APP_VERSION__: JSON.stringify(buildStamp.appVersion),
      __GIT_SHA__: JSON.stringify(buildStamp.gitSha),
      __BUILD_TIME__: JSON.stringify(buildStamp.buildTime),
      __SCHEMA_VERSION__: JSON.stringify(buildStamp.schemaVersion),
      __BUILD_ENV__: JSON.stringify(buildStamp.environment),
    },
    plugins: [
      react(),
      // The PWA contract lives in `pwaOptions.ts` so the manifest, icons, and
      // Workbox limits are asserted by `src/platform/pwa/pwaManifest.test.ts`.
      VitePWA(pwaOptions),
    ],
  };
});