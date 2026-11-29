// @vitest-environment node

import { describe, expect, it } from 'vitest';

import { findNetworkViolations } from '../test/networkChecks';
import { listRepoFiles, readRepoFile, type RepoTextFile } from '../test/repoFile';

/**
 * Zero-network source audit (CK-9, CK-40; BR-16; design §9).
 *
 * Every shipped runtime module is scanned after comments are stripped: comment
 * URLs are documentation, not request targets. The allowlist is limited to the
 * W3C namespace IRIs (identifiers, never fetched). The detector is proven to
 * fail on a synthetic request marker and to ignore a documented URL.
 */

/**
 * Shipped runtime code (TypeScript and CSS) plus the HTML entry, excluding
 * tests, fixtures, and test helpers. CSS is included because a remote font or
 * background would be a request even when no script calls `fetch`.
 */
const runtimeFiles = (): RepoTextFile[] => [
  ...listRepoFiles('src')
    .filter(
      (path) =>
        /\.(?:tsx?|css)$/.test(path) &&
        !/\.test\./.test(path) &&
        !path.includes('/__fixtures__/') &&
        !path.startsWith('src/test/'),
    )
    .map((path) => ({ path, text: readRepoFile(path) })),
  { path: 'index.html', text: readRepoFile('index.html') },
];

describe('runtime source network scan', () => {
  const files = runtimeFiles();

  it('scans the shipped runtime, the HTML entry, and the stylesheets', () => {
    const paths = files.map((file) => file.path);

    expect(files.length).toBeGreaterThan(0);
    expect(paths).toContain('src/main.tsx');
    expect(paths).toContain('index.html');
    expect(paths).toContain('src/styles/global.css');
  });

  it('finds no fetch, XHR, WebSocket, beacon, analytics SDK, or remote URL', () => {
    expect(findNetworkViolations(files)).toEqual([]);
  });

  it('ignores a URL that only appears in a comment', () => {
    const documented: RepoTextFile = {
      path: 'src/doc.ts',
      text: [
        '// See https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API',
        '/** https://example.com/design */',
        'export const answer = 42;',
      ].join('\n'),
    };

    expect(findNetworkViolations([documented])).toEqual([]);
  });

  it.each([
    ['fetch', 'export const load = () => fetch("/data.json");'],
    ['XMLHttpRequest', 'const request = new XMLHttpRequest();'],
    ['WebSocket', 'const socket = new WebSocket("wss://example.com");'],
    ['sendBeacon', 'navigator.sendBeacon("/log", "x");'],
    ['analytics SDK', 'gtag("event", "play");'],
    ['remote URL', 'const remote = "https://cdn.example.com/art.svg";'],
  ])('flags a synthetic %s', (_label, source) => {
    expect(findNetworkViolations([{ path: 'src/evil.ts', text: source }])).not.toEqual([]);
  });
});