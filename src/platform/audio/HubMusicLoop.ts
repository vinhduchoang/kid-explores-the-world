/**
 * The original soft hub loop: a gentle pentatonic arpeggio, synthesized.
 *
 * One pass schedules a fixed set of notes ahead of time and a single timeout
 * queues the next pass; there is no interval and no node allocation per frame.
 * `stop()` clears the timeout and silences every scheduled note, so navigating
 * out of the hub cannot leak timers or oscillators.
 */

import { startSynthNote, type ScheduledNote } from './synth';

/** The context and music bus to play through; null until unlock creates them. */
export type MusicLoopHost = {
  context: AudioContext | null;
  destination: AudioNode | null;
};

/** The soft pentatonic figure repeated in the clubhouse. */
const NOTES_HZ = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];
const NOTE_SECONDS = 0.6;
const NOTE_WAVE: OscillatorType = 'triangle';
const NOTE_PEAK = 0.16;

/** One full pass through the loop; exported so tests can advance time. */
export const MUSIC_LOOP_SECONDS = NOTES_HZ.length * NOTE_SECONDS;

/** Lead time before a scheduled note so the first beat is not late. */
const LEAD_SECONDS = 0.05;

export class HubMusicLoop {
  private readonly readHost: () => MusicLoopHost;
  /** Each note plus the `ended` handler that releases it. */
  private readonly scheduledNotes = new Map<ScheduledNote, () => void>();
  private requested = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** `readHost` is evaluated on every schedule so it always sees the live buses. */
  constructor(readHost: () => MusicLoopHost) {
    this.readHost = readHost;
  }

  /** Asks for the loop; safe before unlock, where it waits for a running context. */
  start(): void {
    if (this.requested) return;
    this.requested = true;
    this.scheduleNextBar();
  }

  /** Stops the loop and releases every timer and note it created. */
  stop(): void {
    this.requested = false;
    this.clearTimer();
    this.stopNotes();
  }

  /** Retries scheduling after unlock, when the loop was requested first. */
  resume(): void {
    this.scheduleNextBar();
  }

  /** True only while the loop is wanted, running, and not already scheduled. */
  private canPlay(): boolean {
    const { context, destination } = this.readHost();
    return this.requested && context !== null && destination !== null && context.state === 'running';
  }

  /** Schedules one bar and the one timeout that queues the next. */
  private scheduleNextBar(): void {
    if (!this.canPlay() || this.timer !== null) return;

    this.scheduleBar();
    // A failed bar stops the loop, so no further timeout is queued.
    if (!this.requested) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.scheduleNextBar();
    }, MUSIC_LOOP_SECONDS * 1000 - LEAD_SECONDS * 1000);
  }

  /** Schedules every note of one pass; notes are created per beat, not per frame. */
  private scheduleBar(): void {
    const { context, destination } = this.readHost();
    if (!context || !destination) return;

    const barStart = context.currentTime + LEAD_SECONDS;
    try {
      NOTES_HZ.forEach((frequency, index) => {
        const noteStart = barStart + index * NOTE_SECONDS;
        const note = startSynthNote(context, destination, {
          wave: NOTE_WAVE,
          frequency,
          startAt: noteStart,
          seconds: NOTE_SECONDS,
          peak: NOTE_PEAK,
        });
        const handleEnded = () => this.releaseNote(note);
        note.oscillator.addEventListener('ended', handleEnded, { once: true });
        this.scheduledNotes.set(note, handleEnded);
      });
    } catch (error) {
      // A closed or blocked context must not throw out of the loop timer.
      if (import.meta.env.DEV) {
        console.warn('[audio] a music bar could not be scheduled; the loop stops.', error);
      }
      this.stop();
    }
  }

  /** Disconnects a finished note so it cannot accumulate in the graph. */
  private releaseNote(note: ScheduledNote): void {
    this.scheduledNotes.delete(note);
    note.oscillator.disconnect();
    note.gain.disconnect();
  }

  /** Stops every scheduled note and releases its nodes. */
  private stopNotes(): void {
    for (const [note, handleEnded] of this.scheduledNotes) {
      note.oscillator.removeEventListener('ended', handleEnded);
      try {
        note.oscillator.stop();
      } catch (error) {
        // An oscillator that already ended cannot be stopped again.
        if (import.meta.env.DEV) {
          console.warn('[audio] a scheduled note could not be stopped during cleanup.', error);
        }
      }
      try {
        note.oscillator.disconnect();
        note.gain.disconnect();
      } catch (error) {
        // The context may already have released these nodes.
        if (import.meta.env.DEV) {
          console.warn('[audio] a released note could not be disconnected during cleanup.', error);
        }
      }
    }
    this.scheduledNotes.clear();
  }

  /** Clears the one loop timeout; there is no interval to leak. */
  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}