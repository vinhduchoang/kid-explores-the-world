/**
 * Pure pins and toolchain checks for the dependency audit
 * (`src/platform/pinnedDependencies.test.ts`; CK-43).
 *
 * Reproducible installs require three agreements: every declared version is an
 * exact semver, the lockfile resolves each declared version to the same value,
 * and `.nvmrc`/`engines.node`/`packageManager` describe one supported toolchain.
 */

/** An exact `major.minor.patch` version, optionally carrying a prerelease tag. */
export const EXACT_SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** A package-name to exact-version map. */
export type DependencyMap = Readonly<Record<string, string>>;

/** The manifest fields the pin checks read. */
export type PackageManifest = {
  version?: string;
  packageManager?: string;
  engines?: { node?: string };
  dependencies?: DependencyMap;
  devDependencies?: DependencyMap;
  scripts?: Record<string, string>;
};

type LockPackage = {
  version?: string;
  dependencies?: DependencyMap;
  devDependencies?: DependencyMap;
};

/** The lockfile fields the pin checks read. */
export type Lockfile = {
  lockfileVersion?: number;
  packages?: Record<string, LockPackage>;
};

const DEPENDENCY_GROUPS = ['dependencies', 'devDependencies'] as const;

/** Dependencies whose declared version is not exact. */
export const findNonExactVersions = (packageJson: PackageManifest): string[] =>
  DEPENDENCY_GROUPS.flatMap((group) =>
    Object.entries(packageJson[group] ?? {})
      .filter(([, version]) => !EXACT_SEMVER.test(version))
      .map(([name, version]) => `${group}.${name} is "${version}"`),
  );

/** Parses `major.minor.patch` (a lone major becomes `major.0.0`). */
const parseVersion = (value: string): number[] | undefined => {
  const match = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(value);
  return match === null
    ? undefined
    : [Number(match[1]), Number(match[2] ?? 0), Number(match[3] ?? 0)];
};

/** Compares two parsed versions. */
const compareVersions = (left: number[], right: number[]): number =>
  left[0] - right[0] || left[1] - right[1] || left[2] - right[2];

/** True when one `>=x.y.z <major` (or open-ended) alternative accepts a version. */
const acceptsAlternative = (alternative: string, version: number[]): boolean => {
  const match = /^>=(\d+(?:\.\d+){0,2})(?:\s+<(\d+(?:\.\d+){0,2}))?$/.exec(alternative.trim());
  if (match === null) {
    return false;
  }
  const minimum = parseVersion(match[1]);
  const below = match[2] === undefined ? undefined : parseVersion(match[2]);
  const atLeastMinimum = minimum !== undefined && compareVersions(version, minimum) >= 0;
  const belowCeiling = below === undefined || compareVersions(version, below) < 0;
  return atLeastMinimum && belowCeiling;
};

/** True when the Node engine range accepts the `.nvmrc` version. */
export const engineAccepts = (nodeRange: string, version: string): boolean => {
  const parsed = parseVersion(version);
  return parsed !== undefined && nodeRange.split('||').some((part) => acceptsAlternative(part, parsed));
};

/** Toolchain issues across `engines.node`, `.nvmrc`, and `packageManager`. */
export const findToolchainIssues = (packageJson: PackageManifest, nvmrc: string): string[] => {
  const issues: string[] = [];
  const nodeRange = packageJson.engines?.node ?? '';
  const nvmrcVersion = nvmrc.trim();

  if (nodeRange === '') {
    issues.push('engines.node is missing');
  }
  if (!EXACT_SEMVER.test(nvmrcVersion)) {
    issues.push(`.nvmrc "${nvmrcVersion}" is not an exact version`);
  } else if (!engineAccepts(nodeRange, nvmrcVersion)) {
    issues.push(`.nvmrc ${nvmrcVersion} is outside engines.node "${nodeRange}"`);
  }
  if (!/^npm@\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(packageJson.packageManager ?? '')) {
    issues.push('packageManager must pin npm to an exact version');
  }
  return issues;
};

/** Differences between the manifest, the lockfile root, and the resolved tree. */
export const findLockfileMismatches = (
  packageJson: PackageManifest,
  lockfile: Lockfile,
): string[] => {
  const root = lockfile.packages?.[''];
  if (root === undefined) {
    return ['lockfile has no root package record'];
  }

  const issues: string[] = [];
  if (root.version !== packageJson.version) {
    issues.push(`root version ${root.version} does not match ${packageJson.version}`);
  }
  if ((lockfile.lockfileVersion ?? 0) < 2) {
    issues.push('lockfileVersion must be 2 or newer');
  }

  for (const group of DEPENDENCY_GROUPS) {
    const declared = packageJson[group] ?? {};
    const lockedAtRoot = root[group] ?? {};
    for (const [name, version] of Object.entries(declared)) {
      if (lockedAtRoot[name] !== version) {
        issues.push(`${group}.${name} root pin is "${lockedAtRoot[name]}"`);
      }
      const resolved = lockfile.packages?.[`node_modules/${name}`]?.version;
      if (resolved !== version) {
        issues.push(`${group}.${name} resolves ${resolved}`);
      }
    }
    for (const name of Object.keys(lockedAtRoot)) {
      if (!Object.hasOwn(declared, name)) {
        issues.push(`${group}.${name} is only in the lockfile root`);
      }
    }
  }
  return issues;
};