import { formatBuildStamp, type BuildStamp } from '../build/buildStamp';
import type { LanguageCode } from '../contract/index';
import { selectVoice } from '../guide/voiceSelection';
import type { ServiceWorkerState } from '../pwa/usePwaUpdate';
import type { BackendKind } from '../storage/db';
import type { PersistenceRequest, StorageEstimate } from '../storage/durability';

/**
 * Local diagnostics for the parent About tab (CK-57; design §14.9).
 *
 * Everything here is synchronous, on-device, and reporting-free: a bounded
 * buffer holds the newest error messages, window listeners and the game
 * failure path feed it, and `collectDiagnostics` aggregates a snapshot into
 * the display report. Nothing loads over the network, uploads, or persists.
 * An entry stores only a timestamp, a source tag, and a clipped message, so
 * PIN material, content, or progress can never be captured (BR-24).
 */

/** Where one recorded error came from; rendered purely as data. */
export type ErrorSource = 'window-error' | 'unhandledrejection' | 'game';

/** One buffered error: a timestamp, a source tag, and a clipped message. */
export type DiagnosticErrorEntry = {
  at: number;
  source: ErrorSource;
  message: string;
};

/** The buffer keeps only this many recent errors (design §14.9). */
export const MAX_ERROR_ENTRIES = 10;

/** Messages are clipped so a hostile payload cannot bloat the buffer. */
export const MAX_ERROR_MESSAGE_LENGTH = 200;

/** Same-message records within this window collapse into one (listener + mount). */
export const DUPLICATE_ERROR_WINDOW_MS = 1_000;

const errorBuffer: DiagnosticErrorEntry[] = [];

/** Reduces any thrown value to one bounded message string. */
const normalizeMessage = (error: unknown): string => {
  const raw = error instanceof Error ? error.message : String(error);
  const message = raw.trim() === '' ? 'Unknown error' : raw.trim();
  return message.length > MAX_ERROR_MESSAGE_LENGTH
    ? `${message.slice(0, MAX_ERROR_MESSAGE_LENGTH)}…`
    : message;
};

/**
 * Records one error into the bounded buffer. Only the normalized message is
 * kept; the raw error object is discarded, so any secret it carried dies here.
 */
export const recordDiagnosticError = (
  error: unknown,
  source: ErrorSource,
  at: number = Date.now(),
): void => {
  const message = normalizeMessage(error);
  const newest = errorBuffer.at(-1);
  if (newest && newest.message === message && at - newest.at <= DUPLICATE_ERROR_WINDOW_MS) {
    return;
  }
  errorBuffer.push({ at, source, message });
  if (errorBuffer.length > MAX_ERROR_ENTRIES) {
    errorBuffer.shift();
  }
};

/** The buffered errors, newest first, as copies a caller cannot corrupt. */
export const readErrorBuffer = (): DiagnosticErrorEntry[] =>
  errorBuffer.toReversed().map((entry) => ({ ...entry }));

/** Test seam: clears the buffer between scenarios. */
export const resetErrorBuffer = (): void => {
  errorBuffer.length = 0;
};

let installedCleanup: (() => void) | null = null;

/** Records only the message of a window error; the event itself is discarded. */
const onWindowError = (event: ErrorEvent): void => {
  recordDiagnosticError(event.error ?? new Error(event.message), 'window-error');
};

/** Records only the reason of an unhandled rejection; the event is discarded. */
const onUnhandledRejection = (event: PromiseRejectionEvent): void => {
  recordDiagnosticError(event.reason, 'unhandledrejection');
};

/** Removes the two window listeners once, restoring the uninstalled state. */
const removeDiagnosticsListeners = (): void => {
  window.removeEventListener('error', onWindowError);
  window.removeEventListener('unhandledrejection', onUnhandledRejection);
  installedCleanup = null;
};

/**
 * Attaches the two window listeners once and returns their removal function.
 * Boot calls this so every session — even a memory-fallback one — feeds the
 * buffer. The listeners record only the message: the event object itself is
 * never read beyond `error`/`reason`.
 */
