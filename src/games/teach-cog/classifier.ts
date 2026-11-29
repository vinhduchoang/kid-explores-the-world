/**
 * The deterministic, sometimes-wrong sorter at the heart of Teach Cog.
 *
 * Cog does not understand sorting. It looks for the most recent example with
 * the probe's shape; when it has never seen that shape it copies the most
 * recent example's bin; with no examples at all it picks bin A. This tiny rule
 * can be confidently wrong, and one corrected example is enough to change its
 * next answer. Nothing here reads a clock, a random source, or the DOM, so the
 * same inputs always produce the same prediction (BR-COG-3, CK-23).
 */

/** Every toy shape Teach Cog ships. */
export const TOY_SHAPES = ['circle', 'square', 'triangle', 'star', 'hexagon'] as const;
export type ToyShape = (typeof TOY_SHAPES)[number];

/** Every toy colour Teach Cog ships. */
export const TOY_COLORS = ['red', 'blue'] as const;
export type ToyColor = (typeof TOY_COLORS)[number];

/** The two sorting bins; A is red, B is blue in this game's script. */
export const BIN_IDS = ['A', 'B'] as const;
export type BinId = (typeof BIN_IDS)[number];

/** A toy as the classifier sees it: a shape and a colour, nothing else. */
export type ToySpec = { shape: ToyShape; color: ToyColor };

/** One taught example: the toy plus the bin the child placed it in. */
export type SortExample = ToySpec & { bin: BinId };

/** Which rule produced a prediction; tests pin every branch. */
export type PredictionSource = 'shape-match' | 'last-example' | 'default';

/** The classifier's complete answer, including the example that decided it. */
export type Prediction = {
  bin: BinId;
  source: PredictionSource;
  /** Index of the deciding example; `null` only for the no-example default. */
  ruleExampleIndex: number | null;
};

/** The fallback bin when Cog has no examples at all. */
export const DEFAULT_BIN: BinId = 'A';

/** Returns the most recent example with the probe's shape, scanning backwards. */
const findLatestShapeMatch = (
  examples: readonly SortExample[],
  probe: ToySpec,
): { example: SortExample; index: number } | null => {
  for (let index = examples.length - 1; index >= 0; index -= 1) {
    const example = examples[index];
    if (example.shape === probe.shape) {
      return { example, index };
    }
  }

  return null;
};

/**
 * Predicts the probe's bin with the documented three-step rule.
 *
 * The backward scan is what makes the newest lesson win: a correction that is
 * appended after the teach examples becomes the deciding example.
 */
export const predictBin = (examples: readonly SortExample[], probe: ToySpec): Prediction => {
  const match = findLatestShapeMatch(examples, probe);
  if (match !== null) {
    return { bin: match.example.bin, source: 'shape-match', ruleExampleIndex: match.index };
  }

  const lastIndex = examples.length - 1;
  if (lastIndex >= 0) {
    return { bin: examples[lastIndex].bin, source: 'last-example', ruleExampleIndex: lastIndex };
  }

  return { bin: DEFAULT_BIN, source: 'default', ruleExampleIndex: null };
};

/** True when the prediction disagrees with the probe's intended bin. */
export const predictsWrong = (
  examples: readonly SortExample[],
  probe: ToySpec,
  correctBin: BinId,
): boolean => predictBin(examples, probe).bin !== correctBin;

/**
 * Teaches one correction by appending it to the example history.
 *
 * Pure: the input array is never mutated, so a renderer can keep every state
 * snapshot it needs. The appended example is the newest lesson, which the
 * backward scan in `predictBin` picks first.
 */
export const learn = (
  examples: readonly SortExample[],
  correction: SortExample,
): SortExample[] => [...examples, correction];