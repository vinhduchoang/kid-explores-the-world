/**
 * Zod validation for extension manifests (BR-1, BR-3, CK-3).
 *
 * Manifests load eagerly at boot, so they are validated with `safeParse`: one
 * malformed game must quarantine itself, never break the catalogue for the
 * others. Issues carry a dotted field path so a dev log tells the author
 * exactly which key to fix.
 */

import { z } from 'zod';

import { TARGET_WORD_MAX, TARGET_WORD_MIN } from '../content/wordRules';
import type { GameManifest } from '../contract';

/** IDs are folder names: lowercase, start with a letter, hyphen-separated. */
const ID_PATTERN = /^[a-z][a-z0-9-]*$/;

/** Station accent colours are opaque six-digit hex values. */
const ACCENT_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** Both language sides must exist, because the bilingual rule always renders both. */
const bilingualTextSchema = z.strictObject({
  display: z.string().min(1),
  mother: z.string().min(1),
});

/** True when every value appears at most once. */
const hasUniqueValues = (values: readonly string[]): boolean =>
  new Set(values).size === values.length;

const manifestSchema = z.strictObject({
  id: z.string().regex(ID_PATTERN),
  title: bilingualTextSchema,
  blurb: bilingualTextSchema,
  icon: z.string().min(1),
  // Optional per-game station art: the hub falls back to `icon`, so a new
  // folder never needs a hub edit just to appear.
  stationArt: z.string().min(1).optional(),
  hostPup: z.enum(['pip', 'cog', 'sprout']).optional(),
  accent: z.string().regex(ACCENT_PATTERN),
  version: z.number().int().min(0),
  targetWordIds: z
    .array(z.string().min(1))
    .min(TARGET_WORD_MIN)
    .max(TARGET_WORD_MAX)
    // The refine runs on the array itself, so an empty path reports at
    // `targetWordIds` rather than nesting a second copy of the field name.
    .refine(hasUniqueValues, { message: 'targetWordIds must be unique', path: [] }),
});

/** One field-level manifest problem, named by its dotted path. */
export type ManifestIssue = {
  field: string;
  message: string;
};

/** `ok: true` carries the validated manifest; `ok: false` every field issue. */
export type ManifestParseResult =
  | { ok: true; manifest: GameManifest }
  | { ok: false; issues: ManifestIssue[] };

/** Names the root value when Zod reports an issue outside any field. */
const formatIssueField = (path: readonly PropertyKey[]): string =>
  path.length === 0 ? 'manifest' : path.map(String).join('.');

/**
 * Validates one unknown manifest value without throwing.
 *
 * Discovery quarantines a folder on `ok: false` and keeps every other game in
 * the catalogue, so a hand-edited manifest can never blank the app.
 */
export const parseManifest = (value: unknown): ManifestParseResult => {
  const result = manifestSchema.safeParse(value);
  if (result.success) {
    return { ok: true, manifest: result.data };
  }

  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({
      field: formatIssueField(issue.path),
      message: issue.message,
    })),
  };
};