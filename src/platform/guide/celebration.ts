/**
 * The celebration visuals shared by every cheering surface (CK-14, CK-24).
 *
 * The guide overlay and the hub sticker wall render the same brand confetti.
 * Keeping the palette and the layout formula here means a colour or spacing
 * change lands once instead of drifting between two hand-written copies.
 *
 * Everything is plain data and pure arithmetic: no DOM, React, or storage
 * imports, so any renderer can consume the pieces.
 */

/** The brand celebration palette; confetti pieces cycle through it in order. */
export const CELEBRATION_COLORS: readonly string[] = [
  '#ffd166',
  '#ef476f',
  '#06d6a0',
  '#118ab2',
  '#f78c6b',
];

/** One confetti piece as CSS-ready values; the renderer only applies them. */
export type CelebrationPiece = {
  /** Horizontal position as a CSS percentage; pieces fall from the top. */
  readonly left: string;
  /** Animation delay as a CSS time; neighbouring pieces stagger. */
  readonly delay: string;
  /** Piece fill colour from {@link CELEBRATION_COLORS}. */
  readonly color: string;
};

/** The numbers that decide one confetti layout, tuned per celebration surface. */
export type CelebrationLayout = {
  /** How many pieces fall. */
  readonly count: number;
  /** Horizontal distance between consecutive pieces, in percent. */
  readonly spread: number;
  /** Position of the first piece, in percent. */
  readonly offset: number;
  /** How many delay values cycle before the stagger pattern repeats. */
  readonly delaySteps: number;
};

/** Seconds between neighbouring delay steps; keeps the stagger gentle. */
const STAGGER_SECONDS = 0.06;

/**
 * Lays pieces out deterministically: a layout always yields the same
 * positions, delays, and colours, so a celebration render never flickers
 * between mounts and tests can assert exact values.
 */
export const layoutCelebrationPieces = (
  layout: CelebrationLayout,
): readonly CelebrationPiece[] =>
  Array.from({ length: layout.count }, (_, index) => ({
    left: `${(index * layout.spread + layout.offset) % 100}%`,
    delay: `${(index % layout.delaySteps) * STAGGER_SECONDS}s`,
    color: CELEBRATION_COLORS[index % CELEBRATION_COLORS.length],
  }));