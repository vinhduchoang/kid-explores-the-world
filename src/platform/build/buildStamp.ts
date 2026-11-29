import { SCHEMA_VERSION } from '../storage/defaults.ts';

/** The only environments a build may claim to run in. */
export type BuildEnvironment = 'development' | 'e2e' | 'preview' | 'production';

/**
 * Typed build stamp for the shipped artifact.
 *
 * Every value is a compile-time constant injected by Vite `define`
 * (`vite.config.ts`) and declared in `src/vite-env.d.ts`. Reading the stamp is
 * pure: no `package.json` import, no filesystem access, and no network call.
 */
export type BuildStamp = {
  /** Application semver from `package.json` at build time. */
  appVersion: string;
  /** Short commit SHA; `'unknown'` when no repository metadata was available. */
  gitSha: string;
  /** Build time in UTC ISO 8601. */
  buildTime: string;
  /** Platform storage schema version at build time. */
  schemaVersion: number;
  /** Build mode, mapped to a closed set of environments. */
  environment: BuildEnvironment;
};

/** A production build may not ship any of these placeholder states. */
type BuildStampIssue =
  | 'placeholder-app-version'
  | 'missing-git-sha'
  | 'invalid-build-time'
  | 'schema-version-mismatch';

/** The canonical UTC ISO 8601 form produced by `Date.prototype.toISOString`. */
const UTC_ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/** True only for a timestamp that is valid and round-trips through UTC. */
const isUtcIsoTimestamp = (value: string): boolean => {
  if (!UTC_ISO_8601.test(value)) {
    return false;
  }
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString() === value;
};

/**
 * Maps a Vite mode to the closed set of build environments. Unknown modes are
 * production builds, so a typo cannot quietly relax the release gate.
 */
export const resolveBuildEnvironment = (mode: string): BuildEnvironment => {
  if (mode === 'development' || mode === 'e2e' || mode === 'preview') {
    return mode;
  }
  return 'production';
};

/** Lists every reason a stamp is not release-ready; empty means it is. */
const findBuildStampIssues = (stamp: BuildStamp): BuildStampIssue[] => {
  const issues: BuildStampIssue[] = [];
  const gitSha = stamp.gitSha.trim();

  if (stamp.appVersion === '0.0.0') {
    issues.push('placeholder-app-version');
  }
  if (gitSha === '' || gitSha.toLowerCase() === 'unknown') {
    issues.push('missing-git-sha');
  }
  if (!isUtcIsoTimestamp(stamp.buildTime)) {
    issues.push('invalid-build-time');
  }
  if (stamp.schemaVersion !== SCHEMA_VERSION) {
    issues.push('schema-version-mismatch');
  }
  return issues;
};

/**
 * Rejects a placeholder stamp in a production build and accepts every
 * development, preview, and e2e build (those may lack git metadata).
 *
 * The Vite config calls this before injecting the stamp, so a broken production
 * stamp fails the build instead of shipping an unidentifiable artifact.
 */
export const assertProductionStamp = (stamp: BuildStamp): void => {
  if (stamp.environment !== 'production') {
    return;
  }
  const issues = findBuildStampIssues(stamp);
  if (issues.length > 0) {
    throw new Error(`Production build stamp is not release-ready: ${issues.join(', ')}`);
  }
};

/**
 * Reads the injected build-stamp constants.
 *
 * The result is stable for a given build, which makes it safe to display in the
 * parent About tab and to assert in build-output tests.
 */
export const readBuildStamp = (): BuildStamp => ({
  appVersion: __APP_VERSION__,
  gitSha: __GIT_SHA__,
  buildTime: __BUILD_TIME__,
  schemaVersion: __SCHEMA_VERSION__,
  environment: __BUILD_ENV__,
});

/** Display strings for the About tab; formatted without locale-dependent APIs. */
export type FormattedBuildStamp = {
  appVersion: string;
  gitSha: string;
  buildTime: string;
  schemaVersion: string;
  environment: string;
};

/**
 * Formats the stamp for display as `YYYY-MM-DD HH:mm UTC`.
 *
 * An unparseable value is shown unchanged rather than hidden, so the parent can
 * still report what the artifact claims.
 */
const formatBuildTime = (value: string): string =>
  isUtcIsoTimestamp(value) ? `${value.slice(0, 16).replace('T', ' ')} UTC` : value;

/** Produces the stable, locale-independent strings the About tab renders. */
export const formatBuildStamp = (stamp: BuildStamp): FormattedBuildStamp => ({
  appVersion: stamp.appVersion,
  gitSha: stamp.gitSha,
  buildTime: formatBuildTime(stamp.buildTime),
  schemaVersion: String(stamp.schemaVersion),
  environment: stamp.environment,
});