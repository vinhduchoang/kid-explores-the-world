import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HelpSection } from './HelpSection';

/**
 * The About notices, FAQ, and PIN-recovery body (CK-57; design §14.9): the
 * bundled notices summary points at THIRD-PARTY-NOTICES.md; the FAQ covers
 * install, update, backup, storage, voices, and offline; and the recovery
 * guide warns of the total data loss and prescribes export → clear site data
 * → reinstall → import → new PIN.
 */

describe('notices summary', () => {
  it('points at the repository inventory instead of duplicating it', () => {
    const view = render(<HelpSection />);

    const notices = view.getByTestId('help-notices');
    expect(notices).toHaveTextContent('THIRD-PARTY-NOTICES.md');
    expect(notices).toHaveTextContent('Giấy phép');
  });
});

describe('the parent FAQ', () => {
  it('covers install, update, backup, storage, voices, and offline', () => {
    const view = render(<HelpSection />);

    for (const topic of ['install', 'update', 'backup', 'storage', 'voices', 'offline']) {
      const entry = view.getByTestId(`faq-${topic}`);
      expect(within(entry).getAllByTestId('bilingual-display').length).toBeGreaterThanOrEqual(2);
      expect(entry).not.toBeEmptyDOMElement();
    }
  });

  it('keeps the answer bilingual under each question', () => {
    const view = render(<HelpSection />);

    const faq = view.getByTestId('help-faq');
    expect(within(faq).getByText('How do I back up progress?')).toBeInTheDocument();
    expect(within(faq).getByText('Làm sao sao lưu tiến độ?')).toBeInTheDocument();
  });
});

describe('PIN recovery', () => {
  it('warns of the total data loss before prescribing the steps', () => {
    const view = render(<HelpSection />);

    const warning = view.getByTestId('pin-recovery-warning');
    expect(warning).toHaveTextContent('ALL progress');
    expect(warning).toHaveTextContent('export a backup first');
  });

  it('documents export, clear site data, reinstall, import, and a new PIN in order', () => {
    const view = render(<HelpSection />);

    const steps = view.getAllByTestId(/^pin-recovery-step-/);
    expect(steps).toHaveLength(5);
    expect(steps[0]).toHaveTextContent('Export a backup');
    expect(steps[1]).toHaveTextContent('Clear the site data');
    expect(steps[2]).toHaveTextContent('Reinstall');
    expect(steps[3]).toHaveTextContent('Import the backup');
    expect(steps[4]).toHaveTextContent('Set a new PIN');
  });
});