export const installDiagnosticsListeners = (): (() => void) => {
  if (installedCleanup) {
    return installedCleanup;
  }
  window.addEventListener('error', onWindowError);
  window.addEventListener('unhandledrejection', onUnhandledRejection);
  installedCleanup = removeDiagnosticsListeners;
  return installedCleanup;
};

/** Everything the About tab observes in this render, for the display report. */
export type DiagnosticsInput = {
  /** The compile-time stamp (`readBuildStamp()`). */
  stamp: BuildStamp;
  /** IndexedDB or the in-memory fallback selected by boot. */
  storageKind: BackendKind;
  /** The boot persistence probe result; null until it settles. */
  persistence: PersistenceRequest | null;
  /** Latest `navigator.storage.estimate()`, or null when unavailable. */
  estimate: StorageEstimate | null;
  /** Installed voices at render time. */
  voices: readonly SpeechSynthesisVoice[];
  /** The error buffer, newest first. */
  errors: readonly DiagnosticErrorEntry[];
  /** Coarse service-worker lifecycle from the PWA hook. */
  serviceWorkerState: ServiceWorkerState;
  /** A newer build is waiting for the parent's confirmation. */
  updateWaiting: boolean;
};

/** Per-language voice availability, keyed by the two language codes. */
export type VoiceAvailability = Record<LanguageCode, boolean>;

/** The aggregated, display-ready report the Diagnostics section renders. */
export type DiagnosticsReport = {
  appVersion: string;
  gitSha: string;
  buildTime: string;
  schemaVersion: string;
  environment: string;
  storageKind: BackendKind;
  /** `unknown` while the boot probe has not settled. */
  persistence: PersistenceRequest | 'unknown';
  /** Raw bytes, or null when the estimate was unavailable. */
  usageBytes: number | null;
  quotaBytes: number | null;
  voices: VoiceAvailability;
  /** The newest buffered error, or null when the buffer is empty. */
  lastError: DiagnosticErrorEntry | null;
  serviceWorkerState: ServiceWorkerState;
  updateWaiting: boolean;
};

/** Whether one readable voice exists per language, by the shared policy. */
export const readVoiceAvailability = (
  voices: readonly SpeechSynthesisVoice[],
): VoiceAvailability => ({
  en: selectVoice(voices, 'en') !== undefined,
  vi: selectVoice(voices, 'vi') !== undefined,
});

/** The installed voices at this moment; a missing API counts as none. */
export const readInstalledVoices = (): SpeechSynthesisVoice[] => {
  try {
    return window.speechSynthesis?.getVoices() ?? [];
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[diagnostics] speechSynthesis.getVoices() failed; reporting no voices.', error);
    return [];
  }
};

/** Formats one entry as message and ISO time, deterministic for tests. */
export const formatErrorEntry = (entry: DiagnosticErrorEntry): string =>
  `${entry.message} — ${new Date(entry.at).toISOString()}`;

/** Human-sized megabytes for the estimate row. */
export const formatBytes = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/** Aggregates the snapshot; pure and synchronous, like the rest of the module. */
export const collectDiagnostics = (input: DiagnosticsInput): DiagnosticsReport => {
  const stamp = formatBuildStamp(input.stamp);
  return {
    appVersion: stamp.appVersion,
    gitSha: stamp.gitSha,
    buildTime: stamp.buildTime,
    schemaVersion: stamp.schemaVersion,
    environment: stamp.environment,
    storageKind: input.storageKind,
    persistence: input.persistence ?? 'unknown',
    usageBytes: input.estimate?.usage ?? null,
    quotaBytes: input.estimate?.quota ?? null,
    voices: readVoiceAvailability(input.voices),
    lastError: input.errors[0] ?? null,
    serviceWorkerState: input.serviceWorkerState,
    updateWaiting: input.updateWaiting,
  };
};