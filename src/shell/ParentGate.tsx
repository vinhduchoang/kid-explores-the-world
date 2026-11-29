import { useCallback, useRef, useState, type JSX } from 'react';

import type { BilingualText } from '../platform/contract';
import { BilingualText as BilingualPair } from '../platform/content/BilingualText';
import {
  parentGearLabel,
  parentHoldHint,
  pinIncorrect,
  pinMismatch,
} from '../platform/content/ui-strings';
import { settingsStore, useSettingsStore } from '../platform/storage/settingsStore';
import { useNavigation } from './navigation';
import { PinPad, type PinPadMode } from './PinPad';
import { hashPin, hasSubtleCrypto, PinCryptoUnavailableError, verifyPin } from './pin';
import { shellStore } from './store';
import { useHoldToActivate } from './useHoldToActivate';

import './parentGate.css';

/**
 * The kid-proof parent gate (BR-15, CK-17, CK-39).
 *
 * The hub corner shows the gear with a progress ring. A completed 3-second
 * hold opens the PIN pad: first run collects and confirms a PIN (a mismatch
 * restarts setup; there is no fail route), later runs verify. A correct PIN
 * unlocks the parent area in memory and navigates. Every failure — a wrong
 * PIN, a lost credential, an unavailable crypto path — closes the pad, keeps
 * the store locked, and leaves the kid in the clubhouse.
 */

/** The gate's guarded states; only `idle` keeps the pad closed. */
type GateStep = 'idle' | 'unavailable' | 'set' | 'confirm' | 'verify';

/** The pad modes map straight onto the steps that show a keypad. */
const padModeFor = (step: GateStep): PinPadMode =>
  step === 'idle' || step === 'unavailable' ? ('verify' as const) : step;

/** The progress disc fill: 0..1 becomes a clockwise conic sweep. */
const ringBackground = (progress: number): string =>
  `conic-gradient(var(--guide-accent) ${Math.round(progress * 360)}deg, transparent 0deg)`;

export const ParentGate = (): JSX.Element => {
  const navigation = useNavigation();
  const storedPin = useSettingsStore((state) => state.settings.pin);
  const pinRef = useRef(storedPin);
  pinRef.current = storedPin;

  const [step, setStep] = useState<GateStep>('idle');
  const [error, setError] = useState<BilingualText | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const pendingPinRef = useRef<string | null>(null);

  const { handlers, progress, reset } = useHoldToActivate({
    onActivate: () => {
      // The hold completed: first run sets a PIN, later runs verify; a
      // platform without crypto shows the fail-closed message instead.
      pendingPinRef.current = null;
      setError(null);
      setStep(hasSubtleCrypto() ? (pinRef.current ? 'verify' : 'set') : 'unavailable');
    },
  });

  /** Closes the pad and unlocks in memory first, then navigates. */
  const openParentArea = useCallback((): void => {
    setStep('idle');
    setError(null);
    reset();
    shellStore.getState().unlockParentArea();
    navigation.navigateToParentArea();
  }, [navigation, reset]);

  /** A failed attempt: pad closes, gate stays locked, kid stays in the clubhouse. */
  const failClosed = useCallback((): void => {
    setStep('idle');
    setError(pinIncorrect);
    reset();
    shellStore.getState().lockParentArea();
  }, [reset]);

  /** The parent's explicit exit; the same locked return to the clubhouse. */
  const closePad = useCallback((): void => {
    setStep('idle');
    setError(null);
    reset();
    shellStore.getState().lockParentArea();
  }, [reset]);

  const handleEnter = useCallback(
    async (entered: string): Promise<void> => {
      try {
        if (step === 'set') {
          pendingPinRef.current = entered;
          setError(null);
          setStep('confirm');
          return;
        }
        if (step === 'confirm') {
          if (entered !== pendingPinRef.current) {
            // A mismatch restarts setup; closing is always available, no dead end.
            pendingPinRef.current = null;
            setError(pinMismatch);
            setShakeKey((current) => current + 1);
            setStep('set');
            return;
          }
          await settingsStore.getState().setPinCredential(await hashPin(entered));
          openParentArea();
          return;
        }

        const credential = settingsStore.getState().settings.pin;
        if (!credential) {
          // The credential vanished mid-session; the next attempt starts setup.
          setError(null);
          setStep('set');
          return;
        }
        if (await verifyPin(entered, credential)) {
          openParentArea();
          return;
        }
        failClosed();
      } catch (failure) {
        if (failure instanceof PinCryptoUnavailableError) {
          setError(null);
          setStep('unavailable');
          return;
        }
        if (import.meta.env.DEV) {
          console.warn('[parent-gate] The gate stays closed after a failed check.', failure);
        }
        failClosed();
      }
    },
    [step, openParentArea, failClosed],
  );

  const padOpen = step !== 'idle';

  return (
    <div className="parent-gate-entry" data-testid="parent-gate">
      <button
        type="button"
        className="parent-gate__gear"
        data-testid="parent-gate-gear"
        aria-label={parentGearLabel.display}
        {...handlers}
      >
        <span
          className="parent-gate__ring"
          data-testid="parent-gate-ring"
          aria-hidden="true"
          style={{ background: ringBackground(progress) }}
        />
        <span className="parent-gate__core" aria-hidden="true" />
        <img className="parent-gate__gear-icon" src="/assets/hub/gear.svg" alt="" aria-hidden="true" />
      </button>

      {padOpen ? (
        <PinPad
          mode={padModeFor(step)}
          error={error}
          shakeKey={shakeKey}
          unavailable={step === 'unavailable'}
          onEnter={(entered) => void handleEnter(entered)}
          onClose={closePad}
        />
      ) : (
        <div
          className="parent-gate__hint"
          data-testid="parent-gate-hint"
          role={error ? 'alert' : undefined}
        >
          <BilingualPair text={error ?? parentHoldHint} size="caption" />
        </div>
      )}
    </div>
  );
};