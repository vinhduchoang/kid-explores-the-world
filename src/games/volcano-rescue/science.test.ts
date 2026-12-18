import { describe, expect, it } from 'vitest';

import { RESCUE_SCIENCE } from './science';

/**
 * BR-25 science spine (CK-14, CK-19, BR-RESCUE-20).
 *
 * The record is data: five causal steps, the re-verified source set with the
 * flagged hand-pump entry, the blueprint's eight-row mapping, six named
 * simplifications, and the story-trigger separation whose direction is pinned
 * by literal types. The URL audit walks the serialized record so a citation
 * can never slip into runtime data.
 */

/** The re-verified titles the design requires, in declaration order. */
const REQUIRED_SOURCE_TITLES = [
  'How Do Volcanoes Erupt?',
  'About Volcanoes',
  'How do lava flows cool and how long does it take?',
  'Lava Cooling',
  'Lava and seawater interactions',
  'Lava Flow Forms',
  'Volcanic Eruptions',
  'Monitoring Volcanic Gases',
  'Hand pump',
] as const;

describe('BR-25 science spine', () => {
  it('names the phenomenon: an effusive eruption and lava cooling', () => {
    expect(RESCUE_SCIENCE.phenomenon).toMatch(/effusive/i);
    expect(RESCUE_SCIENCE.phenomenon).toMatch(/lava/i);
    expect(RESCUE_SCIENCE.phenomenon).toMatch(/cool/i);
  });

  it('carries the five-step causal chain from magma to a stopped flow', () => {
    expect(RESCUE_SCIENCE.causalChain.map((step) => step.id)).toEqual([
      'magma-rises',
      'gas-expands-and-pushes',
      'lava-flows-downhill',
      'cooling-crusts-and-slows',
      'water-speeds-the-crust',
    ]);
    const chain = RESCUE_SCIENCE.causalChain.map((step) => step.statement).join(' ');
    expect(chain).toMatch(/gas pressure/i);
    expect(chain).toMatch(/downhill/i);
    expect(chain).toMatch(/steam/i);
    expect(chain).toMatch(/crust/i);
  });

  it('links every causal step to declared sources', () => {
    const sourceIds = new Set(RESCUE_SCIENCE.sources.map((source) => source.id));
    for (const step of RESCUE_SCIENCE.causalChain) {
      expect(step.statement.trim(), step.id).not.toBe('');
      expect(step.sourceIds.length, step.id).toBeGreaterThan(0);
      for (const sourceId of step.sourceIds) {
        expect(sourceIds.has(sourceId), `${step.id} -> ${sourceId}`).toBe(true);
      }
    }
  });

  it('cites the re-verified source set and flags only the hand-pump entry', () => {
    const sources = RESCUE_SCIENCE.sources;
    expect(sources.map((source) => source.title)).toEqual(
      REQUIRED_SOURCE_TITLES.map((title) => expect.stringContaining(title)),
    );
    for (const source of sources) {
      expect(source.supports.trim(), source.id).not.toBe('');
    }
    expect(sources.map((source) => [source.id, source.flaggedForReverify ?? false])).toEqual(
      [
        ['usgs-faq', false],
        ['usgs-vhp', false],
        ['usgs-hvo-watch', false],
        ['usgs-ofr-97-724', false],
        ['usgs-hvo-seawater', false],
        ['nps-forms', false],
        ['nps-eruptions', false],
        ['osu', false],
        ['hand-pump-wiki', true],
      ],
    );
  });

  it('keeps the blueprint mapping table at exactly eight rows, each with a real cause', () => {
    expect(RESCUE_SCIENCE.interactions.length).toBe(8);
    for (const entry of RESCUE_SCIENCE.interactions) {
      expect(entry.interaction.trim()).not.toBe('');
      expect(entry.realCause.trim()).not.toBe('');
    }
    const mapping = RESCUE_SCIENCE.interactions
      .map(({ interaction, realCause }) => `${interaction} ${realCause}`)
      .join(' ');
    expect(mapping).toMatch(/gas pressure/i);
    expect(mapping).toMatch(/gravity/i);
    expect(mapping).toMatch(/continuous path/i);
    expect(mapping).toMatch(/pressure moves water/i);
    expect(mapping).toMatch(/absorbs heat/i);
    expect(mapping).toMatch(/vaporizes/i);
    expect(mapping).toMatch(/solidification/i);
    expect(mapping).toMatch(/divert|block/i);
  });

  it('records the six named simplifications with honest real-world halves', () => {
    expect(RESCUE_SCIENCE.simplifications.map((entry) => entry.id)).toEqual([
      'compressed-eruption',
      'accelerated-cooling',
      'three-round-stop',
      'child-scale-truck',
      'nobody-hurt',
      'dynamite-trigger-only',
    ]);
    for (const entry of RESCUE_SCIENCE.simplifications) {
      expect(entry.gameModel.trim(), entry.id).not.toBe('');
      expect(entry.realWorld.trim(), entry.id).not.toBe('');
    }
  });

  it('keeps the dynamite a story trigger with gas pressure as the model', () => {
    const { storyTrigger, scienceModel, separation } = RESCUE_SCIENCE.storyTrigger;
    expect(storyTrigger).toMatch(/wakes/i);
    expect(scienceModel).toMatch(/gas pressure/i);
    expect(scienceModel).toMatch(/cool/i);
    expect(separation).toMatch(/woken, never made/i);
    for (const claim of [storyTrigger, scienceModel, separation]) {
      expect(claim).not.toMatch(/dynamite\s+(made|makes|created?|causes?|triggered)/i);
      expect(claim).not.toMatch(
        /(made|created?|caused?)\s+(the\s+)?(volcano|mountain)[\s\S]*?(erupt|explode)/i,
      );
    }
  });

  it('pins the eruption cause by literal types so no backwards claim compiles', () => {
    expect(RESCUE_SCIENCE.eruptionCause.storyTrigger).toBe('dynamite blast wakes the mountain');
    expect(RESCUE_SCIENCE.eruptionCause.drivingForce).toBe('gas pressure');
    expect(RESCUE_SCIENCE.eruptionCause.statement).toMatch(
      /The blast woke the mountain, and trapped gas pushed the lava up\./,
    );
  });

  it('pins the cooling direction: lava flows downhill and cools into rock', () => {
    expect(RESCUE_SCIENCE.cooling.flows).toBe('downhill');
    expect(RESCUE_SCIENCE.cooling.cools).toBe('into solid rock');
    expect(RESCUE_SCIENCE.cooling.statement).toMatch(/flows downhill/i);
    expect(RESCUE_SCIENCE.cooling.statement).toMatch(/cools into solid rock/i);
  });

  it('carries zero remote URL strings anywhere in the record (CK-14)', () => {
    const serialized = JSON.stringify(RESCUE_SCIENCE);
    expect(serialized).not.toMatch(/https?:\/\//i);
    expect(serialized).not.toMatch(/www\./i);
  });
});