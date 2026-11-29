/**
 * The shared bilingual UI-string table: one import surface for every shell,
 * parent, runtime, and About string.
 *
 * The copy lives in focused table modules — shell, parent area, runtime,
 * About, privacy, and help — and this barrel re-exports every named string and
 * the aggregate `UI_STRINGS` record. Screens import from here instead of
 * writing literal copy, so the display-before-mother rule is never bypassed
 * and every line exists in both languages (BR-10, BR-14).
 *
 * Step 21 appends the PWA running-version and update copy. Step 29 appends the
 * build-stamp labels. Step 30 appends the About privacy statement, notice
 * summary, parent FAQ, and PIN-recovery copy.
 */

import type { BilingualText } from '../contract';
import { ABOUT_STRINGS } from './aboutStrings';
import { HELP_STRINGS } from './helpStrings';
import { PARENT_AREA_STRINGS } from './parentAreaStrings';
import { PRIVACY_STRINGS } from './privacyStrings';
import { RUNTIME_STRINGS } from './runtimeStrings';
import { SHELL_STRINGS } from './shellStrings';

// Each table module stays focused by concern; re-exporting everything here
// keeps a single import surface for screens.
export * from './aboutStrings';
export * from './helpStrings';
export * from './parentAreaStrings';
export * from './privacyStrings';
export * from './runtimeStrings';
export * from './shellStrings';

/**
 * The complete table, keyed by stable camelCase name. The spread order keeps
 * the original grouping: shell, parent area, runtime, then the About tables.
 */
export const UI_STRINGS = {
  ...SHELL_STRINGS,
  ...PARENT_AREA_STRINGS,
  ...RUNTIME_STRINGS,
  ...ABOUT_STRINGS,
  ...PRIVACY_STRINGS,
  ...HELP_STRINGS,
} as const satisfies Record<string, BilingualText>;

/** Any key of the shared UI string table. */
export type UiStringKey = keyof typeof UI_STRINGS;