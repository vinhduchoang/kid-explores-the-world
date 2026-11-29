#!/usr/bin/env node
/**
 * Reject an unsupported Node runtime before npm installs dependencies.
 *
 * The supported range is read from package.json `engines.node`, so this check
 * and the published engine declaration can never drift apart. Node 25 is
 * deliberately excluded: jsdom 31 and Vitest 5 do not support it.
 *
 * `--simulate-node <version>` replays the check for another version. The
 * toolchain test uses it to prove the range boundaries without switching
 * runtimes; installs never pass it.
 */
import { readFileSync } from 'node:fs';

const PACKAGE_JSON_URL = new URL('../package.json', import.meta.url);
const SIMULATE_NODE_FLAG = '--simulate-node';
// Comparators in engines may be partial ("<23"), so minor and patch are optional
// and default to 0 for comparison.
const VERSION_PATTERN = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/;

/** Parses a version string ("v22.22.2" or "23") into numeric parts. */
const parseVersion = (rawVersion) => {
  const match = VERSION_PATTERN.exec(rawVersion.trim());
  if (!match) {
    return null;
  }
  const [, major, minor = '0', patch = '0'] = match;
  return [major, minor, patch].map(Number);
};

/** Returns a negative, zero, or positive number like a comparator. */
const compareVersions = (left, right) => {
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return left[index] - right[index];
    }
  }
  return 0;
};

/** Evaluates one comparator such as ">=22.22.2" or "<23". */
const satisfiesComparator = (version, comparator) => {
  const match = /^(>=|<=|>|<|=)?\s*(.+)$/.exec(comparator);
  const target = match ? parseVersion(match[2]) : null;
  if (!target) {
    return false;
  }
  const order = compareVersions(version, target);
  switch (match[1] ?? '=') {
    case '>=':
      return order >= 0;
    case '<=':
      return order <= 0;
    case '>':
      return order > 0;
    case '<':
      return order < 0;
    default:
      return order === 0;
  }
};

/** True when the version satisfies at least one "||" comparator set. */
const isNodeVersionSupported = (rawVersion, supportedRange) => {
  const version = parseVersion(rawVersion);
  if (!version) {
    return false;
  }
  return supportedRange
    .split('||')
    .some((comparatorSet) =>
      comparatorSet
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .every((comparator) => satisfiesComparator(version, comparator)),
    );
};

const readRunningVersion = () => {
  const flagIndex = process.argv.indexOf(SIMULATE_NODE_FLAG);
  if (flagIndex === -1) {
    return process.version;
  }
  const simulatedVersion = process.argv[flagIndex + 1];
  if (!simulatedVersion) {
    console.error(`check-node: ${SIMULATE_NODE_FLAG} needs a version, e.g. v25.0.0`);
    process.exit(1);
  }
  return simulatedVersion;
};

const main = () => {
  const runningVersion = readRunningVersion();
  const { engines } = JSON.parse(readFileSync(PACKAGE_JSON_URL, 'utf8'));
  const supportedRange = engines?.node;

  if (!supportedRange) {
    console.error('check-node: package.json is missing engines.node.');
    process.exit(1);
  }

  if (isNodeVersionSupported(runningVersion, supportedRange)) {
    return;
  }

  console.error(
    [
      '',
      `Science Pups needs Node ${supportedRange}, but this process runs Node ${runningVersion}.`,
      'Node 25 is unsupported by jsdom 31 / Vitest 5.',
      'Install the version from .nvmrc (for example `nvm use`) and run the command again.',
      '',
    ].join('\n'),
  );
  process.exit(1);
};

main();