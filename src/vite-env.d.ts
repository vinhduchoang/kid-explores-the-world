/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

/**
 * Build-stamp constants injected by Vite `define` (see `vite.config.ts`).
 * They are compile-time literals: never fetched, never read from package.json
 * at runtime, and never mutated.
 */
declare const __APP_VERSION__: string;
declare const __GIT_SHA__: string;
declare const __BUILD_TIME__: string;
declare const __SCHEMA_VERSION__: number;
declare const __BUILD_ENV__: import('./platform/build/buildStamp').BuildEnvironment;