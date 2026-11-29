import { z } from 'zod';

/**
 * Machine encoding of the manifest schema in
 * `docs/features/science-pups-platform/asset-provenance.md` §5.1, plus the
 * release-gate sign-off required by §8. Unknown properties are rejected at
 * every level, so a typo cannot smuggle an unreviewed field into the inventory.
 */
export const FILE_LICENSE_ALLOWLIST = [
  'LicenseRef-Project-Authored',
  'LicenseRef-Commission-Assignment',
  'CC0-1.0',
] as const;

const SHA256_PATTERN = /^[a-f0-9]{64}$/;
const SHIPPED_ASSET_PATH_PATTERN = /^public\/(assets|icons)\/[^/]+(\/[^/]+)*$/;
const UTF8_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date, rejecting values such as `2026-02-30`. */
const isIsoDate = (value: string): boolean => {
  if (!UTF8_DATE_PATTERN.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const isoDateSchema = z.string().refine(isIsoDate, 'must be an ISO YYYY-MM-DD date');

export const provenanceFileEntrySchema = z.strictObject({
  path: z.string().regex(SHIPPED_ASSET_PATH_PATTERN),
  sha256: z.string().regex(SHA256_PATTERN),
  kind: z.enum(['art', 'icon', 'ui', 'word-card']),
  origin: z.enum(['in-house', 'commission', 'cc0-pack']),
  author: z.string().min(1),
  license: z.enum(FILE_LICENSE_ALLOWLIST),
  sourceUrl: z.string().min(1).optional(),
  receiptRef: z.string().min(1).optional(),
  sourceFile: z.string().min(1),
  date: isoDateSchema,
  modifications: z.array(z.string()),
  attribution: z.string(),
  reviewedBy: z.string().min(1),
  status: z.enum(['final', 'placeholder']),
});

export const provenanceAudioRecipeSchema = z.strictObject({
  id: z.string().min(1),
  sourceFile: z.string().min(1),
  description: z.string().min(1),
  license: z.literal('LicenseRef-Synthesized'),
  date: isoDateSchema,
});

export const provenanceConceptReferenceSchema = z.strictObject({
  id: z.string().min(1),
  tool: z.string().min(1),
  termsUrl: z.string().min(1),
  termsDate: isoDateSchema,
  reviewedBy: z.string().min(1),
  usedFor: z.string().min(1),
  file: z.string().optional(),
});

export const provenanceSignOffSchema = z.strictObject({
  reviewedBy: z.string().min(1),
  reviewedAt: isoDateSchema,
  releaseVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
});

export const provenanceManifestSchema = z.strictObject({
  schemaVersion: z.literal(1),
  files: z.array(provenanceFileEntrySchema),
  audioRecipes: z.array(provenanceAudioRecipeSchema),
  conceptReferences: z.array(provenanceConceptReferenceSchema),
  signOff: provenanceSignOffSchema.optional(),
});

export type ProvenanceManifest = z.infer<typeof provenanceManifestSchema>;
export type ProvenanceFileEntry = z.infer<typeof provenanceFileEntrySchema>;
export type ProvenanceSignOff = z.infer<typeof provenanceSignOffSchema>;