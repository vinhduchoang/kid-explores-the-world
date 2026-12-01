/**
 * The science spine for the Shadow Puppet Festival (BR-25).
 *
 * BR-25 requires every mini-game to model a real-world phenomenon: the primary
 * interaction maps to a real cause, the design cites the science, and every
 * simplification is recorded. This module is that record as data, so the game
 * design document and the unit tests cite one source of truth. The spine:
 * light travels in straight lines; an opaque puppet blocks the rays through it;
 * the unblocked rays land on the screen as a shadow; a puppet nearer the lamp
 * casts a bigger shadow. Pure data: no Phaser and no platform imports.
 */

/** The stable IDs of the three sources the causal chain cites. */
export type ScienceSourceId = 'exploratorium' | 'scientific-american' | 'nasa';

/** One source that supports the causal chain; its URL is a comment, never data. */
export type ScienceSource = {
  id: ScienceSourceId;
  /** The published title, exactly as the game design document cites it. */
  title: string;
  /** The fact this source establishes for the model. */
  supports: string;
};

/** One step of the causal chain from the lamp to the shadow on the screen. */
export type ScienceCausalStep = {
  id: string;
  statement: string;
  /** Every step cites at least one declared source. */
  sourceIds: readonly ScienceSourceId[];
};

/** One game interaction paired with the real cause it models. */
export type ScienceInteraction = {
  interaction: string;
  realCause: string;
};

/** The stable IDs of the four recorded simplifications. */
export type SimplificationId = 'point-like-lamp' | 'visible-beam' | 'flat-puppet' | 'opaque-screen';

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
  /** The story event that leaves Cô Đèn's screen blank tonight. */
  storyTrigger: string;
  /** The science claim the game actually teaches. */
  scienceModel: string;
  /** Why the two must never merge into a false causal claim. */
  separation: string;
};

/**
 * The shadow-size rule, with its direction pinned by literal types: the
 * backwards rule ("nearer the screen casts a bigger shadow") cannot compile,
 * so the BR-25 anchor direction cannot drift.
 */
export type ShadowSizeRule = {
  bigger: 'nearer the lamp';
  smaller: 'nearer the screen';
  /** One sentence a grown-up can repeat while the child plays. */
  statement: string;
};

/** The complete BR-25 science spine for the game. */
export type ShadowScienceModel = {
  phenomenon: string;
  causalChain: readonly ScienceCausalStep[];
  sources: readonly ScienceSource[];
  interactions: readonly ScienceInteraction[];
  simplifications: readonly ScienceSimplification[];
  storyTrigger: StoryTriggerSeparation;
  sizeRule: ShadowSizeRule;
};

/**
 * The BR-25 science spine the game and its design document pin. The sources are
 * Exploratorium's "Outdoor Shadows", Scientific American's "Change the Size of
 * a Shadow!", and NASA's "Diagram of Umbra and Penumbra".
 */
export const SHADOW_SCIENCE: ShadowScienceModel = {
  phenomenon:
    'Light travels in straight lines from the lamp; an opaque puppet blocks the rays that pass through it, so the puppet’s dark shape lands on the screen as a shadow.',
  causalChain: [
    {
      id: 'straight-line-light',
      statement:
        'The lamp sends light outward in straight lines in every direction, so rays travel from the lamp toward the screen.',
      sourceIds: ['exploratorium'],
    },
    {
      id: 'blocked-rays',
      statement:
        'An opaque puppet standing in the beam blocks the rays that hit it; its paper body lets no light through.',
      sourceIds: ['exploratorium', 'scientific-american'],
    },
    {
      id: 'shadow-on-screen',
      statement:
        'The rays that miss the puppet continue straight to the paper screen, so the blocked silhouette lands on the screen as a dark shadow.',
      sourceIds: ['exploratorium', 'nasa'],
    },
    {
      id: 'nearer-lamp-bigger',
      statement:
        'A puppet nearer the lamp blocks a wider part of the beam and casts a bigger shadow, while a puppet nearer the screen casts a smaller one.',
      sourceIds: ['scientific-american', 'nasa'],
    },
  ],
  // URLs are documentation comments, not data (zero-network audit); the
  // title beside each URL is the source's `title` field below.
  sources: [
    // https://www.exploratorium.edu/snacks/outdoor-shadows
    {
      id: 'exploratorium',
      title: 'Outdoor Shadows',
      supports:
        'A shadow is the dark shape made when an object blocks light travelling in straight lines from a source.',
    },
    // https://www.scientificamerican.com/article/change-the-size-of-a-shadow/
    {
      id: 'scientific-american',
      title: 'Change the Size of a Shadow!',
      supports:
        'Moving an object nearer the light source makes its shadow bigger; moving it nearer the surface makes the shadow smaller.',
    },
    // https://www.nasa.gov/image-article/diagram-of-umbra-penumbra/
    {
      id: 'nasa',
      title: 'Diagram of Umbra and Penumbra',
      supports:
        'A point-like light source casts sharp shadows, and the shadow geometry follows the straight rays that miss the blocking object.',
    },
  ],
  interactions: [
    {
      interaction: 'Dragging the lamp onto its stand behind the puppets',
      realCause:
        'Places the light source in line with the puppets and the paper screen, so the straight rays can reach the screen and be blocked.',
    },
    {
      interaction: 'Dragging each puppet onto its rail',
      realCause:
        'Puts an opaque body in the beam; the puppet stops the rays through it, so its shadow lands on the screen.',
    },
    {
      interaction: 'Sliding a puppet between the three depth detents',
      realCause:
        'Changes the puppet distance from the lamp; nearer the lamp casts a bigger shadow, nearer the screen casts a smaller one.',
    },
  ],
  simplifications: [
    {
      id: 'point-like-lamp',
      gameModel: 'The lamp lights the stage like one bright point.',
      realWorld:
        'A real lantern has a glowing filament with width, so real shadows have soft, blurred edges (a penumbra).',
    },
    {
      id: 'visible-beam',
      gameModel: 'A soft beam glows in the air from the lamp to the screen.',
      realWorld:
        'Light itself is invisible in clean air; we see it only where it lands on a surface or scatters off dust.',
    },
    {
      id: 'flat-puppet',
      gameModel: 'Each puppet is a flat paper silhouette.',
      realWorld:
        'A three-dimensional object casts a shadow whose outline changes as the object turns.',
    },
    {
      id: 'opaque-screen',
      gameModel: 'The paper screen stops all the light that reaches it.',
      realWorld:
        'Real paper lets a little light through, so a very bright lamp can show a faint glow through the screen.',
    },
  ],
  storyTrigger: {
    storyTrigger:
      'During festival setup the stage lamp was carried to the front of the stage and left on the floor, so the puppets dance but their shadows never reach the paper screen. This is a backstage mistake, not a science event.',
    scienceModel:
      'A shadow forms because an opaque object blocks light travelling in straight lines on its way to a surface.',
    separation:
      'The misplaced lamp explains why the screen is blank tonight. The science the child learns is that the blocking puppet casts the shadow, and that the shadow grows bigger when the puppet moves nearer the lamp. The game never claims the lamp alone makes or creates a shadow.',
  },
  sizeRule: {
    bigger: 'nearer the lamp',
    smaller: 'nearer the screen',
    statement:
      'A puppet nearer the lamp casts a bigger shadow; a puppet nearer the screen casts a smaller shadow.',
  },
};