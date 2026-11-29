import type { ProvenanceFileEntry } from './assetProvenanceSchema';

/** A structurally valid in-house entry used as the base for negative cases. */
export const validFileEntry: ProvenanceFileEntry = {
  path: 'public/assets/hub/pip.svg',
  sha256: '0'.repeat(64),
  kind: 'art',
  origin: 'in-house',
  author: 'Science Pups project',
  license: 'LicenseRef-Project-Authored',
  sourceFile: 'public/assets/hub/pip.svg',
  date: '2026-11-28',
  modifications: [],
  attribution: 'none',
  reviewedBy: 'Science Pups owner',
  status: 'final',
};

/** A complete CC0 filler entry; Kenney packs are the only allowed CC0 route. */
export const cc0FillerEntry: ProvenanceFileEntry = {
  ...validFileEntry,
  path: 'public/assets/ui/kenney-button.svg',
  origin: 'cc0-pack',
  license: 'CC0-1.0',
  sourceUrl: 'https://kenney.nl/assets/ui-pack',
};

/** A complete commission entry with the signed-assignment receipt reference. */
export const commissionEntry: ProvenanceFileEntry = {
  ...validFileEntry,
  origin: 'commission',
  license: 'LicenseRef-Commission-Assignment',
  receiptRef: 'assets-src/receipts/assignment.pdf',
};

/** Wraps file entries in the minimum valid top-level manifest shape. */
export const manifestWith = (files: unknown[]) => ({
  schemaVersion: 1,
  files,
  audioRecipes: [],
  conceptReferences: [],
});