import type { JSX } from 'react';

import type { BilingualText } from '../../platform/contract';
import { BilingualText as BilingualPair } from '../../platform/content/BilingualText';
import {
  aboutDiagnostics,
  aboutNotices,
  aboutPrivacy,
  aboutStorageBackup,
  aboutVersion,
} from '../../platform/content/ui-strings';
import { PwaUpdateStatus } from '../../platform/pwa/PwaUpdateStatus';
import { AboutVersionSection } from './AboutVersionSection';
import { BackupSection } from './BackupSection';
import { DiagnosticsSection } from './DiagnosticsSection';
import { HelpSection } from './HelpSection';
import { PrivacySection } from './PrivacySection';

import './about.css';

/**
 * The about tab body (CK-18, CK-57): the five frozen section headings, each
 * composed of its own section module.
 *
 * - Version — step 21's running version and parent-confirmed update status
 *   beside step 29's build stamp.
 * - Diagnostics — storage kind/persistence/estimate, voice status, last
 *   error, and the service-worker/update state (step 30).
 * - Storage & backup — durability warnings, export/import, last export, and
 *   the new-PIN requirement after an import (step 30).
 * - Privacy — the design §14.9 statement including the host-log boundary and
 *   the network-TTS caveat (step 30).
 * - Notices & FAQ — the notices summary, the parent FAQ, and PIN recovery
 *   (step 30).
 *
 * Composition only: no section body, copy, or behaviour lives in this file,
 * and nothing here performs a network request.
 */

type AboutSection = {
  id: string;
  heading: BilingualText;
  Body: () => JSX.Element;
};

/** The five About sections in display order, one module per body. */
const ABOUT_SECTIONS: ReadonlyArray<AboutSection> = [
  {
    id: 'version',
    heading: aboutVersion,
    Body: () => (
      <>
        <PwaUpdateStatus />
        <AboutVersionSection />
      </>
    ),
  },
  { id: 'diagnostics', heading: aboutDiagnostics, Body: DiagnosticsSection },
  { id: 'storage', heading: aboutStorageBackup, Body: BackupSection },
  { id: 'privacy', heading: aboutPrivacy, Body: PrivacySection },
  { id: 'notices', heading: aboutNotices, Body: HelpSection },
];

export const AboutTab = (): JSX.Element => (
  <div className="about-tab" data-testid="about-tab">
    {ABOUT_SECTIONS.map((section) => (
      <section
        key={section.id}
        className="about-tab__section"
        data-testid={`about-section-${section.id}`}
      >
        <h2 className="about-tab__section-heading">
          <BilingualPair text={section.heading} size="body" />
        </h2>
        <div className="about-tab__section-body" data-testid={`about-section-${section.id}-body`}>
          <section.Body />
        </div>
      </section>
    ))}
  </div>
);