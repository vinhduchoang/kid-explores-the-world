import { useRef, type JSX } from 'react';

import { BilingualText } from '../platform/content/BilingualText';
import { splashTapToPlay } from '../platform/content/ui-strings';

/**
 * The first-tap splash (CK-34).
 *
 * The whole screen is one 96 px+ tap area showing the bilingual "tap to play"
 * pair. The tap unlocks the audio context and warms up speech inside the
 * gesture (the iOS requirement), then enters the hub. A ref guard makes a
 * rapid double tap navigate exactly once.
 */

export type SplashScreenProps = {
  /** Creates or resumes the Web Audio context; idempotent and failure-safe. */
  unlockAudio: () => Promise<void>;
  /** Speaks one silent utterance so later narration is allowed. */
  warmUpVoice: () => void;
  /** Enters the clubhouse after the unlock attempt settles. */
  onStart: () => void;
};

/** Converts a synchronously throwing unlock into a settled promise. */
const settleUnlock = (unlockAudio: () => Promise<void>): Promise<void> => {
  try {
    return unlockAudio();
  } catch {
    return Promise.resolve();
  }
};

export const SplashScreen = ({
  unlockAudio,
  warmUpVoice,
  onStart,
}: SplashScreenProps): JSX.Element => {
  const startedRef = useRef(false);

  const handleTap = (): void => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;

    // Voice warm-up must stay inside the gesture; the audio unlock may settle
    // asynchronously, so navigation waits for it rather than the reverse.
    warmUpVoice();
    void settleUnlock(unlockAudio).then(onStart, onStart);
  };

  return (
    <button type="button" className="splash" data-testid="splash-screen" onClick={handleTap}>
      <BilingualText text={splashTapToPlay} size="hero" as="span" />
    </button>
  );
};