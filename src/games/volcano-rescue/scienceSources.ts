/**
 * The re-verified source set for the Volcano Rescue science spine.
 *
 * Source URLs live ONLY in comments (the zero-network audit scans runtime
 * data); titles and supporting facts are data. The set was re-verified by
 * live search on 2026-12-07, and the hand-pump entry is flagged for
 * pre-release re-verification with an engineering source (CK-34).
 */

/** The stable IDs of the sources the causal chain cites. */
export type RescueScienceSourceId =
  | 'usgs-faq'
  | 'usgs-vhp'
  | 'usgs-hvo-watch'
  | 'usgs-ofr-97-724'
  | 'usgs-hvo-seawater'
  | 'nps-forms'
  | 'nps-eruptions'
  | 'osu'
  | 'hand-pump-wiki';

/** One source that supports the causal chain; its URL is a comment, never data. */
export type ScienceSource = {
  id: RescueScienceSourceId;
  /** The published title, exactly as the game design document cites it. */
  title: string;
  /** The fact this source establishes for the model. */
  supports: string;
  /** Set on the one source the design flags for pre-release re-verification. */
  flaggedForReverify?: boolean;
};

/**
 * The nine sources in citation order. The URL beside each title is a
 * documentation comment, not a runtime value.
 */
export const RESCUE_SCIENCE_SOURCES: readonly ScienceSource[] = [
  // https://www.usgs.gov/faqs/how-do-volcanoes-erupt
  {
    id: 'usgs-faq',
    title: 'USGS FAQ, "How Do Volcanoes Erupt?"',
    supports:
      'Dissolved gas, pressure drop on ascent, viscous magma traps gas; magma less dense than rock rises.',
  },
  // https://www.usgs.gov/programs/VHP/about-volcanoes
  {
    id: 'usgs-vhp',
    title: 'USGS VHP, "About Volcanoes"',
    supports: 'Magma is molten rock plus crystals and dissolved gas; bubbles expand as pressure drops.',
  },
  // https://www.usgs.gov/observatories/hvo/news/volcano-watch-how-do-lava-flows-cool-and-how-long-does-it-take
  {
    id: 'usgs-hvo-watch',
    title: 'USGS HVO Volcano Watch, "How do lava flows cool and how long does it take?"',
    supports:
      'A flow stops when cooling raises viscosity until it cannot move; the surface crust thickens.',
  },
  // https://pubs.usgs.gov/of/1997/of97-724/32html/lavacool.html
  {
    id: 'usgs-ofr-97-724',
    title: 'USGS OFR 97-724, "Lava Cooling"',
    supports:
      'A solid crust develops on the surface and insulates the still-flowing interior.',
  },
  // https://www.usgs.gov/news/volcano-watch-lava-and-seawater-interactions-a-hotbed-diverse-research
  {
    id: 'usgs-hvo-seawater',
    title: 'USGS HVO, "Lava and seawater interactions: a hotbed of diverse research"',
    supports:
      'Water on lava makes steam and transfers heat rapidly; real contact can be explosive (the game stays behind a rock wall).',
  },
  // https://www.nps.gov/articles/000/lava-flow-forms.htm
  {
    id: 'nps-forms',
    title: 'NPS, "Lava Flow Forms"',
    supports: "Surface crusts of 'a'ā and pāhoehoe flows.",
  },
  // https://www.nps.gov/subjects/volcanoes/volcanic-eruptions.htm
  {
    id: 'nps-eruptions',
    title: 'NPS, "Volcanic Eruptions"',
    supports: 'Gas exsolution and overpressure drive eruptions.',
  },
  // https://volcano.oregonstate.edu/node/3107
  {
    id: 'osu',
    title: 'OSU Volcano World, "Monitoring Volcanic Gases"',
    supports: 'Bubbles expand as pressure drops.',
  },
  // Pre-release flag: the weakest source in the set — re-verify the
  // piston-and-valve explanation with an engineering source before release.
  // https://en.wikipedia.org/wiki/Hand_pump
  {
    id: 'hand-pump-wiki',
    title: 'Wikipedia, "Hand pump"',
    supports:
      'Supporting engineering mechanism: a piston and one-way valves lift water by pressure difference.',
    flaggedForReverify: true,
  },
];