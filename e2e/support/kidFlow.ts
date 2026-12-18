import { expect, type Page } from '@playwright/test';

import type { BilingualText } from '../../src/platform/contract/types';
import { getProfile } from '../platform/platformBridge';
import { getGameState, waitForBridge } from './bridge';
import { gotoHub, launchGame } from './navigation';
import { stubSpeech } from './speech';
import { seedProfileAndReload } from './storage';

/**
 * Shared flow primitives for the kid-facing specs (step 24).
 *
 * Games publish their state through the E2E bridge and word moments render as
 * DOM cards. These helpers wait on those two real signals, so a spec never
 * guesses with sleeps: the guide bubble proves narration, `getGameState` proves
 * stage progress, and an open word card is always skipped through its own
 * shipped control.
 */

/** How long a game step may take to open, including entry effects. */
export const STEP_TIMEOUT_MS = 20_000;

/**
 * The two v1 launch-game IDs.
 *
 * Lanes that prove launch-time and opt-out behaviour seed these explicitly, so
 * adding a post-v1 extension can never retarget them. The story seed below is
 * the one lane that enables every shipped game.
 */
export const LAUNCH_GAME_IDS = ['volcano', 'teach-cog'] as const;

/**
 * Every game the story seed enables: the v1 pair plus the two post-v1 Story
 * Adventures, Shadow Puppet Festival (HR-18) and Volcano Rescue. Both post-v1
 * IDs are deliberately absent from `LAUNCH_GAME_IDS`; they stay story-lane
 * games even after this seed.
 */
export const STORY_GAME_IDS = [
  'volcano',
  'teach-cog',
  'shadow-puppet',
  'volcano-rescue',
] as const;

/** The visible guide cues, read from the overlay the provider rendered. */
export type GuideSnapshot = {
  line: BilingualText | null;
  pulsing: boolean;
  ghostHand: boolean;
  cheered: boolean;
};

/** Reads the guide overlay state through the bridge. */
export const readGuideState = async (page: Page): Promise<GuideSnapshot> =>
  page.evaluate(
    () =>
      window.__sciencePups?.getGuideState() ?? {
        line: null,
        pulsing: false,
        ghostHand: false,
        cheered: false,
      },
  );

/** Waits until the guide bubble shows one authored display line. */
export const waitForGuideLine = async (
  page: Page,
  display: string,
  timeoutMs: number = STEP_TIMEOUT_MS,
): Promise<void> => {
  await expect
    .poll(async () => (await readGuideState(page)).line?.display ?? null, {
      timeout: timeoutMs,
    })
    .toBe(display);
};

/**
 * The accessible label of the open word card, or `null` when none is open.
 *
 * Exported so a game-specific support module can wait for one authored word
 * card without restating how the card labels itself.
 */
export const openWordCardLabel = async (page: Page): Promise<string | null> => {
  const card = page.getByTestId('word-card');
  if (!(await card.isVisible())) {
    return null;
  }
  return card.getByRole('dialog').getAttribute('aria-label');
};

/**
 * Clicks the open card's skip control and waits for that card to settle.
 *
 * Consecutive word moments open the next card as soon as the previous one
 * settles, so "the generic card locator is hidden" is not a valid signal. The
 * dialog label identifies the skipped card; the helper waits until no card is
 * open or a different card has replaced it.
 */
const clickWordCardSkip = async (page: Page): Promise<void> => {
  const skippedLabel = await openWordCardLabel(page);
  await page.getByTestId('word-card-skip').click();
  if (skippedLabel === null) {
    return;
  }

  await expect
    .poll(
      async () => {
        const currentLabel = await openWordCardLabel(page);
        return currentLabel === null || currentLabel !== skippedLabel;
      },
      { timeout: 5_000 },
    )
    .toBe(true);
};

/** Skips the open word card, if one is showing; reports whether it did. */
export const skipOpenWordCard = async (page: Page): Promise<boolean> => {
  const card = page.getByTestId('word-card');
  if (!(await card.isVisible())) {
    return false;
  }
  await clickWordCardSkip(page);
  return true;
};

/** Waits for the next word moment to open, then skips it. */
export const skipNextWordCard = async (
  page: Page,
  timeoutMs: number = STEP_TIMEOUT_MS,
): Promise<void> => {
  await expect(page.getByTestId('word-card')).toBeVisible({ timeout: timeoutMs });
  await clickWordCardSkip(page);
};

/**
 * Opens a game from the clubhouse and waits for its bridge adapter.
 *
 * `launchGame` already tolerates a hub scene that is still booting; this adds
 * the game-specific requirement that the mount really succeeded (a broken
 * fixture settles as `napping` and is not a valid target here).
 */
export const enterGame = async (page: Page, gameId: string): Promise<void> => {
  await waitForBridge(page);
  await launchGame(page, gameId);
  await expect(page.locator(`.game-screen[data-game-id="${gameId}"]`)).toHaveAttribute(
    'data-game-status',
    'mounted',
  );
  await expect
    .poll(async () => (await getGameState(page, gameId)) !== null, {
      timeout: STEP_TIMEOUT_MS,
    })
    .toBe(true);
};

/**
 * Seeds a profile with both launch games and installs the speech fake.
 *
 * The app reloads onto the splash screen; callers tap it through `gotoHub` or
 * `tapSplashToHub` once they are ready to enter the clubhouse. The name states
 * the reload because the page the caller gets back is a new document.
 */
export const seedLaunchProfileAndReload = async (page: Page): Promise<void> => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...LAUNCH_GAME_IDS] });
};

/**
 * Seeds a profile with every story game enabled and installs the speech fake.
 *
 * This is the one seed that includes the post-v1 `shadow-puppet` extension, so
 * the extension lanes can prove the third station while the launch lanes stay
 * pinned to `LAUNCH_GAME_IDS`. The app reloads onto the splash screen; callers
 * tap it through `gotoHub` once they are ready to enter the clubhouse.
 */
export const seedStoryProfileAndReload = async (page: Page): Promise<void> => {
  await stubSpeech(page);
  await seedProfileAndReload(page, { enabledGameIds: [...STORY_GAME_IDS] });
};

/**
 * Seeds both launch games, opens the clubhouse, and enters one game.
 *
 * The caller waits for that game's own opening state, so the shared setup
 * cannot drift between the Volcano and Teach Cog flows.
 */
export const openSeededGame = async (page: Page, gameId: string): Promise<void> => {
  await seedLaunchProfileAndReload(page);
  await gotoHub(page);
  await enterGame(page, gameId);
};

/** Reads one game's star count from the platform bridge's profile snapshot. */
export const storedStars = async (page: Page, gameId: string): Promise<number> => {
  const profile = await getProfile(page);
  return profile.stars[gameId] ?? 0;
};