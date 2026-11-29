import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatBuildStamp, readBuildStamp } from '../../platform/build/buildStamp';
import {
  aboutAppVersion,
  aboutBuildTime,
  aboutEnvironment,
  aboutGitSha,
  aboutSchemaVersion,
} from '../../platform/content/ui-strings';
import { AboutVersionSection } from './AboutVersionSection';

/**
 * The About Version build stamp (CK-53, CK-54; design §14.9). Every field is
 * rendered from the compile-time stamp with a bilingual label, and reading it
 * performs no network request of any kind.
 */

const FIELDS = [
  ['appVersion', aboutAppVersion],
  ['gitSha', aboutGitSha],
  ['buildTime', aboutBuildTime],
  ['schemaVersion', aboutSchemaVersion],
  ['environment', aboutEnvironment],
] as const;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('build stamp fields', () => {
  it('renders all five fields in order with display/mother label pairs', () => {
    const view = render(<AboutVersionSection />);
    const rows = Array.from(view.container.querySelectorAll('.about-version__row'));

    expect(rows.map((row) => row.getAttribute('data-testid'))).toEqual(
      FIELDS.map(([field]) => `about-version-${field}`),
    );
    for (const [field, label] of FIELDS) {
      const row = view.getByTestId(`about-version-${field}`);
      expect(row.querySelector('[data-testid="bilingual-display"]')).toHaveTextContent(
        label.display,
      );
      expect(row.querySelector('[data-testid="bilingual-mother"]')).toHaveTextContent(
        label.mother,
      );
    }
  });

  it('renders the injected version, schema version, and build values', () => {
    const stamp = formatBuildStamp(readBuildStamp());
    const view = render(<AboutVersionSection />);

    expect(view.getByTestId('about-version-appVersion-value')).toHaveTextContent(
      stamp.appVersion,
    );
    expect(view.getByTestId('about-version-schemaVersion-value')).toHaveTextContent(
      stamp.schemaVersion,
    );
    for (const [field] of FIELDS) {
      expect(view.getByTestId(`about-version-${field}-value`)).not.toBeEmptyDOMElement();
    }
  });
});

describe('network silence', () => {
  it('renders without making any fetch or XHR request', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const openSpy = vi.fn();
    vi.stubGlobal('XMLHttpRequest', class { open = openSpy; send = vi.fn(); });

    render(<AboutVersionSection />);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
  });
});