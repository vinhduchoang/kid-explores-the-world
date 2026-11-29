/**
 * Original synthesized sound recipes: the single inventory of every effect.
 *
 * These are note and noise definitions, not audio files (BR-9, Key Decision
 * #8). `AudioManager` turns a recipe into Web Audio nodes at play time; the
 * provenance manifest lists every ID here as `LicenseRef-Synthesized`, so a
 * recipe that ships without a source module cannot slip through the gate.
 *
 * Nothing in this module touches the Web Audio API, the DOM, storage, or the
 * network: it is pure data that unit tests and the provenance audit can read
 * without a browser audio context.
 */

/** Every effect the platform can synthesize, in stable manifest order. */
export const SFX_NAMES = [
  'tap',
  'cheer',
  'pop',
  'whoosh',
  'rumble',
  'eruption',
  'waterHiss',
  'sprout',
  'robotBeep',
  'correct',
  'napping',
] as const;

export type SfxName = (typeof SFX_NAMES)[number];

/** One oscillator voice with a pitch glide and an attack/decay envelope. */
export type ToneLayer = {
  kind: 'tone';
  wave: OscillatorType;
  /** Starting frequency in Hz. */
  from: number;
  /** Frequency reached at the end of the layer; omitted holds `from`. */
  to?: number;
  /** Layer length in seconds. */
  seconds: number;
  /** Peak gain in 0..1; effects are deliberately soft for a young child. */
  peak: number;
  /** Seconds to wait before this layer starts. */
  delay?: number;
};

/** One filtered noise burst, used for whooshes, hisses, and rumbles. */
export type NoiseLayer = {
  kind: 'noise';
  filter: BiquadFilterType;
  /** Filter cutoff in Hz at the start of the burst. */
  frequency: number;
  /** Cutoff reached at the end of the burst; omitted holds `frequency`. */
  filterTo?: number;
  /** Burst length in seconds. */
  seconds: number;
  /** Peak gain in 0..1. */
  peak: number;
  /** Seconds to wait before this burst starts. */
  delay?: number;
};

export type SfxLayer = ToneLayer | NoiseLayer;

/** A named effect plus a short human description for the provenance entry. */
export type SfxRecipe = {
  id: SfxName;
  description: string;
  layers: readonly SfxLayer[];
};

/** Builds a tone layer with `delay` defaulting to zero. */
const tone = (
  wave: OscillatorType,
  from: number,
  to: number | undefined,
  seconds: number,
  peak: number,
  delay = 0,
): ToneLayer => ({ kind: 'tone', wave, from, to, seconds, peak, delay });

/** Builds a noise layer with `delay` defaulting to zero. */
const noise = (
  filter: BiquadFilterType,
  frequency: number,
  filterTo: number | undefined,
  seconds: number,
  peak: number,
  delay = 0,
): NoiseLayer => ({ kind: 'noise', filter, frequency, filterTo, seconds, peak, delay });

/**
 * Every recipe, keyed by its manifest ID. `satisfies` makes a missing recipe a
 * compile error, so the record and the name union can never drift apart.
 */
export const SFX_RECIPES = {
  tap: {
    id: 'tap',
    description: 'A short, soft upward blip for a single tap.',
    layers: [tone('triangle', 880, 1320, 0.08, 0.28)],
  },
  cheer: {
    id: 'cheer',
    description: 'A rising four-note fanfare for a completed step.',
    layers: [
      tone('triangle', 523.25, 523.25, 0.14, 0.34),
      tone('triangle', 659.25, 659.25, 0.14, 0.34, 0.12),
      tone('triangle', 783.99, 783.99, 0.14, 0.34, 0.24),
      tone('triangle', 1046.5, 1046.5, 0.28, 0.36, 0.36),
    ],
  },
  pop: {
    id: 'pop',
    description: 'A quick bubble pop with a falling pitch.',
    layers: [tone('sine', 220, 80, 0.1, 0.3)],
  },
  whoosh: {
    id: 'whoosh',
    description: 'A filtered noise sweep for a fast movement.',
    layers: [noise('bandpass', 500, 2200, 0.35, 0.32)],
  },
  rumble: {
    id: 'rumble',
    description: 'A low underground rumble before the volcano stirs.',
    layers: [
      tone('sine', 55, 42, 0.9, 0.36),
      noise('lowpass', 180, 120, 0.85, 0.28, 0.05),
    ],
  },
  eruption: {
    id: 'eruption',
    description: 'A soft boom with a noisy burst for the eruption moment.',
    layers: [
      tone('triangle', 90, 45, 0.6, 0.4),
      noise('lowpass', 420, 900, 1, 0.34, 0.04),
    ],
  },
  waterHiss: {
    id: 'waterHiss',
    description: 'A gentle hiss for water meeting hot rock.',
    layers: [noise('highpass', 1400, 2600, 0.7, 0.24)],
  },
  sprout: {
    id: 'sprout',
    description: 'Two rising notes for a new flower sprouting.',
    layers: [
      tone('triangle', 523.25, 783.99, 0.18, 0.3),
      tone('triangle', 783.99, 1046.5, 0.24, 0.3, 0.16),
    ],
  },
  robotBeep: {
    id: 'robotBeep',
    description: 'Two square-wave beeps for the little robot.',
    layers: [
      tone('square', 440, 880, 0.1, 0.18),
      tone('square', 660, 660, 0.1, 0.18, 0.14),
    ],
  },
  correct: {
    id: 'correct',
    description: 'A warm two-note ding for a correct choice.',
    layers: [
      tone('triangle', 783.99, 783.99, 0.16, 0.32),
      tone('triangle', 1046.5, 1046.5, 0.26, 0.32, 0.12),
    ],
  },
  napping: {
    id: 'napping',
    description: 'A soft descending pair for a game that is napping.',
    layers: [
      tone('sine', 392, 330, 0.3, 0.26),
      tone('sine', 330, 262, 0.42, 0.26, 0.22),
    ],
  },
} satisfies Record<SfxName, SfxRecipe>;

/** Iteration order for tests and audits; IDs match the manifest exactly. */
export const SFX_RECIPE_LIST: readonly SfxRecipe[] = Object.values(SFX_RECIPES);