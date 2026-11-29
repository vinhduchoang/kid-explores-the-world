import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PrivacySection } from './PrivacySection';

/**
 * The About privacy statement (CK-57; design §14.9). Five bilingual bullets in
 * a fixed order: no accounts/analytics, local-only data, the Cloudflare host
 * log boundary, the device/OS network-TTS caveat, and the on-screen-only
 * diagnostics rule.
 */

describe('the privacy statement', () => {
  it('renders all five points as bilingual pairs', () => {
    const view = render(<PrivacySection />);

    for (let index = 1; index <= 5; index += 1) {
      const point = view.getByTestId(`privacy-point-${index}`);
      expect(within(point).getByTestId('bilingual-display')).not.toBeEmptyDOMElement();
      expect(within(point).getByTestId('bilingual-mother')).not.toBeEmptyDOMElement();
    }
  });

  it('names the hosting request logs and the network-TTS caveat', () => {
    const view = render(<PrivacySection />);

    expect(view.getByTestId('privacy-point-3')).toHaveTextContent('Cloudflare');
    expect(view.getByTestId('privacy-point-3')).toHaveTextContent('request logs');
    expect(view.getByTestId('privacy-point-4')).toHaveTextContent('network');
    expect(view.getByTestId('privacy-point-4')).toHaveTextContent('not this app');
  });

  it('states the local-data boundary and the diagnostics rule', () => {
    const view = render(<PrivacySection />);

    expect(view.getByTestId('privacy-point-1')).toHaveTextContent('No accounts');
    expect(view.getByTestId('privacy-point-2')).toHaveTextContent('browser');
    expect(view.getByTestId('privacy-point-5')).toHaveTextContent('never sent anywhere');
  });
});