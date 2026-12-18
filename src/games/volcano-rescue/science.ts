/**
 * The science spine for Volcano Rescue: the BR-25 record as one typed model.
 *
 * BR-25 requires the game to model a real-world phenomenon: the primary
 * interaction maps to a real cause, the design cites the science, and every
 * simplification is recorded. This module assembles that record from the
 * evidence tables (`scienceEvidence.ts`), the re-verified source set
 * (`scienceSources.ts`), and the story-trigger rule, so the game design
 * document and the unit tests cite one source of truth.
 *
 * Bác Chũi's dynamite WAKEs the mountain as a story trigger only; the modeled
 * science is gas pressure and lava cooling. Pure data: no Phaser and no
 * platform imports, and no remote URL string anywhere.
 */

import { RESCUE_CAUSAL_CHAIN, RESCUE_INTERACTIONS, RESCUE_SIMPLIFICATIONS } from './scienceEvidence';
import { RESCUE_SCIENCE_SOURCES, type RescueScienceSourceId, type ScienceSource } from './scienceSources';

export { RESCUE_CAUSAL_CHAIN, RESCUE_INTERACTIONS, RESCUE_SIMPLIFICATIONS } from './scienceEvidence';
export { RESCUE_SCIENCE_SOURCES, type RescueScienceSourceId, type ScienceSource } from './scienceSources';

/** One step of the causal chain from magma at depth to a stopped flow. */
export type ScienceCausalStep = {
  id: string;
  statement: string;
  /** Every step cites at least one declared source. */
  sourceIds: readonly RescueScienceSourceId[];
};

/** One game interaction paired with the real cause it models. */
export type ScienceInteraction = {
  interaction: string;
  realCause: string;
};

/** The stable IDs of the six recorded simplifications. */
export type SimplificationId =
  | 'compressed-eruption'
  | 'accelerated-cooling'
  | 'three-round-stop'
  | 'child-scale-truck'
  | 'nobody-hurt'
  | 'dynamite-trigger-only';

/** One deliberate simplification and what the real world does instead. */
export type ScienceSimplification = {
  id: SimplificationId;
  /** What the game shows the child. */
  gameModel: string;
  /** What the real phenomenon does, so the simplification stays honest. */
  realWorld: string;
};

/** The story trigger kept explicitly separate from the science model. */
export type StoryTriggerSeparation = {
  /** The story event that wakes the mountain. */
  storyTrigger: string;
  /** The science claim the game actually teaches. */
  scienceModel: string;
  /** Why the two must never merge into a false causal claim. */
  separation: string;
};

/**
 * The eruption-cause rule, pinned by literal types: the dynamite is a "story
 * trigger", and the driving force is "gas pressure" — a backwards claim
 * (dynamite as the eruption cause) cannot compile, so the BR-25 anchor
 * direction cannot drift (CK-13).
 */
export type EruptionCauseRule = {
  storyTrigger: 'dynamite blast wakes the mountain';
  drivingForce: 'gas pressure';
  /** One sentence a grown-up can repeat while the child plays. */
  statement: string;
};

/** The cooling rule, pinned by literal types so it cannot flip. */
export type LavaCoolingRule = {
  flows: 'downhill';
  cools: 'into solid rock';
  /** One sentence a grown-up can repeat while the child plays. */
  statement: string;
};

/** The complete BR-25 science spine for the game. */
export type VolcanoRescueScienceModel = {
  phenomenon: string;
  causalChain: readonly ScienceCausalStep[];
  sources: readonly ScienceSource[];
  interactions: readonly ScienceInteraction[];
  simplifications: readonly ScienceSimplification[];
  storyTrigger: StoryTriggerSeparation;
  eruptionCause: EruptionCauseRule;
  cooling: LavaCoolingRule;
};

/**
 * The BR-25 science spine the game and its design document pin. Sources were
 * re-verified by live search on 2026-12-07; the hand-pump entry is flagged for
 * pre-release re-verification with an engineering source.
 */
export const RESCUE_SCIENCE: VolcanoRescueScienceModel = {
  phenomenon:
    'An effusive volcanic eruption and the cooling of lava into solid rock: magma rises, lava flows downhill, and sprayed water absorbs heat so the surface crusts and the flow stops. The truck, hose, and hand pump are supporting engineering mechanisms.',
  causalChain: RESCUE_CAUSAL_CHAIN,
  sources: RESCUE_SCIENCE_SOURCES,
  interactions: RESCUE_INTERACTIONS,
  simplifications: RESCUE_SIMPLIFICATIONS,
  storyTrigger: {
    storyTrigger:
      'Bác Chũi’s dynamite cracks the rock above a gas-rich magma pocket, and the mountain wakes; the blast is a narrative device only.',
    scienceModel:
      'Gas pressure pushes the magma up and gravity carries the lava downhill; water absorbs heat, cools the surface, and speeds the crust that stops the flow.',
    separation:
      'The dynamite is the story trigger only. The science the game teaches is gas pressure and lava cooling; the narration says the mountain was woken, never made, by the blast.',
  },
  eruptionCause: {
    storyTrigger: 'dynamite blast wakes the mountain',
    drivingForce: 'gas pressure',
    statement: 'The blast woke the mountain, and trapped gas pushed the lava up.',
  },
  cooling: {
    flows: 'downhill',
    cools: 'into solid rock',
    statement:
      'Lava is molten rock that flows downhill and cools into solid rock; sprayed water absorbs heat, makes steam, and speeds the crust that stops the flow.',
  },
};