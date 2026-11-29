import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  collectDiagnostics,
  readInstalledVoices,
  readVoiceAvailability,
  type DiagnosticErrorEntry,
} from './localDiagnostics';

/**
 * The local diagnostics surface (CK-57; design §14.9): a synchronous
 * aggregation of every display field, voice availability per language, and
 * network silence. The bounded error buffer is covered by
 * `localErrorBuffer.test.ts`.
 */

const STAMP = {
  appVersion: '1.2.3',
  gitSha: 'abc1234',
  buildTime: '2026-01-01T00:00:00.000Z',
  schemaVersion: 1,
  environment: 'production',
} as const;

const errorAt = (index: number): DiagnosticErrorEntry => ({
  at: 1_000 + index,
  source: 'game',
  message: `boom ${index}`,
});

/** Installs a speechSynthesis stand-in whose voice read throws. */
const stubThrowingVoices = (): void => {
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => {
        throw new Error('synthesis unavailable');
      },
    },
  });
};

describe('collectDiagnostics aggregation', () => {
  it('aggregates every field from the snapshot', () => {
    const report = collectDiagnostics({
      stamp: STAMP,
      storageKind: 'memory',
      persistence: 'denied',
      estimate: { usage: 209_715, quota: 1_048_576 },
      voices: [
        { name: 'Alva', lang: 'vi-VN', voiceURI: 'alva', localService: true, default: false },
      ],
      errors: [errorAt(2), errorAt(1)],
      serviceWorkerState: 'waiting',
      updateWaiting: true,
    });

    expect(report).toEqual({
      appVersion: '1.2.3',
      gitSha: 'abc1234',
      buildTime: '2026-01-01 00:00 UTC',
      schemaVersion: '1',
      environment: 'production',
      storageKind: 'memory',
      persistence: 'denied',
      usageBytes: 209_715,
      quotaBytes: 1_048_576,
      voices: { en: false, vi: true },
      lastError: errorAt(2),
      serviceWorkerState: 'waiting',
      updateWaiting: true,
    });
  });

  it('degrades undefined inputs to defined display values', () => {
    const report = collectDiagnostics({
      stamp: STAMP,
      storageKind: 'indexeddb',
      persistence: null,
      estimate: null,
      voices: [],
      errors: [],
      serviceWorkerState: 'unsupported',
      updateWaiting: false,
    });

    expect(report.persistence).toBe('unknown');
    expect(report.usageBytes).toBeNull();
    expect(report.quotaBytes).toBeNull();
    expect(report.lastError).toBeNull();
    expect(report.voices).toEqual({ en: false, vi: false });
  });
});

describe('voice availability', () => {
  it('prefers the installed voice matching a language, per the shared policy', () => {
    const voices = [
      { name: 'Google US English', lang: 'en-US', voiceURI: 'en-1', localService: true, default: false },
      { name: 'Alva', lang: 'vi-VN', voiceURI: 'vi-1', localService: true, default: false },
    ];

    expect(readVoiceAvailability(voices)).toEqual({ en: true, vi: true });
  });

  it('reports a language missing when no readable voice matches', () => {
    const voices = [
      { name: 'Alva', lang: 'vi-VN', voiceURI: 'vi-1', localService: true, default: false },
    ];

    expect(readVoiceAvailability(voices)).toEqual({ en: false, vi: true });
  });
});

describe('readInstalledVoices', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    Reflect.deleteProperty(window, 'speechSynthesis');
  });

  it('returns the voices the platform currently exposes', () => {
    const voices = [
      { name: 'Alva', lang: 'vi-VN', voiceURI: 'alva', localService: true, default: false },
    ];
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => voices },
    });

    expect(readInstalledVoices()).toEqual(voices);
  });

  it('logs the swallowed probe failure during development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubThrowingVoices();

    expect(readInstalledVoices()).toEqual([]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('speechSynthesis.getVoices() failed'),
      expect.any(Error),
    );
  });

  it('stays silent in production while reporting no voices', () => {
    vi.stubEnv('DEV', false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    stubThrowingVoices();

    expect(readInstalledVoices()).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('network silence', () => {
  it('the module source performs no fetch, XHR, WebSocket, or beacon activity', () => {
    const sources = import.meta.glob(['./localDiagnostics.ts'], {
      eager: true,
      query: '?raw',
      import: 'default',
    }) as Record<string, string>;

    expect(sources['./localDiagnostics.ts']).not.toMatch(/fetch|XMLHttpRequest|WebSocket|sendBeacon/);
  });
});