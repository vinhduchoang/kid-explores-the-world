import type { Page } from '@playwright/test';

/**
 * Shared state waits for the Playwright helpers (step 24).
 *
 * A helper never sleeps for a guessed duration: it either waits on a real
 * in-page signal through `page.waitForFunction` or repeats a real interaction
 * until the game reports that it landed. Keeping that policy here means the
 * kid-flow helpers cannot drift into their own polling loops.
 */

/** Polling interval for a page-state wait; matches the guide's own cadence. */
const DEFAULT_POLL_MS = 100;

/** Budget for one page-state wait. */
export type WaitOptions = {
  timeoutMs: number;
  /** How often the page-side function is retried; 100 ms unless overridden. */
  pollingMs?: number;
};

/**
 * Waits for one rendered frame.
 *
 * Phaser processes input inside its game loop, so an event dispatched between
 * frames is handled on the next one. Waiting on `requestAnimationFrame` keeps
 * the timing deterministic without a fixed sleep.
 */
export const nextFrame = async (page: Page): Promise<void> => {
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );
};

/** Waits for `count` rendered frames in sequence. */
export const nextFrames = async (page: Page, count: number): Promise<void> => {
  for (let frame = 0; frame < count; frame += 1) {
    await nextFrame(page);
  }
};

/**
 * True only when a wait ran out of its own budget.
 *
 * Playwright rejects `waitForFunction` and locator waits with an `Error` named
 * `TimeoutError` when the state did not arrive in time. Any other rejection —
 * a broken page-side condition, a serialisation failure, a crashed page — is a
 * defect and must reach the spec instead of masquerading as "never opened".
 */
export const isWaitTimeout = (error: unknown): boolean =>
  error instanceof Error && error.name === 'TimeoutError';

/**
 * Awaits one state wait and maps only its timeout to the "not yet" `null`.
 *
 * Every catch in this module goes through here, so "not yet" and "broken"
 * cannot be confused at one call site and not another.
 */
const settlePageWait = async <T>(wait: Promise<T>): Promise<T | null> => {
  try {
    return await wait;
  } catch (error) {
    if (isWaitTimeout(error)) {
      return null;
    }
    throw error;
  }
};

/**
 * Polls a serialised in-page condition until it is true; false on timeout.
 *
 * The condition runs in the browser and must be self-contained: it may read
 * `window`, `document`, and `arg`, but cannot close over Node-side values.
 * Returning false (rather than throwing) lets the caller choose the failure,
 * and a genuine evaluation error is rethrown rather than reported as a timeout.
 */
export const waitForPageCondition = async <Arg>(
  page: Page,
  condition: (arg: Arg) => boolean,
  arg: Arg,
  { timeoutMs, pollingMs = DEFAULT_POLL_MS }: WaitOptions,
): Promise<boolean> => {
  // Playwright types the page function as `Unboxed<Arg>`, a conditional that
  // cannot be resolved for a generic wrapper's `Arg`. The cast only relaxes
  // that compile-time check: `arg` is still serialised into the page as given.
  const handle = await settlePageWait(
    page.waitForFunction(condition as never, arg, { timeout: timeoutMs, polling: pollingMs }),
  );
  return handle !== null;
};

/**
 * Polls a serialised in-page reader until it returns a truthy value.
 *
 * Used when the wait settles on a value (for example which of two states
 * opened) rather than a plain boolean. `page.waitForFunction` treats any
 * truthy result as done, so a reader signals "not yet" with `false`; the
 * helper reports a timed-out wait as `null`.
 */
export const waitForPageValue = async <Arg, Value>(
  page: Page,
  read: (arg: Arg) => Value | false,
  arg: Arg,
  { timeoutMs, pollingMs = DEFAULT_POLL_MS }: WaitOptions,
): Promise<Value | null> => {
  // Same generic-boundary relaxation as `waitForPageCondition`; the reader's
  // result type is restored from the declared `Value` below.
  const handle = await settlePageWait(
    page.waitForFunction(read as never, arg, { timeout: timeoutMs, polling: pollingMs }),
  );
  return handle === null ? null : ((await handle.jsonValue()) as Value);
};

/** One retry budget and the message a spent budget reports. */
export type RetryOptions = {
  attempts: number;
  failureMessage: string;
};

/**
 * Repeats a real interaction until it reports success, then throws.
 *
 * Each attempt performs the interaction before its own state wait, so a retry
 * only happens when the game did not observe the previous one; the helper
 * never masks a genuinely failing interaction.
 */
export const retryUntil = async (
  attempt: () => Promise<boolean>,
  { attempts, failureMessage }: RetryOptions,
): Promise<void> => {
  for (let index = 0; index < attempts; index += 1) {
    if (await attempt()) {
      return;
    }
  }
  throw new Error(failureMessage);
};