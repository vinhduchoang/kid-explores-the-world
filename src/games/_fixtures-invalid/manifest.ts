/**
 * E2E-only fixture extension with an *invalid* manifest (CK-3, step 20).
 *
 * `targetWordIds` is missing on purpose, so manifest validation quarantines the
 * folder instead of admitting it to the catalogue. In the E2E build discovery
 * sees `_*` folders and strips one leading `_`, making the effective ID
 * `fixtures-invalid` — which is also what a folder-ID mismatch would report if
 * the manifest were otherwise valid.
 *
 * The value is intentionally untyped: an invalid extension in the wild is plain
 * data that the Zod schema must reject, not a value the compiler has vetted.
 */

export default {
  id: 'fixtures-invalid',
  title: { display: 'Invalid Fixture', mother: 'Phòng thử nghiệm không hợp lệ' },
  blurb: {
    display: 'A test game with a missing required field.',
    mother: 'Một trò chơi thử nghiệm thiếu trường bắt buộc.',
  },
  icon: '/assets/games/fixtures-invalid/icon.svg',
  accent: '#8a63d2',
  version: 1,
};