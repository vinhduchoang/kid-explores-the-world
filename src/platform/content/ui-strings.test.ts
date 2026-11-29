import { describe, expect, it } from 'vitest';

import { UI_STRINGS } from './ui-strings';

/**
 * Every surface string this step must provide. Later steps import these keys
 * instead of writing literal UI copy.
 */
const REQUIRED_KEYS = [
  'appTitle',
  'splashTapToPlay',
  'hubTitle',
  'hubWelcome',
  'homeButton',
  'parentGearLabel',
  'wordGarden',
  'wordGardenEmpty',
  'stickerWall',
  'stickerWallEmpty',
  'replayLastLine',
  'findItPrompt',
  'wordCardSkip',
  'parentAreaTitle',
  'parentHoldHint',
  'closeButton',
  'pinSetTitle',
  'pinConfirmTitle',
  'pinEnterTitle',
  'pinMismatch',
  'pinIncorrect',
  'pinUnavailable',
  'tabGames',
  'tabLanguage',
  'tabAudio',
  'tabProgress',
  'tabAbout',
  'aboutVersion',
  'aboutDiagnostics',
  'aboutStorageBackup',
  'aboutPrivacy',
  'aboutNotices',
  'toggleOn',
  'toggleOff',
  'gamesTargetWords',
  'languageDisplayLabel',
  'languageMotherLabel',
  'languagePreview',
  'voiceWarning',
  'audioMusicLabel',
  'audioEffectsLabel',
  'progressStars',
  'progressResetGame',
  'progressResetAll',
  'progressKeepsWords',
  'storageFallbackWarning',
  'storageDurabilityWarning',
  'offlineBanner',
  'updateAvailableBanner',
  'nappingTitle',
  'nappingBody',
  // About diagnostics, storage/backup, privacy, and help copy (step 30).
  'aboutStorageKind',
  'backupExportButton',
  'backupImportLabel',
  'backupImportNewer',
  'backupPinRequiredNotice',
  'durabilityNotPersistent',
  'durabilityQuotaPressure',
  'durabilityWriteFailure',
  'privacyHostLogs',
  'privacyNetworkTts',
  'privacyDiagnosticsStay',
  'noticesSummary',
  'faqInstallQuestion',
  'faqUpdateAnswer',
  'faqBackupAnswer',
  'faqStorageAnswer',
  'faqVoicesAnswer',
  'faqOfflineAnswer',
  'pinRecoveryHeading',
  'pinRecoveryWarning',
  'pinRecoveryStep1',
  'pinRecoveryStep5',
] as const;

describe('UI string table', () => {
  it('provides every shell, hub, parent, and failure string', () => {
    const missing = REQUIRED_KEYS.filter((key) => !(key in UI_STRINGS));

    expect(missing).toEqual([]);
  });

  it('stores bilingual objects rather than plain strings', () => {
    const plainValues = Object.entries(UI_STRINGS)
      .filter(([, value]) => typeof value !== 'object' || value === null)
      .map(([key]) => key);

    expect(plainValues).toEqual([]);
  });

  it('keeps display and mother text non-empty for every string', () => {
    const incomplete = Object.entries(UI_STRINGS)
      .filter(
        ([, value]) =>
          typeof value.display !== 'string' ||
          typeof value.mother !== 'string' ||
          value.display.trim() === '' ||
          value.mother.trim() === '',
      )
      .map(([key]) => key);

    expect(incomplete).toEqual([]);
  });
});