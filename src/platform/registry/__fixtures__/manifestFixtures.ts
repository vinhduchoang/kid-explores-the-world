/**
 * Synthetic manifest records for registry tests.
 *
 * These are plain values, not real `src/games/` folders: discovery tests inject
 * them through its records input, so no fixture can appear in a build. The
 * valid records use real lexicon word IDs because discovery resolves them.
 */

import type { GameManifest } from '../../contract';

/** Six real lexicon IDs: the BR-13 minimum a valid manifest may declare. */
const SIX_WORDS = ['magma', 'hot', 'volcano', 'lava', 'boom', 'rock'];

/** A valid manifest; it must be discovered in the `fixtures-valid` folder. */
export const VALID_MANIFEST = {
  id: 'fixtures-valid',
  title: { display: 'Fixture Lab', mother: 'Phòng thử nghiệm' },
  blurb: { display: 'A safe test game.', mother: 'Một trò chơi thử nghiệm.' },
  icon: '/assets/games/fixtures-valid/icon.svg',
  accent: '#4fa8ff',
  version: 1,
  targetWordIds: SIX_WORDS,
} satisfies GameManifest;

/** A second valid manifest, used for ordering and filtering tests. */
export const SECOND_MANIFEST = {
  id: 'fixtures-second',
  title: { display: 'Second Fixture', mother: 'Phòng thử nghiệm hai' },
  blurb: { display: 'Another safe test game.', mother: 'Một trò chơi thử nghiệm khác.' },
  icon: '/assets/games/fixtures-second/icon.svg',
  accent: '#ffaa33',
  version: 1,
  targetWordIds: SIX_WORDS,
} satisfies GameManifest;

/** A valid manifest for the E2E-style `_fixtures-broken` folder. */
export const FIXTURE_FOLDER_MANIFEST = {
  ...VALID_MANIFEST,
  id: 'fixtures-broken',
  icon: '/assets/games/fixtures-broken/icon.svg',
} satisfies GameManifest;

/** Copies the valid record with overrides, keeping each fixture independent. */
export const manifestWith = (overrides: Record<string, unknown>): Record<string, unknown> => ({
  ...VALID_MANIFEST,
  ...overrides,
});

/** The valid record with its required `icon` field omitted. */
export const MISSING_FIELD_MANIFEST: Record<string, unknown> = {
  id: VALID_MANIFEST.id,
  title: VALID_MANIFEST.title,
  blurb: VALID_MANIFEST.blurb,
  accent: VALID_MANIFEST.accent,
  version: VALID_MANIFEST.version,
  targetWordIds: VALID_MANIFEST.targetWordIds,
};

/** A repeated word block: six entries, but `magma` appears twice. */
export const DUPLICATE_WORD_MANIFEST = manifestWith({
  targetWordIds: ['magma', 'magma', 'hot', 'lava', 'boom', 'rock'],
});

/** Five target words: one below BR-13's minimum of six. */
export const FIVE_WORD_MANIFEST = manifestWith({ targetWordIds: SIX_WORDS.slice(0, 5) });

/** Nine target words: one above BR-13's maximum of eight. */
export const NINE_WORD_MANIFEST = manifestWith({
  targetWordIds: [...SIX_WORDS, 'robot', 'learn', 'shape'],
});

/** Six valid IDs except one that the shared lexicon does not contain. */
export const UNKNOWN_WORD_MANIFEST = manifestWith({
  targetWordIds: ['magma', 'hot', 'volcano', 'lava', 'boom', 'not-a-word'],
});

/** An id that cannot match the folder it is discovered in. */
export const ID_MISMATCH_MANIFEST = manifestWith({ id: 'fixtures-other' });

/** A colour name where a six-digit hex accent is required. */
export const INVALID_ACCENT_MANIFEST = manifestWith({ accent: 'blue' });

/** A single string title instead of the required bilingual pair. */
export const NON_BILINGUAL_TITLE_MANIFEST = manifestWith({ title: 'Fixture Lab' });

/** An id with capitals and an underscore, violating the folder-name pattern. */
export const INVALID_ID_MANIFEST = manifestWith({ id: 'Fixtures_Lab' });

/** A negative game data-schema version. */
export const NEGATIVE_VERSION_MANIFEST = manifestWith({ version: -1 });