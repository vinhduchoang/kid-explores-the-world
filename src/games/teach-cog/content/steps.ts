/**
 * Teach Cog's authored script: which toys the child teaches, where each one
 * belongs, and the one guide step that corrects Cog (BR-COG-2, BR-COG-4).
 *
 * The teach list is the "scripted teach examples" the classifier is built
 * around: the last toy is blue (bin B) while the probe is a red triangle
 * (bin A), so Cog's fallback answer is wrong by design. The correction appends
 * the triangle example, which the backward shape scan finds first next time.
 */

import type { BinId, ToyColor, ToyShape, ToySpec } from '../classifier';
import type { TeachLineId } from './lines';

/** Target IDs for the two bins; A is the red bin, B is the blue bin. */
export const BIN_TARGET_IDS = { A: 'bin-red', B: 'bin-blue' } as const;
export type BinTargetId = (typeof BIN_TARGET_IDS)[BinId];

/** Non-toy target IDs the guide and the E2E adapter can point at. */
export const SCENE_TARGET_IDS = ['cog', 'guess-toy', 'replay'] as const;
export type SceneTargetId = (typeof SCENE_TARGET_IDS)[number];

/** One authored teach toy: art, classifier facts, home bin, and prompt line. */
export type TeachToy = {
  id: string;
  /** File name under `/assets/games/teach-cog/`, resolved through `assetUrl`. */
  asset: string;
  shape: ToyShape;
  color: ToyColor;
  bin: BinId;
  lineId: TeachLineId;
};

/**
 * The four toys the child teaches, in order.
 *
 * Four examples are the minimum the lesson needs, which keeps a play short for
 * a four-year-old. The final blue toy is what makes Cog's fallback guess wrong
 * for the red probe.
 */
export const TEACH_TOYS = [
  {
    id: 'toy-star-red',
    asset: 'toy-star-red.svg',
    shape: 'star',
    color: 'red',
    bin: 'A',
    lineId: 'teach-red',
  },
  {
    id: 'toy-circle-red',
    asset: 'toy-circle-red.svg',
    shape: 'circle',
    color: 'red',
    bin: 'A',
    lineId: 'teach-red',
  },
  {
    id: 'toy-square-blue',
    asset: 'toy-square-blue.svg',
    shape: 'square',
    color: 'blue',
    bin: 'B',
    lineId: 'teach-blue',
  },
  {
    id: 'toy-circle-blue',
    asset: 'toy-circle-blue.svg',
    shape: 'circle',
    color: 'blue',
    bin: 'B',
    lineId: 'teach-blue',
  },
] as const satisfies readonly TeachToy[];

/** The four toy IDs, derived from the script so they can never drift. */
export type TeachToyId = (typeof TEACH_TOYS)[number]['id'];

/** Every target ID used by content, prompts, the guide, and the E2E adapter. */
export type TeachTargetId = TeachToyId | BinTargetId | SceneTargetId;

/** One guidance step: which line to say and which target to drag. */
export type TeachStep = {
  id: string;
  lineId: TeachLineId;
  targetId: TeachTargetId;
  action: 'drag';
  /** `false` keeps the fail-free auto-advance after the ghost-hand demo. */
  critical: boolean;
};

/** One non-critical drag step per teach toy. */
export const TEACH_STEPS = TEACH_TOYS.map(
  (toy) =>
    ({
      id: `teach-${toy.id}`,
      lineId: toy.lineId,
      targetId: toy.id,
      action: 'drag',
      critical: false,
    }) satisfies TeachStep,
) satisfies readonly TeachStep[];

/** The correction is non-critical too: if the child waits, the guide finishes it. */
export const CORRECTION_STEP: TeachStep = {
  id: 'correct-toy',
  lineId: 'correct-intro',
  targetId: 'guess-toy',
  action: 'drag',
  critical: false,
};

/** The bins are sorted by colour; the probe's colour chooses the right bin. */
export const BIN_BY_COLOR: Readonly<Record<ToyColor, BinId>> = {
  red: 'A',
  blue: 'B',
};

/** The probe has a shape the child never taught, which triggers the fallback. */
export const GUESS_PROBE: ToySpec = { shape: 'triangle', color: 'red' };

/** The red triangle belongs in the red bin, the opposite of Cog's answer. */
export const GUESS_PROBE_CORRECT_BIN: BinId = BIN_BY_COLOR[GUESS_PROBE.color];

/** The probe's art file under `/assets/games/teach-cog/`. */
export const GUESS_PROBE_ASSET = 'toy-triangle-red.svg';

/** The word moment shown right after each teach drop, keyed to the toy. */
export const WORD_AFTER_TOY: Readonly<Record<TeachToyId, string | null>> = {
  'toy-star-red': 'toy',
  'toy-circle-red': 'shape',
  'toy-square-blue': 'color',
  'toy-circle-blue': 'sort',
};