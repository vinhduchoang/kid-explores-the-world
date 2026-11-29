import type { JSX } from 'react';

import type { BilingualText as BilingualTextContent } from '../platform/contract';
import { BilingualText } from '../platform/content/BilingualText';
import { hubWelcome, stickerWall, wordGarden } from '../platform/content/ui-strings';

/**
 * The clubhouse DOM layer above the Phaser canvas (CK-20, CK-24).
 *
 * The layer itself is pointer-transparent so taps still reach the stations;
 * only the two 96 px+ controls accept input. The top-right corner is reserved
 * for the shell's parent gear, which `Shell.tsx` renders over the hub slot.
 */

export type HubOverlayProps = {
  onOpenGarden: () => void;
  onOpenStickers: () => void;
};

type HubActionProps = {
  testId: string;
  icon: string;
  label: BilingualTextContent;
  onPress: () => void;
};

/** One icon + bilingual label control, large enough for a toddler's tap. */
const HubAction = ({ testId, icon, label, onPress }: HubActionProps): JSX.Element => (
  <button
    type="button"
    className="hub-overlay__action touch-target"
    data-testid={testId}
    aria-label={label.display}
    onClick={onPress}
  >
    <img className="hub-overlay__action-icon" src={icon} alt="" aria-hidden="true" />
    <BilingualText text={label} size="caption" as="span" />
  </button>
);

export const HubOverlay = ({ onOpenGarden, onOpenStickers }: HubOverlayProps): JSX.Element => (
  <div className="hub-overlay" data-testid="hub-overlay">
    <div className="hub-overlay__bubble" data-testid="hub-bubble" aria-live="polite">
      <img
        className="hub-overlay__bubble-icon"
        src="/assets/hub/speech-bubble.svg"
        alt=""
        aria-hidden="true"
      />
      <BilingualText text={hubWelcome} size="title" />
    </div>

    <div className="hub-overlay__actions">
      <HubAction
        testId="open-word-garden"
        icon="/assets/hub/garden.svg"
        label={wordGarden}
        onPress={onOpenGarden}
      />
      <HubAction
        testId="open-sticker-wall"
        icon="/assets/hub/sticker-star-3.svg"
        label={stickerWall}
        onPress={onOpenStickers}
      />
    </div>

    {/* The shell paints the real 3-second-hold gear over this reserved corner. */}
    <div className="hub-overlay__gear-space" data-hub-gear-space="true" aria-hidden="true" />
  </div>
);