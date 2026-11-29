/**
 * The one bilingual renderer for every kid and parent surface.
 *
 * Display language goes first and large; the mother language sits smaller
 * directly beneath. Games never draw text on the Phaser canvas: overlays, hub,
 * parent tabs, speech bubbles, and word cards all render through this
 * component (Key Decision #5).
 */

import type { JSX } from 'react';

import type { BilingualText as BilingualTextContent } from '../contract';

/** The five type scales; each maps to its own CSS variant class. */
export type BilingualTextSize = 'hero' | 'title' | 'body' | 'caption' | 'word';

export type BilingualTextProps = {
  text: BilingualTextContent;
  size?: BilingualTextSize;
  /** The wrapper element; defaults to a block `div`. */
  as?: keyof JSX.IntrinsicElements;
  /** Extra wrapper classes for layout at the call site. */
  className?: string;
};

/** Stable class names; global.css owns their typography. */
const WRAPPER_CLASS = 'bilingual';
const DISPLAY_CLASS = 'bilingual__display';
const MOTHER_CLASS = 'bilingual__mother';

/**
 * Renders one pair as a wrapper containing the display line and then the mother
 * line. The mother line is unconditional: a missing voice, a failed image, or a
 * storage warning never hides it (BR-12, BR-14, CK-13).
 *
 * There are no pointer handlers or hidden state, so nothing about the pair can
 * gate a kid interaction on reading.
 */
export const BilingualText = ({
  text,
  size = 'body',
  as: Element = 'div',
  className,
}: BilingualTextProps): JSX.Element => {
  const wrapperClassName = [WRAPPER_CLASS, `bilingual--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Element className={wrapperClassName}>
      <span className={DISPLAY_CLASS} data-testid="bilingual-display">
        {text.display}
      </span>
      <span className={MOTHER_CLASS} data-testid="bilingual-mother">
        {text.mother}
      </span>
    </Element>
  );
};