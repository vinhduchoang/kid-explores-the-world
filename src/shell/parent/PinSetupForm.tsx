import { useRef, useState, type JSX } from 'react';

import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  backupPinRequiredNotice,
  pinConfirmTitle,
  pinMismatch,
  pinSetTitle,
  pinSetupInvalid,
  pinSetupSubmit,
  pinUnavailable,
} from '../../platform/content/ui-strings';
import { settingsStore } from '../../platform/storage/settingsStore';
import { hashPin, isFourDigitPin } from '../pin';

/**
 * The inline new-PIN flow shown after a backup import (CK-56; design §14.9).
 *
 * An import clears the stored PIN (`applyRestore` removes `settings:pin`), so
 * before anything else happens the parent must set a new one. This form is the
 * set-then-confirm flow with the same policy as the gate (`pinPolicy.ts` and
 * `hashPin`), but it reuses only the policy: the full-screen gate pad stays the
 * gate's. The plaintext PIN lives for one state field and is hashed the moment
 * the confirmation matches; a mismatch restarts setup with no fail state.
 */

export type PinSetupFormProps = {
  /** Called after the credential was stored, so the section can confirm it. */
  onSaved: () => void;
};

export const PinSetupForm = ({ onSaved }: PinSetupFormProps): JSX.Element => {
  const [step, setStep] = useState<'set' | 'confirm'>('set');
  const [value, setValue] = useState('');
  const [error, setError] = useState<BilingualText | null>(null);
  const [busy, setBusy] = useState(false);
  const firstPinRef = useRef<string | null>(null);

  const title = step === 'set' ? pinSetTitle : pinConfirmTitle;

  /** Collects digits only; the four-digit rule is enforced at submit. */
  const changeValue = (next: string): void => {
    setValue(next.replace(/\D/g, '').slice(0, 4));
  };

  const submit = async (): Promise<void> => {
    const entered = value;
    setValue('');
    if (step === 'set') {
      if (!isFourDigitPin(entered)) {
        setError(pinSetupInvalid);
        return;
      }
      firstPinRef.current = entered;
      setError(null);
      setStep('confirm');
      return;
    }
    if (!isFourDigitPin(entered) || entered !== firstPinRef.current) {
      // A short or mismatching confirmation restarts setup; never a dead end.
      setError(isFourDigitPin(entered) ? pinMismatch : pinSetupInvalid);
      firstPinRef.current = null;
      setStep('set');
      return;
    }
    setBusy(true);
    try {
      await settingsStore.getState().setPinCredential(await hashPin(entered));
      onSaved();
    } catch (failure) {
      if (import.meta.env.DEV) {
        console.warn('[parent] the new PIN could not be stored.', failure);
      }
      setError(pinUnavailable);
      firstPinRef.current = null;
      setStep('set');
      setBusy(false);
    }
  };

  return (
    <div className="pin-setup" data-testid="backup-pin-required" role="status">
      <BilingualPair text={backupPinRequiredNotice} size="body" />
      <div className="pin-setup__prompt">
        <label className="pin-setup__field" htmlFor="backup-pin-input">
          <BilingualPair text={title} size="caption" as="span" />
          <input
            id="backup-pin-input"
            className="pin-setup__input"
            data-testid="backup-pin-input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={value}
            disabled={busy}
            onChange={(event) => changeValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                void submit();
              }
            }}
          />
        </label>
        <button
          type="button"
          className="pin-setup__submit touch-target"
          data-testid="backup-pin-submit"
          disabled={busy}
          onClick={() => void submit()}
        >
          <BilingualPair text={pinSetupSubmit} size="caption" as="span" />
        </button>
      </div>
      <div className="pin-setup__error" data-testid="backup-pin-error" aria-live="polite">
        {error ? <BilingualPair text={error} size="caption" /> : null}
      </div>
    </div>
  );
};