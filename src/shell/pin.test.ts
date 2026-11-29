import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_PBKDF2_ITERATIONS,
  hashPin,
  hasSubtleCrypto,
  isFourDigitPin,
  PinCryptoUnavailableError,
  PinInputError,
  PBKDF2_SALT_BYTES,
  verifyPin,
} from './pin';

/**
 * PIN hashing and verification (BR-15, CK-17). BVA on the digit count:
 * 3 and 5 rejected, 4 accepted; the credential stores no plaintext; wrong
 * PINs and malformed credentials fail closed; distinct salts yield distinct
 * hashes. The iterations override keeps every case fast; the default work
 * factor is verified once.
 */

const TEST_ITERATIONS = 1_000;

const hashFast = (pin: string): ReturnType<typeof hashPin> =>
  hashPin(pin, { iterations: TEST_ITERATIONS });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('pin length boundary (BVA)', () => {
  it('accepts exactly 4 digits (B)', () => {
    expect(isFourDigitPin('1234')).toBe(true);
    expect(isFourDigitPin('0000')).toBe(true);
    expect(isFourDigitPin('9999')).toBe(true);
  });

  it('rejects 3 digits (B-1)', () => {
    expect(isFourDigitPin('123')).toBe(false);
    expect(isFourDigitPin('')).toBe(false);
  });

  it('rejects 5 digits (B+1)', () => {
    expect(isFourDigitPin('12345')).toBe(false);
  });

  it('rejects non-digit input of any length', () => {
    expect(isFourDigitPin('12a4')).toBe(false);
    expect(isFourDigitPin('123 4')).toBe(false);
    expect(isFourDigitPin('12.4')).toBe(false);
  });

  it('hashPin rejects 3-digit and 5-digit input at the boundary', async () => {
    await expect(hashPin('123', { iterations: TEST_ITERATIONS })).rejects.toBeInstanceOf(
      PinInputError,
    );
    await expect(hashPin('12345', { iterations: TEST_ITERATIONS })).rejects.toBeInstanceOf(
      PinInputError,
    );
  });

  it('verifyPin rejects non-four-digit input at the boundary', async () => {
    const credential = await hashFast('1234');
    await expect(verifyPin('123', credential)).rejects.toBeInstanceOf(PinInputError);
    await expect(verifyPin('12345', credential)).rejects.toBeInstanceOf(PinInputError);
  });
});

describe('credential shape', () => {
  it('stores the PBKDF2-SHA256 fields with salt and iterations', async () => {
    const credential = await hashFast('1234');

    expect(credential).toMatchObject({
      v: 1,
      alg: 'PBKDF2-SHA256',
      iterations: TEST_ITERATIONS,
    });
    expect(credential.salt).toMatch(/^[A-Za-z0-9+/=]+$/);
    expect(credential.hash).toMatch(/^[A-Za-z0-9+/=]+$/);
    // 16 bytes of salt and a 256-bit key encode to 24 and 44 base64 chars.
    expect(credential.salt.length).toBeGreaterThanOrEqual(20);
    expect(credential.hash.length).toBeGreaterThanOrEqual(40);
  });

  it('uses 210 000 iterations by default', async () => {
    expect(await hashPin('4321')).toMatchObject({ iterations: DEFAULT_PBKDF2_ITERATIONS });
  });

  it('never contains the plaintext PIN anywhere in the credential', async () => {
    const credential = await hashFast('1234');
    const serialized = JSON.stringify(credential);

    expect(serialized).not.toContain('1234');
  });
});

describe('verification', () => {
  it('verifies the correct PIN', async () => {
    const credential = await hashFast('1234');

    await expect(verifyPin('1234', credential)).resolves.toBe(true);
  });

  it('rejects a wrong PIN without throwing', async () => {
    const credential = await hashFast('1234');

    await expect(verifyPin('9999', credential)).resolves.toBe(false);
    await expect(verifyPin('1235', credential)).resolves.toBe(false);
  });

  it('two hashes of the same PIN use distinct salts and hashes', async () => {
    const first = await hashFast('1234');
    const second = await hashFast('1234');

    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);
    await expect(verifyPin('1234', first)).resolves.toBe(true);
    await expect(verifyPin('1234', second)).resolves.toBe(true);
  });

  it('a fixed salt reproduces the same hash (deterministic with an injected salt)', async () => {
    const salt = new Uint8Array(PBKDF2_SALT_BYTES).fill(7);

    const first = await hashPin('1234', { salt, iterations: TEST_ITERATIONS });
    const second = await hashPin('1234', { salt, iterations: TEST_ITERATIONS });

    expect(second.hash).toBe(first.hash);
  });

  it('refuses malformed credentials without throwing', async () => {
    const credential = await hashFast('1234');

    await expect(
      verifyPin('1234', { ...credential, alg: 'PLAINTEXT' as 'PBKDF2-SHA256' }),
    ).resolves.toBe(false);
    await expect(verifyPin('1234', { ...credential, iterations: 0 })).resolves.toBe(false);
    await expect(verifyPin('1234', { ...credential, salt: 'not-base64!!' })).resolves.toBe(false);
    await expect(verifyPin('1234', { ...credential, hash: '' })).resolves.toBe(false);
  });
});

describe('fail closed without crypto.subtle', () => {
  it('hashPin refuses to set a PIN', async () => {
    vi.stubGlobal('crypto', {});

    expect(hasSubtleCrypto()).toBe(false);
    await expect(hashPin('1234', { iterations: TEST_ITERATIONS })).rejects.toBeInstanceOf(
      PinCryptoUnavailableError,
    );
  });

  it('verifyPin refuses access', async () => {
    const credential = await hashFast('1234');
    vi.stubGlobal('crypto', {});

    await expect(verifyPin('1234', credential)).rejects.toBeInstanceOf(
      PinCryptoUnavailableError,
    );
  });

  it('reports subtle crypto available when the platform provides it', () => {
    expect(hasSubtleCrypto()).toBe(true);
  });
});