import { describe, expect, it } from 'vitest';

import { COLD_START_BUDGET_MS, isWithinColdStartBudget } from './coldStartBudget';

/**
 * CK-32 cold-start boundary values: the target is *under* 3 000 ms, so 2 999
 * passes and 3 000 (the budget itself) fails.
 */
describe('cold-start budget (CK-32, CK-58)', () => {
  it('pins the documented 3 000 ms budget', () => {
    expect(COLD_START_BUDGET_MS).toBe(3_000);
  });

  it.each<[string, number, boolean]>([
    ['2 999 ms (B-1)', 2_999, true],
    ['3 000 ms (B)', 3_000, false],
    ['3 001 ms (B+1)', 3_001, false],
  ])('evaluates %s', (_label, elapsedMs, expected) => {
    expect(isWithinColdStartBudget(elapsedMs)).toBe(expected);
  });

  it('accepts an instantaneous start and rejects an unusable measurement', () => {
    expect(isWithinColdStartBudget(0)).toBe(true);
    expect(isWithinColdStartBudget(Number.NaN)).toBe(false);
    expect(isWithinColdStartBudget(-1)).toBe(false);
  });
});