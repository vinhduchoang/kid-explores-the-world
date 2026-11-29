/**
 * Pure zero-network source checks (CK-9, CK-40; BR-16; design §9).
 *
 * Every shipped runtime module is scanned after comments are stripped: comment
 * URLs are documentation, not request targets. The allowlist is limited to the
 * W3C namespace IRIs (identifiers, never fetched). Keeping the detector beside
 * the other `*Checks` helpers lets the audit prove it against synthetic input.
 */

import type { RepoTextFile } from './repoFile';
import { stripSourceComments } from './typescriptSource';

const NETWORK_MARKERS: readonly { label: string; pattern: RegExp }[] = [
  { label: 'fetch()', pattern: /\bfetch\s*\(/ },
  { label: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/ },
  { label: 'WebSocket', pattern: /\bWebSocket\b/ },
  { label: 'sendBeacon', pattern: /\bsendBeacon\b/ },
  {
    label: 'analytics SDK',
    pattern: /\b(?:gtag|google-analytics|googletagmanager|mixpanel|amplitude|posthog|sentry|plausible|umami|hotjar|fullstory|heap|matomo|firebase)\b/i,
  },
];

/** Namespace identifiers in SVG/XML, not request targets. */
const ALLOWED_REMOTE_URL_PREFIXES = ['https://www.w3.org/'];

const REMOTE_URL = /https?:\/\/[^\s'"`)]+/gi;

/** Removes the small set of allowed specification URLs. */
const stripAllowedUrls = (text: string): string =>
  ALLOWED_REMOTE_URL_PREFIXES.reduce((remaining, prefix) => remaining.split(prefix).join(''), text);

/** Network markers and remote URLs in comment-stripped source. */
export const findNetworkViolations = (files: readonly RepoTextFile[]): string[] =>
  files.flatMap(({ path, text }) => {
    const code = stripAllowedUrls(stripSourceComments(text));
    const markers = NETWORK_MARKERS.filter((marker) => marker.pattern.test(code)).map(
      (marker) => `${path}: ${marker.label}`,
    );
    const urls = Array.from(code.matchAll(REMOTE_URL), (match) => `${path}: url ${match[0]}`);
    return [...markers, ...urls];
  });