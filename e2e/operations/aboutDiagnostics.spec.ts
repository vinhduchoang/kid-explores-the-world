import { expect, test, type Page } from '@playwright/test';

import { SCHEMA_VERSION } from '../../src/platform/storage/defaults';
import {
  DEFAULT_PIN,
  gotoHub,
  launchGame,
  setupPin,
  stubSpeech,
  tapSplashToHub,
  unlockParentArea,
  waitForBridge,
} from '../fixtures';
import { returnHomeFromNapping } from '../support/navigation';
import { readPackageVersion } from '../support/opsBuild';
import { auditRequests, type RequestAudit } from '../support/opsNetwork';

/**
 * The About tab as the parent's local operations surface (CK-53, CK-57;
 * TC-OPS-03).
 *
 * Every diagnostic comes from the device: build stamp, storage kind and
 * persistence, voice availability, the bounded last-error buffer, and the
 * service-worker/update state. Opening and using the tab must issue no request.
 * The privacy statement names the host request-log boundary and the network-TTS
 * caveat, notices point at the bundled license inventory, the six-question FAQ
 * covers install/update/backup/storage/voices/offline, and PIN recovery warns
 * about data loss and gives the export → clear → reinstall → import → new-PIN
 * sequence.
 */

test.describe.configure({ timeout: 120_000 });

/** Makes one game mount fail once, through the E2E bridge's own failure seam. */
const failOneGameMount = async (page: Page): Promise<void> => {
  await page.evaluate(() => window.__sciencePups?.forceMountFailureOnce('volcano'));
  await launchGame(page, 'volcano');
  await expect(page.locator('.game-screen[data-game-id="volcano"]')).toHaveAttribute(
    'data-game-status',
    'napping',
  );
  // The napping screen owns its own home control (the regular corner home is
  // not rendered while napping).
  await returnHomeFromNapping(page);
};

/** Asserts the About build stamp matches the artifact and the schema version. */
const expectBuildStamp = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('about-version-appVersion-value')).toHaveText(
    readPackageVersion(),
  );
  await expect(page.getByTestId('about-version-gitSha-value')).toHaveText(
    /^[0-9a-f]{7,40}$/,
  );
  await expect(page.getByTestId('about-version-buildTime-value')).toHaveText(
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/,
  );
  await expect(page.getByTestId('about-version-schemaVersion-value')).toHaveText(
    String(SCHEMA_VERSION),
  );
  await expect(page.getByTestId('about-version-environment-value')).toHaveText('e2e');
  await expect(page.getByTestId('pwa-running-version')).toHaveText(readPackageVersion());
};

/** Asserts storage kind, permission state, and a non-empty usage estimate. */
const expectStorageDiagnostics = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('about-diagnostics-storage-kind')).toContainText(
    'IndexedDB',
  );
  await expect(page.getByTestId('about-diagnostics-persistence')).toContainText(
    /Granted|Denied|Unsupported|Checking/,
  );
  expect(
    await page.getByTestId('about-diagnostics-estimate').textContent(),
  ).not.toBe('');
};

/** Asserts both supported dictionary languages report an installed voice. */
const expectVoiceDiagnostics = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('about-diagnostics-voice-en')).toContainText(
    'Available',
  );
  await expect(page.getByTestId('about-diagnostics-voice-vi')).toContainText(
    'Available',
  );
};

/** Asserts the controlled mount failure is the newest local error. */
const expectLastErrorDiagnostic = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('about-diagnostics-last-error')).toContainText(
    'Forced mount failure',
  );
};

/** Asserts the service worker is active or registering and no update waits. */
const expectServiceWorkerDiagnostics = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('about-diagnostics-service-worker')).toContainText(
    /Active|Registering/,
  );
  await expect(page.getByTestId('about-diagnostics-update-waiting')).toContainText(
    'No',
  );
};

/** Asserts the privacy statement names the log boundary and network TTS. */
const expectPrivacySection = async (page: Page): Promise<void> => {
  const privacy = page.getByTestId('privacy-section');
  await expect(privacy.locator('.privacy-section__point')).toHaveCount(5);
  await expect(privacy).toContainText('Cloudflare');
  await expect(privacy).toContainText('network');
};

/** Asserts notices point at the bundled inventory and all FAQ topics render. */
const expectHelpAndFaq = async (page: Page): Promise<void> => {
  await expect(page.getByTestId('help-notices')).toContainText(
    'THIRD-PARTY-NOTICES.md',
  );
  for (const faq of ['install', 'update', 'backup', 'storage', 'voices', 'offline']) {
    await expect(page.getByTestId(`faq-${faq}`)).toBeVisible();
  }
};

/** Asserts the PIN-recovery warning and the five-step recovery sequence. */
const expectPinRecovery = async (page: Page): Promise<void> => {
  const recovery = page.getByTestId('pin-recovery');
  await expect(page.getByTestId('pin-recovery-warning')).toContainText('ALL progress');
  for (let step = 1; step <= 5; step += 1) {
    await expect(page.getByTestId(`pin-recovery-step-${step}`)).toBeVisible();
  }
  await expect(recovery).toContainText('Export a backup');
  await expect(recovery).toContainText('Clear the site data');
  await expect(recovery).toContainText('Reinstall');
  await expect(recovery).toContainText('Import the backup');
  await expect(recovery).toContainText('new PIN');
};

/** Asserts that opening and using About issued no HTTP or telemetry request. */
const expectNoRequests = async (audit: RequestAudit): Promise<void> => {
  await expect
    .poll(() => audit.httpRequests().length, {
      message: 'Opening and using About must not issue any request.',
    })
    .toBe(0);
  expect(audit.telemetryRequests()).toEqual([]);
};

test('shows every diagnostic field and makes no network request', async ({ page }) => {
  await stubSpeech(page);
  await gotoHub(page);
  await setupPin(page);
  await failOneGameMount(page);
  await unlockParentArea(page, DEFAULT_PIN);

  // The audit starts after the hub has settled and ends after About is read;
  // only requests caused by opening and using About are in scope.
  const audit = auditRequests(page);
  try {
    await page.getByTestId('parent-tab-about').click();
    await expect(page.getByTestId('about-tab')).toBeVisible();

    await expectBuildStamp(page);
    await expectStorageDiagnostics(page);
    await expectVoiceDiagnostics(page);
    await expectLastErrorDiagnostic(page);
    await expectServiceWorkerDiagnostics(page);
    await expectPrivacySection(page);
    await expectHelpAndFaq(page);
    await expectPinRecovery(page);
    await expectNoRequests(audit);
  } finally {
    audit.stop();
  }
});

test('keeps the last-error record session-local', async ({ page }) => {
  await stubSpeech(page);
  await gotoHub(page);
  await setupPin(page);
  await failOneGameMount(page);

  // A reload is a fresh session: the diagnostics buffer is memory-only and
  // must not claim an error from before the reload. The persisted settings and
  // hashed PIN still hydrate, so `enterParentArea` must find a verify pad.
  await page.reload();
  await waitForBridge(page);
  await tapSplashToHub(page);

  await unlockParentArea(page, DEFAULT_PIN);
  await page.getByTestId('parent-tab-about').click();
  await expect(page.getByTestId('about-tab')).toBeVisible();
  await expect(page.getByTestId('about-diagnostics-last-error')).toContainText(
    'No errors recorded',
  );
});