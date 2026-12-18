import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  DEVICE_MATRIX_PHRASES,
  INSTALL_GUIDANCE_PHRASES,
} from '../test/deviceSupportChecks';
import {
  GAME_DOC_ARTIFACTS,
  brokenRelativeLinks,
  findBoundaryViolations,
} from '../test/documentationBoundaryChecks';
import {
  DESIGN_RELEASE_PHRASES,
  DESIGN_ROLLBACK_PHRASES,
  POST_DEPLOY_SMOKE_ITEMS,
  RELEASE_CHECKLIST_ITEMS,
  ROLLBACK_ITEMS,
  missingItems,
  missingPhrases,
  sectionBody,
} from '../test/releaseRunbookChecks';
import { readRepoFile } from '../test/repoFile';

/**
 * Release-readiness audit (CK-53, CK-54, CK-58; design §14.6–§14.10). Read-only
 * over the committed runbook, install/device guidance, and documentation
 * boundary, so a release cannot pass on a placeholder stamp, an incomplete
 * checklist, a rollback rule, or an install/device instruction that vanished.
 * The synthetic cases prove each missing item is actually detected.
 */

const repoRoot = process.cwd();
const fileExists = (relativePath: string): boolean => existsSync(join(repoRoot, relativePath));

const readme = readRepoFile('README.md');
const design = readRepoFile('docs/features/science-pups-platform/design.md');
const provenance = readRepoFile('docs/features/science-pups-platform/asset-provenance.md');

const release = sectionBody(readme, 'Release');
const rollback = sectionBody(release, 'Rollback', 3);
const designRelease = sectionBody(design, '14.6 Versioning and release procedure', 3);
const designRollback = sectionBody(design, '14.7 Rollback and data compatibility', 3);
const designInstall = sectionBody(design, '14.8 Install and update instructions', 3);
const designDevices = sectionBody(design, '14.10 Device and browser support', 3);

describe('README release runbook', () => {
  it('has a Release section that defers to the authoritative design procedure', () => {
    expect(release).not.toBe('');
    expect(release).toMatch(/design §14\.6/i);
    expect(release).toMatch(/§14\.7/);
  });

  it('covers every release-checklist step in gate order', () => {
    expect(missingItems(release, RELEASE_CHECKLIST_ITEMS)).toEqual([]);
  });

  it('covers every post-deploy smoke check', () => {
    expect(missingItems(release, POST_DEPLOY_SMOKE_ITEMS)).toEqual([]);
  });

  it('covers every rollback rule, rehearsal step, and record field', () => {
    expect(rollback).not.toBe('');
    expect(missingItems(rollback, ROLLBACK_ITEMS)).toEqual([]);
  });

  it('reports a checklist item that a truncated runbook has lost', () => {
    const withoutRetention = release.replace(/previous production artifact/gi, '');

    expect(missingItems(withoutRetention, RELEASE_CHECKLIST_ITEMS)).toContain(
      'retention-tag-notes',
    );
  });

  it('reports a rollback statement that a truncated runbook has lost', () => {
    const withoutHostRollback = rollback.replace(/host rollback is not client rollback/gi, '');

    expect(missingItems(withoutHostRollback, ROLLBACK_ITEMS)).toContain('host-vs-client');
  });
});

describe('authoritative design procedure', () => {
  it('keeps design §14.6 as the release checklist of record', () => {
    expect(designRelease).not.toBe('');
    expect(missingPhrases(designRelease, DESIGN_RELEASE_PHRASES)).toEqual([]);
  });

  it('keeps design §14.7 as the rollback rule of record', () => {
    expect(designRollback).not.toBe('');
    expect(missingPhrases(designRollback, DESIGN_ROLLBACK_PHRASES)).toEqual([]);
  });
});

describe('install and device documentation', () => {
  it('documents the Android Chrome and iPad Safari install paths (CK-54)', () => {
    expect(designInstall).not.toBe('');
    expect(missingPhrases(designInstall, INSTALL_GUIDANCE_PHRASES)).toEqual([]);
  });

  it('documents the device support matrix and performance baseline (CK-58)', () => {
    expect(designDevices).not.toBe('');
    expect(missingPhrases(designDevices, DEVICE_MATRIX_PHRASES)).toEqual([]);
  });

  it('reports install guidance that a truncated doc has lost (CK-54)', () => {
    const withoutSharePath = designInstall.replace(/share path is the only install route/gi, '');

    expect(missingPhrases(withoutSharePath, INSTALL_GUIDANCE_PHRASES)).toContain(
      'share path is the only install route',
    );
  });

  it('reports a device caveat that a truncated matrix has lost (CK-58)', () => {
    const withoutIncognito = designDevices.replace(
      /private and incognito modes are unsupported/gi,
      '',
    );

    expect(missingPhrases(withoutIncognito, DEVICE_MATRIX_PHRASES)).toContain(
      'private and incognito modes are unsupported',
    );
  });
});

describe('documentation boundary', () => {
  it('resolves every relative link in README, design §14, and asset-provenance', () => {
    const designDelivery = sectionBody(design, '14. Deployment & Release');

    expect(brokenRelativeLinks(readme, '', fileExists)).toEqual([]);
    expect(
      brokenRelativeLinks(designDelivery, 'docs/features/science-pups-platform', fileExists),
    ).toEqual([]);
    expect(
      brokenRelativeLinks(provenance, 'docs/features/science-pups-platform', fileExists),
    ).toEqual([]);
  });

  it('keeps all four artifacts in every game documentation folder', () => {
    const gameDocs = join(repoRoot, 'docs', 'game');
    const slugs = readdirSync(gameDocs, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    expect(slugs).toEqual(
      expect.arrayContaining(['shadow-puppet', 'teach-cog', 'volcano', 'volcano-rescue']),
    );
    for (const slug of slugs) {
      for (const artifact of GAME_DOC_ARTIFACTS) {
        expect(existsSync(join(gameDocs, slug, artifact)), `${slug}/${artifact}`).toBe(true);
      }
    }
  });

  it('introduces no game-scoped ID, rule definition, or gameplay heading', () => {
    expect(findBoundaryViolations(readme)).toEqual([]);
    expect(findBoundaryViolations(provenance)).toEqual([]);
  });

  it('flags a synthetic boundary violation in each case', () => {
    expect(findBoundaryViolations('| BR-VOL-9 | wrong scope |')).toContain(
      'game-scoped rule or test ID',
    );
    expect(findBoundaryViolations('| BR-SHADOW-9 | wrong scope |')).toContain(
      'game-scoped rule or test ID',
    );
    expect(findBoundaryViolations('| BR-RESCUE-9 | wrong scope |')).toContain(
      'game-scoped rule or test ID',
    );
    expect(findBoundaryViolations('| BR-7 | second definition |')).toContain(
      'platform rule/use-case/test definition',
    );
    expect(findBoundaryViolations('### Volcano stage flow')).toContain(
      'game-specific gameplay heading',
    );
  });
});