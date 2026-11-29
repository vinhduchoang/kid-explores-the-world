import type { JSX } from 'react';

import { BilingualText } from '../platform/content/BilingualText';
import { storageFallbackWarning } from '../platform/content/ui-strings';
import { useSettingsStore } from '../platform/storage/settingsStore';

/**
 * The one parent-visible storage warning line (BR-16, CK-8).
 *
 * When boot fell back to the in-memory backend (blocked IndexedDB), the
 * parent area shows this single bilingual line on every tab. Play continues;
 * the warning tells the parent stars will not survive a close.
 */
export const StorageWarning = (): JSX.Element | null => {
  const storageWarning = useSettingsStore((state) => state.storageWarning);

  if (!storageWarning) {
    return null;
  }

  return (
    <div className="storage-warning" data-testid="storage-warning" role="status">
      <BilingualText text={storageFallbackWarning} size="caption" />
    </div>
  );
};