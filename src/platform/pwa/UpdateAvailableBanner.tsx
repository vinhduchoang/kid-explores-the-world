import type { JSX } from 'react';

import { useShellStore } from '../../shell/store';
import { BilingualText } from '../content/BilingualText';
import { updateAvailableBanner } from '../content/ui-strings';

import './pwa.css';

/**
 * The non-interactive update notice for the parent Games tab (CK-54; design
 * §14.8).
 *
 * It reads the same shell-store `needRefresh` field as the About status, so the
 * E2E bridge can drive it. There is deliberately no button: applying an update
 * is possible only from About, after the parent opens the gated area.
 */
export const UpdateAvailableBanner = (): JSX.Element | null => {
  const needRefresh = useShellStore((state) => state.needRefresh);

  if (!needRefresh) {
    return null;
  }

  return (
    <div className="update-available-banner" role="status" data-testid="update-available-banner">
      <BilingualText text={updateAvailableBanner} size="caption" />
    </div>
  );
};