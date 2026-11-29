import type { JSX, ReactNode } from 'react';

import type { BilingualText as BilingualTextContent } from '../platform/contract';
import { BilingualText } from '../platform/content/BilingualText';
import { closeButton } from '../platform/content/ui-strings';

/**
 * The shared frame for the hub's two overlays (Word Garden and sticker wall).
 *
 * One dialog chrome, one bilingual title, and one 96 px close control. The
 * backdrop covers the canvas so a tap cannot reach a station behind an open
 * overlay, while the guide layer's celebration still renders above it.
 */

export type HubDialogProps = {
  title: BilingualTextContent;
  /** Stable test id for the dialog itself; the close control appends `-close`. */
  testId: string;
  onClose: () => void;
  children: ReactNode;
};

export const HubDialog = ({ title, testId, onClose, children }: HubDialogProps): JSX.Element => (
  <div className="hub-dialog-backdrop">
    <section
      className="hub-dialog"
      role="dialog"
      aria-modal="true"
      aria-label={title.display}
      data-testid={testId}
    >
      <header className="hub-dialog__header">
        <BilingualText text={title} size="title" />
        <button
          type="button"
          className="hub-dialog__close touch-target"
          data-testid={`${testId}-close`}
          aria-label={closeButton.display}
          onClick={onClose}
        >
          <BilingualText text={closeButton} size="caption" as="span" />
        </button>
      </header>
      {children}
    </section>
  </div>
);