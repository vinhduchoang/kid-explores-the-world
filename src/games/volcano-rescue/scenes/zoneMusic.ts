/**
 * The three synthesized zone motifs and the snap click, inline Web Audio only
 * (CK-19, ADR-4): authored, deterministic note tables in the game's one audio
 * owner. Silence never throws — every audio failure logs in DEV and play
 * continues (log-before-swallowing, CK-27).
 */
import { createDevLogger } from '../../../platform/contract';
import type { ZoneId } from '../storyState';

/** One authored note: a fixed pitch, start, length, and quiet peak gain. */
export type MotifNote = {
  readonly frequency: number;
  readonly startMs: number;
  readonly durationMs: number;
  readonly gain: number;
};

/** One zone's map song: a waveform and its fixed notes. */
export type ZoneMotif = {
  readonly wave: OscillatorType;
  readonly notes: readonly MotifNote[];
  readonly totalMs: number;
};

/** Builds a note with a young child's quiet peak gain by default. */
const note = (
  frequency: number,
  startMs: number,
  durationMs: number,
  gain = 0.05,
): MotifNote => ({ frequency, startMs, durationMs, gain });

/** Locks the motif length to its last note, so a recipe cannot under-report. */
const motif = (wave: OscillatorType, notes: readonly MotifNote[]): ZoneMotif => ({
  wave,
  notes,
  totalMs: Math.max(...notes.map((entry) => entry.startMs + entry.durationMs)),
});

/**
 * The three zone motifs: warm village pentatonic, a workshop rise, and a low
 * lava-front pulse. Every value is authored; nothing is generated at runtime.
 */
export const ZONE_MOTIFS: Readonly<Record<ZoneId, ZoneMotif>> = {
  village: motif('triangle', [
    note(523.25, 0, 260),
    note(587.33, 280, 260),
    note(659.25, 560, 320),
    note(783.99, 900, 380),
    note(659.25, 1300, 420),
  ]),
  'repair-station': motif('sine', [
    note(392, 0, 180),
    note(493.88, 200, 180),
    note(587.33, 400, 180),
    note(493.88, 600, 180),
    note(659.25, 800, 340),
  ]),
  'lava-front': motif('sine', [
    note(220, 0, 420),
    note(261.63, 440, 420),
    note(329.63, 880, 500),
    note(220, 1400, 620),
  ]),
};

/** The snap click: one short bright blip when a part clicks into place. */
export const SNAP_TONE = { frequency: 880, seconds: 0.1, gain: 0.06 } as const;

/** A short, quiet tool blip; kept below every motif's peak. */
const PEAK_GAIN = 0.08;

let audioContext: AudioContext | null = null;
let audioUnavailable = false;
let activeOscillators: OscillatorNode[] = [];
let currentMotifZone: ZoneId | null = null; // the motif currently scheduled

/** Keeps a swallowed audio failure observable in development only. */
const logDev = createDevLogger('volcano-rescue');

/** Creates the context on the first gesture, or remembers that it cannot. */
const getAudioContext = (): AudioContext | null => {
  if (audioContext !== null) return audioContext;
  if (audioUnavailable || typeof AudioContext === 'undefined') {
    audioUnavailable = true;
    return null;
  }
  try {
    return (audioContext = new AudioContext());
  } catch (error) {
    audioUnavailable = true;
    logDev('an audio context could not be created; the motif is silent.', error);
    return null;
  }
};

const resumeIfSuspended = (context: AudioContext): void => {
  if (context.state !== 'suspended') return;
  void context.resume().catch((error: unknown) => {
    logDev('the audio context could not resume; the motif is silent.', error);
  });
};

const scheduleOscillator = (
  context: AudioContext,
  wave: OscillatorType,
  frequency: number,
  startAt: number,
  durationSeconds: number,
  peakGain: number,
): OscillatorNode => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const attack = Math.min(0.02, durationSeconds / 2);
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(Math.min(peakGain, PEAK_GAIN), startAt + attack);
  gain.gain.linearRampToValueAtTime(0.0001, startAt + durationSeconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + durationSeconds);
  return oscillator;
};

/** Stops the current motif without throwing when the context is gone. */
export const stopZoneMotif = (): void => {
  currentMotifZone = null;
  const stopping = activeOscillators;
  activeOscillators = [];
  for (const oscillator of stopping) {
    try {
      oscillator.stop();
    } catch (error) {
      logDev('a finished motif oscillator could not be stopped.', error);
    }
  }
};

/**
 * Plays one zone motif, stopping the previous one; false when audio is
 * unavailable. The call is idempotent per zone: a repeated request only
 * re-attempts a suspended-context resume, so the kit may retry the motif
 * from every tap without audible restarts.
 */
export const playZoneMotif = (zone: ZoneId): boolean => {
  if (currentMotifZone !== zone) {
    stopZoneMotif();
  }
  const context = getAudioContext();
  if (context === null) return false;
  if (currentMotifZone === zone) {
    resumeIfSuspended(context);
    return true;
  }
  try {
    resumeIfSuspended(context);
    const recipe = ZONE_MOTIFS[zone];
    const startAt = context.currentTime + 0.02;
    activeOscillators = recipe.notes.map((entry) =>
      scheduleOscillator(
        context,
        recipe.wave,
        entry.frequency,
        startAt + entry.startMs / 1000,
        entry.durationMs / 1000,
        entry.gain,
      ),
    );
    currentMotifZone = zone;
    return true;
  } catch (error) {
    logDev('a zone motif could not be scheduled; play continues.', error);
    return false;
  }
};

/** Plays the short snap click; returns false when audio is unavailable. */
export const playToolSnap = (): boolean => {
  const context = getAudioContext();
  if (context === null) return false;
  try {
    resumeIfSuspended(context);
    scheduleOscillator(
      context,
      'triangle',
      SNAP_TONE.frequency,
      context.currentTime + 0.01,
      SNAP_TONE.seconds,
      SNAP_TONE.gain,
    );
    return true;
  } catch (error) {
    logDev('the snap click could not play; play continues.', error);
    return false;
  }
};