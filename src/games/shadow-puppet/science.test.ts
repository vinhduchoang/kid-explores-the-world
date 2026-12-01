import { describe, expect, it } from 'vitest';

import { GEOMETRY, projectScale } from './projection';
import { SHADOW_SCIENCE } from './science';

/** The three sources the brief requires the causal chain to cite. */
const REQUIRED_SOURCE_TITLES = [
  'Outdoor Shadows',
  'Change the Size of a Shadow!',
  'Diagram of Umbra and Penumbra',
] as const;

/** The four simplifications the brief requires the model to record. */
const REQUIRED_SIMPLIFICATION_IDS = [
  'point-like-lamp',
  'visible-beam',
  'flat-puppet',
  'opaque-screen',
] as const;

describe('BR-25 science spine', () => {
  it('names the phenomenon: straight-line light blocked by an opaque puppet', () => {
    expect(SHADOW_SCIENCE.phenomenon).toMatch(/straight lines/i);
    expect(SHADOW_SCIENCE.phenomenon).toMatch(/opaque/i);
    expect(SHADOW_SCIENCE.phenomenon).toMatch(/block/i);
    expect(SHADOW_SCIENCE.phenomenon).toMatch(/screen/i);
  });

  it('cites the three required sources with their supporting facts', () => {
    expect(SHADOW_SCIENCE.sources.map((source) => source.title)).toEqual([
      ...REQUIRED_SOURCE_TITLES,
    ]);
    for (const source of SHADOW_SCIENCE.sources) {
      expect(source.supports.trim()).not.toBe('');
    }
  });

  it('links every causal step to declared sources', () => {
    const sourceIds = new Set(SHADOW_SCIENCE.sources.map((source) => source.id));

    expect(SHADOW_SCIENCE.causalChain.length).toBeGreaterThanOrEqual(3);
    for (const step of SHADOW_SCIENCE.causalChain) {
      expect(step.statement.trim()).not.toBe('');
      expect(step.sourceIds.length).toBeGreaterThan(0);
      for (const sourceId of step.sourceIds) {
        expect(sourceIds.has(sourceId), `${step.id} -> ${sourceId}`).toBe(true);
      }
    }
  });

  it('states the whole chain from lamp to screen', () => {
    const chain = SHADOW_SCIENCE.causalChain.map((step) => step.statement).join(' ');

    expect(chain).toMatch(/straight lines/i);
    expect(chain).toMatch(/block/i);
    expect(chain).toMatch(/screen/i);
  });

  it('maps each interaction to the real cause it models', () => {
    const mapping = SHADOW_SCIENCE.interactions
      .map(({ interaction, realCause }) => `${interaction} ${realCause}`)
      .join(' ');

    expect(SHADOW_SCIENCE.interactions.length).toBeGreaterThanOrEqual(3);
    for (const entry of SHADOW_SCIENCE.interactions) {
      expect(entry.interaction.trim()).not.toBe('');
      expect(entry.realCause.trim()).not.toBe('');
    }
    expect(mapping).toMatch(/lamp/i);
    expect(mapping).toMatch(/puppet/i);
    expect(mapping).toMatch(/nearer the lamp[^.]*bigger/i);
  });

  it('records exactly the four honest simplifications', () => {
    expect(SHADOW_SCIENCE.simplifications.map((entry) => entry.id)).toEqual([
      ...REQUIRED_SIMPLIFICATION_IDS,
    ]);
    for (const entry of SHADOW_SCIENCE.simplifications) {
      expect(entry.gameModel.trim()).not.toBe('');
      expect(entry.realWorld.trim()).not.toBe('');
    }
  });

  it('keeps the misplaced lamp a story trigger, not the cause of the shadow', () => {
    const { storyTrigger, scienceModel } = SHADOW_SCIENCE.storyTrigger;

    expect(storyTrigger).toMatch(/backstage|mistake/i);
    expect(scienceModel).toMatch(/block/i);
    for (const claim of [storyTrigger, scienceModel]) {
      expect(claim).not.toMatch(/lamp\s+(makes?|creates?)\s+(a\s+)?shadow/i);
    }
  });

  it('reads the size rule nearer-lamp-bigger and never the backwards rule', () => {
    expect(SHADOW_SCIENCE.sizeRule.bigger).toBe('nearer the lamp');
    expect(SHADOW_SCIENCE.sizeRule.smaller).toBe('nearer the screen');
    expect(SHADOW_SCIENCE.sizeRule.statement).toMatch(/nearer the lamp[^.]*bigger/i);
    expect(SHADOW_SCIENCE.sizeRule.statement).not.toMatch(/nearer the screen[^."]*bigger/i);
    expect(JSON.stringify(SHADOW_SCIENCE)).not.toMatch(/nearer (?:the )?screen[^."]*bigger/i);
  });

  it('matches the implemented projection: the near-lamp detent is the larger scale', () => {
    const nearLamp = projectScale(GEOMETRY, GEOMETRY.detents['near-lamp']);
    const nearScreen = projectScale(GEOMETRY, GEOMETRY.detents['near-screen']);

    expect(nearLamp).toBeGreaterThan(nearScreen);
    expect(SHADOW_SCIENCE.sizeRule.bigger).toBe('nearer the lamp');
  });
});