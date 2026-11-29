/**
 * The documented cold-start budget (CK-32, CK-58; design §11 and §14.10).
 *
 * "Cold start under 3 seconds" is a strict budget: a build that reaches the
 * clubhouse at exactly 3 000 ms has failed it. The performance e2e measures the
 * real value and this predicate gives the boundary one owner, so the spec and
 * its unit test cannot drift apart.
 */

/** The hub must be on screen with its canvas in less than this many ms. */
export const COLD_START_BUDGET_MS = 3_000;

/** True only for a finite, non-negative duration strictly under the budget. */
export const isWithinColdStartBudget = (elapsedMs: number): boolean =>
  Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < COLD_START_BUDGET_MS;