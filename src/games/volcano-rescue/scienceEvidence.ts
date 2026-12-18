/**
 * The evidence tables of the Volcano Rescue science spine.
 *
 * The five-step causal chain, the blueprint §6.3 interaction mapping (all
 * eight rows), and the six named simplifications. The model in `science.ts`
 * assembles these tables with the source set and the story-trigger rule; the
 * design document cites the same record, so a shipped interaction cannot lack
 * a modelled cause (BR-RESCUE-20).
 */

import type {
  ScienceCausalStep,
  ScienceInteraction,
  ScienceSimplification,
} from './science';

/** The causal chain from magma at depth to a cooled, stopped flow. */
export const RESCUE_CAUSAL_CHAIN: readonly ScienceCausalStep[] = [
  {
    id: 'magma-rises',
    statement:
      'Magma at depth is hot, molten rock with dissolved water vapour and carbon dioxide; it rises because it is less dense than the rock around it.',
    sourceIds: ['usgs-faq', 'usgs-vhp'],
  },
  {
    id: 'gas-expands-and-pushes',
    statement:
      'As the magma rises, the pressure drops and the dissolved gas bubbles expand, pushing the magma further up — gas pressure drives the eruption.',
    sourceIds: ['usgs-faq', 'usgs-vhp', 'nps-eruptions', 'osu'],
  },
  {
    id: 'lava-flows-downhill',
    statement:
      'When magma reaches the surface it is called lava, and gravity carries it downhill.',
    sourceIds: ['usgs-faq', 'usgs-vhp'],
  },
  {
    id: 'cooling-crusts-and-slows',
    statement:
      'Lava loses heat to the air, ground, and water; cooling makes it viscous, a solid crust forms and insulates the still-moving interior, and the flow slows and stops.',
    sourceIds: ['usgs-hvo-watch', 'usgs-ofr-97-724', 'nps-forms'],
  },
  {
    id: 'water-speeds-the-crust',
    statement:
      'Water sprayed onto the lava absorbs heat and turns to steam, so the surface cools faster and crusts over.',
    sourceIds: ['usgs-hvo-seawater'],
  },
];

/** The blueprint §6.3 mapping table, all eight rows. */
export const RESCUE_INTERACTIONS: readonly ScienceInteraction[] = [
  {
    interaction: 'The mountain rumbles and vents steam',
    realCause: 'Rising magma and gas pressure (shown as a visual, not a pump).',
  },
  {
    interaction: 'Lava flows down the slope',
    realCause: 'Magma reaching the surface; gravity-driven flow.',
  },
  {
    interaction: 'Connecting the hose to the water tower',
    realCause: 'A continuous path is required for water to flow.',
  },
  {
    interaction: 'Holding the pump handle',
    realCause: 'Pressure moves water from the tower into the tank.',
  },
  {
    interaction: 'Spraying the lava front',
    realCause: 'Water absorbs heat; the lava surface cools and crusts.',
  },
  {
    interaction: 'Steam puffs',
    realCause: 'Water vaporizes on contact with hot lava.',
  },
  {
    interaction: 'Lava darkens and becomes rock',
    realCause: 'Cooling and solidification.',
  },
  {
    interaction: 'The rock barrier stops the flow',
    realCause: 'A solid crust can divert or block a surface flow (simplified).',
  },
];

/** The six named simplifications, each paired with the real world honestly. */
export const RESCUE_SIMPLIFICATIONS: readonly ScienceSimplification[] = [
  {
    id: 'compressed-eruption',
    gameModel: 'The eruption is compressed into seconds.',
    realWorld: 'Real eruptions build over hours or days.',
  },
  {
    id: 'accelerated-cooling',
    gameModel:
      'Water cooling is accelerated and safe: the child sprays from behind the rock wall and the steam is stylized.',
    realWorld: 'Real lava-water contact can be explosive.',
  },
  {
    id: 'three-round-stop',
    gameModel: 'The lava front stops after three spray rounds.',
    realWorld: 'Real lava can keep flowing after its surface cools.',
  },
  {
    id: 'child-scale-truck',
    gameModel: 'The truck is child-scale; the parts snap onto a blueprint with ghost outlines.',
    realWorld: 'A real fire truck is a complex machine an adult mechanic repairs.',
  },
  {
    id: 'nobody-hurt',
    gameModel: 'Houses are threatened, never destroyed; the animals are frightened, never injured.',
    realWorld: 'Real lava flows can destroy property and harm life; the game keeps peril structural.',
  },
  {
    id: 'dynamite-trigger-only',
    gameModel: 'Bác Chũi’s blast wakes the mountain as a story trigger.',
    realWorld:
      'Real eruptions are driven by magma recharge, gas exsolution, and pressure changes — never by a miner’s dynamite.',
  },
];