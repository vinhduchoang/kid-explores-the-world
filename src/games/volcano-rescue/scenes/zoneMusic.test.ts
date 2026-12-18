import { describe, expect, it } from 'vitest';

import { ZONES } from '../storyState';
import {
  SNAP_TONE,
  ZONE_MOTIFS,
  playToolSnap,
  playZoneMotif,
  stopZoneMotif,
} from './zoneMusic';

/**
 * The synthesized zone motifs (CK-19, ADR-4).
 *
 * The game ships no audio files and makes no network call: each zone's map
 * song is an authored Web Audio note table. Silence is always safe — a missing
 * or blocked audio context must never throw into the scene.
 */

describe('the zone motif recipes', () => {
  it('covers exactly the three zones', () => {
    expect(Object.keys(ZONE_MOTIFS)).toEqual([...ZONES]);
  });

  it('keeps every note authored, ordered, and audible', () => {
    for (const zone of ZONES) {
      const motif = ZONE_MOTIFS[zone];
      expect(motif.notes.length).toBeGreaterThan(0);
      for (const note of motif.notes) {
        expect(note.frequency).toBeGreaterThan(0);
        expect(note.startMs).toBeGreaterThanOrEqual(0);
        expect(note.durationMs).toBeGreaterThan(0);
        expect(note.gain).toBeGreaterThan(0);
        expect(note.gain).toBeLessThanOrEqual(0.1);
      }
    }
  });

  it('reports the motif length from its last note, not a guess', () => {
    for (const zone of ZONES) {
      const motif = ZONE_MOTIFS[zone];
      const lastEnd = Math.max(...motif.notes.map((note) => note.startMs + note.durationMs));
      expect(motif.totalMs).toBe(lastEnd);
    }
  });

  it('gives each zone a distinct motif so the child can hear the travel', () => {
    const signatures = ZONES.map((zone) =>
      ZONE_MOTIFS[zone].notes.map((note) => note.frequency).join(','),
    );
    expect(new Set(signatures).size).toBe(ZONES.length);
  });

  it('carries no audio file path or remote URL, only note data', () => {
    const serialized = JSON.stringify(ZONE_MOTIFS);

    expect(serialized).not.toMatch(/https?:/i);
    expect(serialized).not.toMatch(/\.(mp3|wav|ogg|m4a|aac|flac|opus|weba)\b/i);
    expect(serialized).not.toMatch(/fetch|XMLHttpRequest/);
  });

  it('pins the snap click as a short quiet blip', () => {
    expect(SNAP_TONE.frequency).toBeGreaterThan(0);
    expect(SNAP_TONE.seconds).toBeLessThanOrEqual(0.2);
    expect(SNAP_TONE.gain).toBeLessThanOrEqual(0.1);
  });
});

describe('silence safety', () => {
  it('never throws when the audio context is unavailable', () => {
    expect(() => playZoneMotif('village')).not.toThrow();
    expect(typeof playZoneMotif('repair-station')).toBe('boolean');
    expect(() => playToolSnap()).not.toThrow();
    expect(() => stopZoneMotif()).not.toThrow();
  });
});