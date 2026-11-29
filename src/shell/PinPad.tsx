import { useState, type JSX } from 'react';

import type { BilingualText } from '../platform/contract';
import { BilingualText as BilingualPair } from '../platform/content/BilingualText';
import {
  closeButton,
  pinConfirmTitle,
  pinEnterTitle,
  pinSetTitle,
  pinUnavailable,
} from '../platform/content/ui-strings';

/**
 * The custom four-digit PIN keypad (BR-15, CK-17).
 *
 * The pad is presentational and stateless across entries: it collects exactly
 * four digits and reports them with `onEnter`, then clears. The gate owns what
 * a submission means (set, confirm, verify), so the pad never stores the PIN
 * beyond one entry and never displays a stored value — the dot row shows only
 * how many digits have been typed. Every key is a 96 px+ target.
 */

export type PinPadMode = 'set' | 'confirm' | 'verify';

/** The bilingual title per mode, from the shared UI string table. */
const PIN_PAD_TITLES: Record<PinPadMode, BilingualText> = {
  set: pinSetTitle,
  confirm: pinConfirmTitle,
  verify: pinEnterTitle,
};

/** Digit keys in keypad order; backspace and close render separately. */
const PIN_PAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const;

/** The PIN is four digits, so exactly four entry dots render. */
const ENTRY_DOT_COUNT = 4;

/** One dot per PIN digit; a dot fills as its digit is typed. */
const EntryDots = ({ count }: { count: number }): JSX.Element => (
  <div className="pin-pad__digits" data-testid="pin-dots" aria-hidden="true">
    {Array.from({ length: ENTRY_DOT_COUNT }, (_, index) => (
      <span
        key={index}
        className={`pin-pad__dot${index < count ? ' pin-pad__dot--filled' : ''}`}
        data-testid="pin-dot"
        data-filled={String(index < count)}
      />
    ))}
  </div>
);

export type PinPadProps = {
  mode: PinPadMode;
  /** The one error line; non-null shows the pair with the shake animation. */
  error: BilingualText | null;
  /** Incremented on each failed attempt so the shake animation replays. */
  shakeKey: number;
  /** Fails closed: shows the unavailable line and no keypad. */
  unavailable: boolean;
  /** Reports exactly four digits; the pad then clears its entry. */
  onEnter: (pin: string) => void;
  /** The parent's escape route back to the clubhouse. */
  onClose: () => void;
};

export const PinPad = ({
  mode,
  error,
  shakeKey,
  unavailable,
  onEnter,
  onClose,
}: PinPadProps): JSX.Element => {
  const [digits, setDigits] = useState('');

  const pressDigit = (digit: string): void => {
    if (digits.length >= 4) {
      return;
    }
    const entry = digits + digit;
    if (entry.length === 4) {
      onEnter(entry);
      setDigits('');
      return;
    }
    setDigits(entry);
  };

  const pressBackspace = (): void => {
    setDigits((current) => current.slice(0, -1));
  };

  return (
    <div
      className="pin-pad"
      data-testid="pin-pad"
      data-mode={mode}
      role="dialog"
      aria-modal="true"
      aria-label={PIN_PAD_TITLES[mode].display}
    >
      <div className="pin-pad__frame">
        <BilingualPair text={PIN_PAD_TITLES[mode]} size="title" />

        <div
          key={`error-${shakeKey}`}
          className={`pin-pad__error${error ? ' pin-pad__error--shake' : ''}`}
          data-testid="pin-error"
          aria-live="polite"
        >
          {error ? <BilingualPair text={error} size="caption" /> : null}
        </div>

        {unavailable ? (
          <BilingualPair text={pinUnavailable} size="body" />
        ) : (
          <>
            <EntryDots count={digits.length} />
            <div className="pin-pad__keys">
              {PIN_PAD_DIGITS.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className="pin-pad__key"
                  data-testid={`pin-key-${digit}`}
                  aria-label={digit}
                  onClick={() => pressDigit(digit)}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                className="pin-pad__key pin-pad__key--backspace"
                data-testid="pin-key-backspace"
                aria-label="Backspace"
                onClick={pressBackspace}
              >
                ⌫
              </button>
            </div>
          </>
        )}

        <button type="button" className="pin-pad__close" data-testid="pin-close" onClick={onClose}>
          <BilingualPair text={closeButton} size="caption" />
        </button>
      </div>
    </div>
  );
};