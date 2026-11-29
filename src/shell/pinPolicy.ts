/**
 * The parent PIN input policy (BR-15, CK-17).
 *
 * A parent PIN is exactly four decimal digits. This module owns that rule and
 * the input error the credential API raises at its boundary; it stays free of
 * crypto so the policy can be reasoned about and reused on its own.
 */

/** Exactly four decimal digits; everything else is rejected at the boundary. */
const FOUR_DIGIT_PATTERN = /^\d{4}$/;

/** A non-four-digit PIN reached the credential API; the one input error it raises. */
export class PinInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PinInputError';
  }
}

/** True for exactly four decimal digits (BVA: 3 rejected, 4 accepted, 5 rejected). */
export const isFourDigitPin = (pin: string): boolean => FOUR_DIGIT_PATTERN.test(pin);

/** Throws for anything but a four-digit PIN; the single validation boundary. */
export const requireFourDigitPin = (pin: string): void => {
  if (!isFourDigitPin(pin)) {
    throw new PinInputError('The PIN must be exactly four digits.');
  }
};