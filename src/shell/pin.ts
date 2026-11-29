import type { Settings } from '../platform/contract';
import { PinInputError, requireFourDigitPin } from './pinPolicy';

/**
 * The parent PIN credential path (BR-15, CK-17; AD-10).
 *
 * A parent PIN is four digits, hashed with PBKDF2-SHA256 (random 16-byte salt,
 * 210 000 iterations, 256-bit key); only that salted credential is persisted
 * and the plaintext PIN never survives a call frame. `crypto.subtle` is
 * required and the module fails closed without it. The threat model is
 * accidental kid access, so verification folds every derived byte before
 * answering rather than comparing strings. The four-digit input rule lives in
 * `pinPolicy.ts`; this module re-exports its public names so callers keep a
 * single `./pin` import.
 */

/** The public four-digit input policy, defined in `pinPolicy.ts`. */
export { isFourDigitPin, PinInputError } from './pinPolicy';

/** The persisted credential, shaped to the contract's `Settings.pin`. */
export type PinCredential = NonNullable<Settings['pin']>;

/** The one supported credential format version. */
export const PIN_CREDENTIAL_VERSION = 1;

/** PBKDF2 work factor; 210k keeps verify fast for a parent, slow for a kid. */
export const DEFAULT_PBKDF2_ITERATIONS = 210_000;

/** Random salt length in bytes. */
export const PBKDF2_SALT_BYTES = 16;

/** The digest PBKDF2 derives with; named in the credential for future upgrades. */
const PBKDF2_HASH = 'SHA-256';

/** Derived key length in bits. */
const PBKDF2_KEY_BITS = 256;

/** PBKDF2 cannot run here (insecure context or stripped build); access is refused. */
export class PinCryptoUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PinCryptoUnavailableError';
  }
}

/**
 * Hash options. `iterations` exists for unit tests only; production callers
 * never pass it and `salt` pins a fixed salt when a test needs determinism.
 */
export type HashPinOptions = {
  salt?: Uint8Array;
  iterations?: number;
};

/** Returns true exactly when `crypto.subtle` is reachable on this platform. */
export const hasSubtleCrypto = (): boolean => {
  const cryptoLike = (globalThis as { crypto?: Partial<Crypto> }).crypto;
  return typeof cryptoLike?.subtle !== 'undefined';
};

/** Resolves `crypto.subtle`, refusing access (failing closed) when absent. */
const requireSubtleCrypto = (): SubtleCrypto => {
  const subtle = (globalThis as { crypto?: Partial<Crypto> }).crypto?.subtle;
  if (!subtle) {
    throw new PinCryptoUnavailableError(
      'PBKDF2 needs crypto.subtle; refusing parent access on this device.',
    );
  }
  return subtle;
};

/** Encodes bytes as unpadded base64, the credential's wire format. */
const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
};

/** Decodes the credential's base64 fields back to bytes. */
const base64ToBytes = (value: string): Uint8Array => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

/**
 * Derives the 256-bit key for one PIN attempt. On verify the iteration count
 * comes from the stored credential, so a future work-factor upgrade keeps old
 * credentials verifiable.
 */
const derivePinBytes = async (
  pin: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> => {
  const subtle = requireSubtleCrypto();
  const material = await subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: PBKDF2_HASH },
    material,
    PBKDF2_KEY_BITS,
  );
  return new Uint8Array(bits);
};

/** Guards the credential shape so a corrupt record can never open the area. */
const isWellFormedCredential = (credential: PinCredential): boolean =>
  credential.v === PIN_CREDENTIAL_VERSION &&
  credential.alg === 'PBKDF2-SHA256' &&
  Number.isInteger(credential.iterations) &&
  credential.iterations > 0 &&
  typeof credential.salt === 'string' &&
  credential.salt.length > 0 &&
  typeof credential.hash === 'string' &&
  credential.hash.length > 0;

/**
 * Hashes a four-digit PIN into the persisted credential with a fresh random
 * salt. A non-four-digit PIN throws, and a platform without `crypto.subtle`
 * (or a secure random source) refuses with `PinCryptoUnavailableError`.
 */
export const hashPin = async (
  pin: string,
  options: HashPinOptions = {},
): Promise<PinCredential> => {
  requireFourDigitPin(pin);

  const randoms = (globalThis as { crypto?: Partial<Crypto> }).crypto;
  if (!randoms?.getRandomValues) {
    throw new PinCryptoUnavailableError('A secure random source is required to set a PIN.');
  }

  const iterations = options.iterations ?? DEFAULT_PBKDF2_ITERATIONS;
  const salt = options.salt ?? randoms.getRandomValues(new Uint8Array(PBKDF2_SALT_BYTES));
  if (salt.length !== PBKDF2_SALT_BYTES) {
    throw new PinInputError('The PIN salt must be 16 bytes.');
  }

  const hash = bytesToBase64(await derivePinBytes(pin, salt, iterations));
  return { v: PIN_CREDENTIAL_VERSION, alg: 'PBKDF2-SHA256', iterations, salt: bytesToBase64(salt), hash };
};

/**
 * Verifies a PIN attempt against the stored credential. A wrong PIN, a
 * malformed credential, or a failed decode all resolve `false` (refuse
 * access) instead of throwing; only the boundary (non-four-digit input) and a
 * missing `crypto.subtle` throw.
 */
export const verifyPin = async (pin: string, credential: PinCredential): Promise<boolean> => {
  requireFourDigitPin(pin);
  if (!isWellFormedCredential(credential)) {
    return false;
  }

  let salt: Uint8Array;
  let expected: Uint8Array;
  try {
    salt = base64ToBytes(credential.salt);
    expected = base64ToBytes(credential.hash);
  } catch {
    return false;
  }

  const actual = await derivePinBytes(pin, salt, credential.iterations);
  if (actual.length !== expected.length) {
    return false;
  }

  // Non-short-circuit: every byte participates, so the answer is uniform.
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected[index] ^ actual[index];
  }
  return difference === 0;
};