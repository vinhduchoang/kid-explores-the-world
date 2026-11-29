import type { JSX } from 'react';

import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  privacyDiagnosticsStay,
  privacyHostLogs,
  privacyLocalData,
  privacyNetworkTts,
  privacyNoAccounts,
} from '../../platform/content/ui-strings';

/**
 * The About privacy statement (CK-57; design §14.9), rendered as five
 * bilingual bullets in a fixed order: no accounts or analytics, local-only
 * storage, the Cloudflare host-log boundary, the device/OS network-TTS caveat,
 * and the on-screen-only diagnostics rule. No analytics or external error
 * reporting exists, so none is referenced here or anywhere else.
 */

/** The design §14.9 statement, one pair per sentence group, in display order. */
const PRIVACY_POINTS: readonly BilingualText[] = [
  privacyNoAccounts,
  privacyLocalData,
  privacyHostLogs,
  privacyNetworkTts,
  privacyDiagnosticsStay,
];

export const PrivacySection = (): JSX.Element => (
  <div className="privacy-section" data-testid="privacy-section">
    {PRIVACY_POINTS.map((point, index) => (
      <p key={index} className="privacy-section__point" data-testid={`privacy-point-${index + 1}`}>
        <BilingualPair text={point} size="caption" as="span" />
      </p>
    ))}
  </div>
);