import type { JSX } from 'react';

import type { LanguageCode } from '../../platform/contract';
import { BilingualText } from '../../platform/content/BilingualText';
import { LANGUAGES, LANGUAGE_NAMES } from '../../platform/content/languages';
import {
  hubWelcome,
  languageDisplayLabel,
  languageMotherLabel,
  languagePreview,
  voiceWarning,
} from '../../platform/content/ui-strings';
import { settingsStore, useSettingsStore, useSettingsWarnings } from '../../platform/storage/settingsStore';

/**
 * The Language tab (BR-10, BR-12; CK-12, CK-13): exactly two dropdowns that
 * swap the display/mother roles, one voice-warning slot, and a live bilingual
 * preview. Selecting the language the other role already uses swaps the roles,
 * so the pair always stays two distinct languages and every change persists
 * immediately through the settings store.
 */

type LanguageRole = 'display' | 'mother';

/** The one option label for a native `<select>`: both names, since a dropdown cannot show a stacked pair. */
const optionLabel = (code: LanguageCode): string =>
  `${LANGUAGE_NAMES[code].display} / ${LANGUAGE_NAMES[code].mother}`;

/** Saves one role; a clashing choice swaps the two roles first. */
const changeRole = async (role: LanguageRole, next: LanguageCode): Promise<void> => {
  const store = settingsStore.getState();
  const { displayLanguage, motherLanguage } = store.settings;

  if (role === 'display') {
    if (next === motherLanguage) {
      await store.setMotherLanguage(displayLanguage);
    }
    await store.setDisplayLanguage(next);
    return;
  }
  if (next === displayLanguage) {
    await store.setDisplayLanguage(motherLanguage);
  }
  await store.setMotherLanguage(next);
};

export const LanguageTab = (): JSX.Element => {
  const displayLanguage = useSettingsStore((state) => state.settings.displayLanguage);
  const motherLanguage = useSettingsStore((state) => state.settings.motherLanguage);
  const { voiceWarning: missingVoice } = useSettingsWarnings();

  return (
    <div className="language-tab" data-testid="language-tab">
      <label className="language-tab__field" htmlFor="language-display-select">
        <BilingualText text={languageDisplayLabel} size="body" as="span" />
        <select
          id="language-display-select"
          className="language-tab__select"
          data-testid="language-display-select"
          value={displayLanguage}
          onChange={(event) => void changeRole('display', event.target.value as LanguageCode)}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {optionLabel(code)}
            </option>
          ))}
        </select>
      </label>

      <label className="language-tab__field" htmlFor="language-mother-select">
        <BilingualText text={languageMotherLabel} size="body" as="span" />
        <select
          id="language-mother-select"
          className="language-tab__select"
          data-testid="language-mother-select"
          value={motherLanguage}
          onChange={(event) => void changeRole('mother', event.target.value as LanguageCode)}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {optionLabel(code)}
            </option>
          ))}
        </select>
      </label>

      {/* The one warning slot (BR-12): it exists always, holds at most one line. */}
      <div
        className="language-tab__voice-warning"
        data-testid="language-voice-warning"
        aria-live="polite"
      >
        {missingVoice ? <BilingualText text={voiceWarning} size="caption" /> : null}
      </div>

      <div className="language-tab__preview" data-testid="language-preview">
        <BilingualText text={languagePreview} size="caption" />
        <BilingualText text={hubWelcome} size="title" />
      </div>
    </div>
  );
};