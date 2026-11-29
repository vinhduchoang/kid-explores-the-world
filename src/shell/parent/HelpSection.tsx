import type { JSX } from 'react';

import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  faqBackupAnswer,
  faqBackupQuestion,
  faqHeading,
  faqInstallAnswer,
  faqInstallQuestion,
  faqOfflineAnswer,
  faqOfflineQuestion,
  faqStorageAnswer,
  faqStorageQuestion,
  faqUpdateAnswer,
  faqUpdateQuestion,
  faqVoicesAnswer,
  faqVoicesQuestion,
  noticesSummary,
  pinRecoveryHeading,
  pinRecoveryStep1,
  pinRecoveryStep2,
  pinRecoveryStep3,
  pinRecoveryStep4,
  pinRecoveryStep5,
  pinRecoveryWarning,
} from '../../platform/content/ui-strings';

/**
 * The About notices, FAQ, and PIN-recovery body (CK-57; design §14.9): a
 * bundled summary pointing at `THIRD-PARTY-NOTICES.md`, the six parent
 * questions (install, update, backup, storage, voices, offline), and the
 * recovery path for a lost PIN — no reset screen exists, so the guide warns of
 * the data loss and prescribes export → clear site data → reinstall → import
 * → new PIN.
 */

type FaqEntry = {
  id: string;
  question: BilingualText;
  answer: BilingualText;
};

/** The six FAQ entries, in the reading order a parent scans them. */
const FAQ_ENTRIES: readonly FaqEntry[] = [
  { id: 'install', question: faqInstallQuestion, answer: faqInstallAnswer },
  { id: 'update', question: faqUpdateQuestion, answer: faqUpdateAnswer },
  { id: 'backup', question: faqBackupQuestion, answer: faqBackupAnswer },
  { id: 'storage', question: faqStorageQuestion, answer: faqStorageAnswer },
  { id: 'voices', question: faqVoicesQuestion, answer: faqVoicesAnswer },
  { id: 'offline', question: faqOfflineQuestion, answer: faqOfflineAnswer },
];

/** The five ordered recovery steps, exported first and new-PIN last. */
const RECOVERY_STEPS: readonly BilingualText[] = [
  pinRecoveryStep1,
  pinRecoveryStep2,
  pinRecoveryStep3,
  pinRecoveryStep4,
  pinRecoveryStep5,
];

export const HelpSection = (): JSX.Element => (
  <div className="help-section" data-testid="help-section">
    <section className="help-section__notices" data-testid="help-notices">
      <BilingualPair text={noticesSummary} size="caption" />
    </section>

    <section className="help-section__faq" data-testid="help-faq">
      <h3 className="help-section__subheading">
        <BilingualPair text={faqHeading} size="body" as="span" />
      </h3>
      <dl className="help-section__faq-list">
        {FAQ_ENTRIES.map((entry) => (
          <div key={entry.id} className="help-section__faq-entry" data-testid={`faq-${entry.id}`}>
            <dt>
              <BilingualPair text={entry.question} size="caption" as="span" />
            </dt>
            <dd>
              <BilingualPair text={entry.answer} size="caption" as="span" />
            </dd>
          </div>
        ))}
      </dl>
    </section>

    <section className="help-section__recovery" data-testid="pin-recovery">
      <h3 className="help-section__subheading">
        <BilingualPair text={pinRecoveryHeading} size="caption" as="span" />
      </h3>
      <p className="help-section__recovery-warning" data-testid="pin-recovery-warning" role="status">
        <BilingualPair text={pinRecoveryWarning} size="caption" as="span" />
      </p>
      <ol className="help-section__recovery-steps">
        {RECOVERY_STEPS.map((step, index) => (
          <li key={index} data-testid={`pin-recovery-step-${index + 1}`}>
            <BilingualPair text={step} size="caption" as="span" />
          </li>
        ))}
      </ol>
    </section>
  </div>
);