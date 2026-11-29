import { describe, expect, it } from 'vitest';

import { guideLine } from './__fixtures__/guideEngineFixtures';
import { deriveShortLine } from './shortLine';

describe('deriveShortLine', () => {
  it('returns an explicit repeat line verbatim', () => {
    const repeat = { display: 'Pull the rock.', mother: 'Kéo đá.' };

    expect(deriveShortLine(guideLine({ repeat }))).toBe(repeat);
  });

  it('derives the first sentence of both languages', () => {
    const line = guideLine({
      display: 'Drag the hot rock. Then wait for the eruption.',
      mother: 'Kéo hòn đá nóng. Rồi chờ núi lửa phun.',
    });

    expect(deriveShortLine(line)).toEqual({
      display: 'Drag the hot rock',
      mother: 'Kéo hòn đá nóng',
    });
  });

  it('falls back to the first comma clause when there is no sentence boundary', () => {
    const line = guideLine({
      display: 'Drag the rock, then let go',
      mother: 'Kéo hòn đá, rồi thả ra',
    });

    expect(deriveShortLine(line)).toEqual({ display: 'Drag the rock', mother: 'Kéo hòn đá' });
  });

  it('falls back to the full line when the first split is empty', () => {
    const line = guideLine({ display: '! Wow.', mother: '! Ồ.' });

    expect(deriveShortLine(line)).toEqual({ display: '! Wow.', mother: '! Ồ.' });
  });
});