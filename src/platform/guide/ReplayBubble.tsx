import type { JSX } from 'react';

import { replayLastLine } from '../content/ui-strings';

/** What the always-available replay control needs from the caller. */
export type ReplayBubbleProps = {
  /** Repeats the last full display sentence; silent before anything was spoken. */
  onReplay: () => void;
};

/**
 * The always-available replay control (CK-11, CK-34).
 *
 * It is a single 96 px icon button, so a pre-reading child can find it without
 * reading and hit it with a thumb. The accessible name carries both languages.
 */
export const ReplayBubble = ({ onReplay }: ReplayBubbleProps): JSX.Element => (
  <button
    type="button"
    className="replay-bubble touch-target"
    data-testid="replay-bubble"
    aria-label={`${replayLastLine.display}. ${replayLastLine.mother}`}
    onClick={onReplay}
  >
    <img src="/assets/hub/speech-bubble.svg" alt="" aria-hidden="true" />
  </button>
);