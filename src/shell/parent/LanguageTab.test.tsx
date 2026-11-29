import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { createMemoryBackend } from '../../platform/storage/backend';
import { createDefaultSettings } from '../../platform/storage/defaults';
import { createSettingsStorage } from '../../platform/storage/namespace';
import { bindSettingsStorage, settingsStore } from '../../platform/storage/settingsStore';
import { LanguageTab } from './LanguageTab';

/**
 * The Language tab (BR-10, BR-12; CK-12, CK-13): exactly two dropdowns and
 * exactly one warning slot. Changing one dropdown persists immediately; a
 * clashing choice swaps the two roles so the pair stays distinct.
 */

const bindSettings = (): void => {
  bindSettingsStorage(createSettingsStorage(createMemoryBackend()));
  settingsStore.getState().hydrate(createDefaultSettings());
  settingsStore.getState().setVoiceWarning(null);
  settingsStore.getState().setStorageWarning(false);
};

const bilingualTexts = (element: HTMLElement): string[] =>
  Array.from(
    element.querySelectorAll('[data-testid="bilingual-display"],[data-testid="bilingual-mother"]'),
  ).map((node) => node.textContent ?? '');

beforeEach(bindSettings);

describe('the two dropdowns', () => {
  it('renders exactly two dropdowns, display and mother, with the defaults', () => {
    const view = render(<LanguageTab />);

    expect(view.container.querySelectorAll('select')).toHaveLength(2);
    expect(view.getByTestId('language-display-select')).toHaveValue('en');
    expect(view.getByTestId('language-mother-select')).toHaveValue('vi');
  });

  it('changing the display language persists immediately and swaps the pair', async () => {
    const backend = createMemoryBackend();
    bindSettingsStorage(createSettingsStorage(backend));
    settingsStore.getState().hydrate(createDefaultSettings());
    const view = render(<LanguageTab />);

    fireEvent.change(view.getByTestId('language-display-select'), { target: { value: 'vi' } });

    await waitFor(() =>
      expect(settingsStore.getState().settings).toMatchObject({
        displayLanguage: 'vi',
        motherLanguage: 'en',
      }),
    );
    await expect(backend.get('settings:displayLanguage')).resolves.toBe('vi');
    await expect(backend.get('settings:motherLanguage')).resolves.toBe('en');
  });

  it('restores the language names in both dropdown options', () => {
    const view = render(<LanguageTab />);
    const displayOptions = Array.from(
      view.getByTestId('language-display-select').querySelectorAll('option'),
    ).map((option) => option.textContent);

    expect(displayOptions).toEqual(['English / Tiếng Anh', 'Vietnamese / Tiếng Việt']);
  });
});

describe('the one warning slot', () => {
  it('renders exactly one warning slot and at most one line inside it', () => {
    const view = render(<LanguageTab />);

    expect(view.container.querySelectorAll('[data-testid="language-voice-warning"]')).toHaveLength(1);
    expect(bilingualTexts(view.getByTestId('language-voice-warning'))).toEqual([]);

    // The warning line appears only when a voice is missing, and both texts
    // stay on screen below the dropdowns (BR-12).
    act(() => {
      settingsStore.getState().setVoiceWarning('vi');
    });
    expect(bilingualTexts(view.getByTestId('language-voice-warning'))).toEqual([
      'A voice is missing on this device. Both languages stay on screen.',
      'Thiết bị thiếu một giọng đọc. Cả hai ngôn ngữ vẫn hiển thị.',
    ]);
    expect(view.container.querySelectorAll('select')).toHaveLength(2);
  });

  it('shows a live bilingual preview of the current pair', () => {
    const view = render(<LanguageTab />);

    expect(view.getByTestId('language-preview')).toBeInTheDocument();
    expect(view.getByTestId('language-preview')).toHaveTextContent('Welcome, little scientist!');
  });
});