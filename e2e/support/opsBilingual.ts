import { expect, type Locator, type Page } from '@playwright/test';

import { getSettings } from '../platform/platformBridge';

/**
 * Measurement helpers for the two-language rule (CK-12, BR-10).
 *
 * The rule is a DOM property, not a screenshot: the display line must be the
 * mother line's previous sibling and render strictly larger, with the mother
 * line directly beneath it on screen. These helpers are shared by the parent
 * preview and kid-screen assertions so both are measured the same way.
 */

/** The two language settings as the app currently holds them. */
export type LanguagePair = { displayLanguage: string; motherLanguage: string };

/** Reads the persisted pair through the platform bridge. */
export const readLanguagePair = async (page: Page): Promise<LanguagePair> => {
  const settings = await getSettings(page);
  return {
    displayLanguage: settings.displayLanguage,
    motherLanguage: settings.motherLanguage,
  };
};

/** One element's computed font size in CSS pixels. */
const fontSize = (element: Locator): Promise<number> =>
  element.evaluate((node) => Number.parseFloat(window.getComputedStyle(node).fontSize));

/** The last pair inside the Language tab's live preview (the welcome line). */
export const previewPair = (page: Page): Locator =>
  page.getByTestId('language-preview').locator('.bilingual').last();

/** The kid screen's clubhouse welcome pair. */
export const hubPair = (page: Page): Locator =>
  page.getByTestId('hub-bubble').locator('.bilingual');

/** Asserts the shared bilingual shape: display first, larger, mother beneath. */
export const expectDisplayAboveMother = async (pair: Locator): Promise<void> => {
  const display = pair.getByTestId('bilingual-display');
  const mother = pair.getByTestId('bilingual-mother');

  await expect(display).toBeVisible();
  await expect(mother).toBeVisible();
  await expect(display).not.toBeEmpty();
  await expect(mother).not.toBeEmpty();

  // DOM order: the mother line is the display line's next sibling.
  expect(
    await display.evaluate((node) => node.nextElementSibling?.getAttribute('data-testid')),
  ).toBe('bilingual-mother');
  expect(await fontSize(display)).toBeGreaterThan(await fontSize(mother));

  const displayBox = await display.boundingBox();
  const motherBox = await mother.boundingBox();
  expect(displayBox).not.toBeNull();
  expect(motherBox).not.toBeNull();
  if (displayBox && motherBox) {
    expect(motherBox.y).toBeGreaterThanOrEqual(displayBox.y + displayBox.height - 1);
  }
};