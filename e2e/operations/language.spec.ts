import { expect, test, type Page } from '@playwright/test';

import { VOLCANO_LINES } from '../../src/games/volcano/content/lines';
import { hubWelcome, voiceWarning } from '../../src/platform/content/ui-strings';
import { SCHEMA_VERSION } from '../../src/platform/storage/defaults';
import { readIndexedDbValue, STORAGE_KEYS } from '../support/indexedDb';
import {
  DEFAULT_PIN,
  getSpokenUtterances,
  gotoHub,
  launchGame,
  openParentArea,
  setupPin,
  stubSpeech,
  tapSplashToHub,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import {
  expectDisplayAboveMother,
  hubPair,
  previewPair,
  readLanguagePair,
} from '../support/opsBilingual';

/**
 * The two-setting bilingual rule on real screens (CK-12, CK-13, CK-34).
 *
 * Both parent dropdowns are driven, then the parent preview and the kid's
 * clubhouse bubble are measured: display line strictly larger, mother line
 * directly beneath in DOM order and on screen. A mocked missing Vietnamese
 * voice must leave both texts visible and raise exactly one Language-tab
 * warning; the replay bubble must repeat the last full display sentence.
 */

test.describe.configure({ timeout: 90_000 });

/** The current pair as `display/mother`, for `expect.poll`. */
const currentPair = async (page: Page): Promise<string> => {
  const pair = await readLanguagePair(page);
  return `${pair.displayLanguage}/${pair.motherLanguage}`;
};

test('changing both language dropdowns re-renders parent and kid screens', async ({
  page,
}) => {
  await stubSpeech(page);
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-language').click();

  const displaySelect = page.getByTestId('language-display-select');
  const motherSelect = page.getByTestId('language-mother-select');
  await expect(displaySelect).toHaveValue('en');
  await expect(motherSelect).toHaveValue('vi');

  // Display dropdown: choosing the language already used by the mother role
  // swaps the pair, so the two roles stay distinct.
  await displaySelect.selectOption('vi');
  await expect.poll(() => currentPair(page)).toBe('vi/en');

  // Mother dropdown: the same swap through the other control.
  await motherSelect.selectOption('vi');
  await expect.poll(() => currentPair(page)).toBe('en/vi');

  // Leave the screens on the new pair (Vietnamese large, English beneath).
  await displaySelect.selectOption('vi');
  await expect.poll(() => currentPair(page)).toBe('vi/en');
  await expect(displaySelect).toHaveValue('vi');
  await expect(motherSelect).toHaveValue('en');

  // Parent screen: the live preview renders the pair with display first.
  await expectDisplayAboveMother(previewPair(page));
  await expect(previewPair(page).getByTestId('bilingual-display')).toHaveText(
    hubWelcome.display,
  );
  await expect(previewPair(page).getByTestId('bilingual-mother')).toHaveText(
    hubWelcome.mother,
  );

  // Kid screen: the clubhouse bubble obeys the same rule.
  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
  await expectDisplayAboveMother(hubPair(page));

  // The pair drives narration too: the welcome's mother-language sentence is
  // spoken in the new mother language (English) after the swap.
  await expect
    .poll(async () => (await getSpokenUtterances(page)).at(-1)?.lang)
    .toBe('en');
});

test('the language pair and the hashed PIN survive a reload on a fresh device', async ({
  page,
}) => {
  await stubSpeech(page);
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-language').click();
  await page.getByTestId('language-display-select').selectOption('vi');
  await expect.poll(() => currentPair(page)).toBe('vi/en');

  // Wait for the durable writes, not the in-memory pair, before reloading.
  await expect
    .poll(() => readIndexedDbValue(page, STORAGE_KEYS.settings.displayLanguage))
    .toBe('vi');
  await expect
    .poll(() => readIndexedDbValue(page, STORAGE_KEYS.settings.schemaVersion))
    .toBe(SCHEMA_VERSION);

  // A reload is the next cold boot on the same device: both settings must
  // hydrate from storage, and the gate must verify the stored PIN instead of
  // asking the parent to set one again.
  await page.reload();
  await waitForBridge(page);
  await tapSplashToHub(page);
  await expectDisplayAboveMother(hubPair(page));

  await unlockParentArea(page, DEFAULT_PIN);

  await page.getByTestId('parent-tab-language').click();
  await expect(page.getByTestId('language-display-select')).toHaveValue('vi');
  await expect(page.getByTestId('language-mother-select')).toHaveValue('en');
});

test('a missing Vietnamese voice keeps both texts and shows one warning line', async ({
  page,
}) => {
  await stubSpeech(page, { withoutVoiceLanguage: 'vi' });
  // The hub welcome speaks a Vietnamese segment, which raises the one warning;
  // `setupPin` and `openParentArea` each reload and re-raise it.
  await setupPin(page);
  await openParentArea(page);
  await page.getByTestId('parent-tab-language').click();

  // Exactly one warning line in the one warning slot.
  const warningSlot = page.getByTestId('language-voice-warning');
  await expect(warningSlot.locator('.bilingual')).toHaveCount(1);
  await expect(warningSlot.getByTestId('bilingual-display')).toHaveText(
    voiceWarning.display,
  );
  await expect(warningSlot.getByTestId('bilingual-mother')).toHaveText(
    voiceWarning.mother,
  );

  // Both languages stay readable on the parent preview...
  await expect(previewPair(page).getByTestId('bilingual-display')).toHaveText(
    hubWelcome.display,
  );
  await expect(previewPair(page).getByTestId('bilingual-mother')).toHaveText(
    hubWelcome.mother,
  );

  // ...and on the kid screen after leaving the parent area.
  await page.getByTestId('parent-area-close').click();
  await expect(page.getByTestId('hub-screen')).toBeVisible();
  await expect(hubPair(page).getByTestId('bilingual-display')).toHaveText(
    hubWelcome.display,
  );
  await expect(hubPair(page).getByTestId('bilingual-mother')).toHaveText(
    hubWelcome.mother,
  );
});

test('the replay bubble repeats the last display sentence during play', async ({ page }) => {
  await stubSpeech(page);
  await gotoHub(page);
  await launchGame(page, 'volcano');

  // The intro is announced first; wait for the first pressure prompt so the
  // replayed sentence is unambiguous and the 6 s escalation has not fired.
  const bubble = page.getByTestId('guide-bubble');
  await expect(bubble).toBeVisible();
  await expect(bubble.getByTestId('bilingual-display')).toHaveText(
    VOLCANO_LINES.pressurePump.display,
  );
  const displayText = VOLCANO_LINES.pressurePump.display;

  const replay = page.getByTestId('replay-bubble');
  await expect(replay).toBeVisible();
  const spokenBefore = (await getSpokenUtterances(page)).length;

  await replay.click();
  await expect
    .poll(async () => {
      const utterances = await getSpokenUtterances(page);
      return utterances.length > spokenBefore ? utterances.at(-1)?.text : null;
    })
    .toBe(displayText);
  await expect
    .poll(async () => (await getSpokenUtterances(page)).at(-1)?.lang)
    .toBe('en');
});