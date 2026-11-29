/**
 * The single factory for bilingual UI strings.
 *
 * Every UI-string table builds its values through `bi`, so the display/mother
 * pair is declared once and the "both languages, never display-only" rule
 * cannot drift between tables (BR-10, BR-14).
 */

import type { BilingualText } from '../contract';

/**
 * Builds one bilingual pair: display-language text above its mother-language
 * translation.
 *
 * Both arguments are required, so a table cannot ship a display-only string.
 */
export const bi = (display: string, mother: string): BilingualText => ({ display, mother });