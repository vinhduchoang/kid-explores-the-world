import { provenanceSignOffSchema } from './assetProvenanceSchema';

import type {
  ProvenanceFileEntry,
  ProvenanceManifest,
} from './assetProvenanceSchema';

export type ConceptReference = ProvenanceManifest['conceptReferences'][number];

const CHARACTER_FILES = ['public/assets/hub/pip.svg', 'public/assets/hub/cog.svg', 'public/assets/hub/sprout.svg'];
const CHARACTER_NAMES = ['pip', 'cog', 'sprout'];

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

/** Enforces the per-origin license and evidence rules from the §5.1 schema. */
export const findOriginIssues = (entries: ProvenanceFileEntry[]): string[] =>
  entries.flatMap((entry) => {
    if (entry.origin === 'in-house') {
      return entry.license === 'LicenseRef-Project-Authored'
        ? []
        : [`in-house entry needs the project-authored license: ${entry.path}`];
    }
    if (entry.origin === 'cc0-pack') {
      const issues: string[] = [];
      if (entry.license !== 'CC0-1.0') issues.push(`CC0 entry needs the CC0 license: ${entry.path}`);
      if (!entry.sourceUrl || !isHttpUrl(entry.sourceUrl)) {
        issues.push(`CC0 entry needs an http(s) sourceUrl: ${entry.path}`);
      }
      return issues;
    }
    const issues: string[] = [];
    if (entry.license !== 'LicenseRef-Commission-Assignment') {
      issues.push(`commission entry needs the assignment license: ${entry.path}`);
    }
    if (!entry.receiptRef) issues.push(`commission entry needs a receiptRef: ${entry.path}`);
    return issues;
  });

const fileStem = (path: string): string => (path.split('/').at(-1) ?? '').replace(/\.[^.]+$/, '');

/** Kenney CC0 packs may fill generic UI only; they may never name or depict the cast. */
export const findPackIssues = (entries: ProvenanceFileEntry[]): string[] =>
  entries.flatMap((entry) => {
    if (entry.origin !== 'cc0-pack') return [];
    const stem = fileStem(entry.path);
    const namesCharacter = CHARACTER_NAMES.some((name) => stem === name || stem.startsWith(`${name}-`));
    return namesCharacter ? [`CC0 pack entry may not be a character: ${entry.path}`] : [];
  });

/** Concept references may cite tools but never point at or ship a deployed file. */
export const findConceptReferenceIssues = (references: ConceptReference[]): string[] =>
  references.flatMap((reference) => {
    const issues: string[] = [];
    if (reference.file && (reference.file === 'public' || reference.file.startsWith('public/'))) {
      issues.push(`concept reference must not ship a file: ${reference.id}`);
    }
    if (!isHttpUrl(reference.termsUrl)) {
      issues.push(`concept reference needs an http(s) termsUrl: ${reference.id}`);
    }
    return issues;
  });

/** The only named characters are Pip, Cog, and Sprout; their files must be present. */
export const findCharacterFileIssues = (listedPaths: string[]): string[] =>
  CHARACTER_FILES.filter((path) => !listedPaths.includes(path)).map(
    (path) => `missing character file: ${path}`,
  );

/** A structurally valid owner sign-off is mandatory even though the schema marks it optional. */
export const findSignOffIssues = (signOff: unknown): string[] => {
  if (signOff === undefined || signOff === null) {
    return ['manifest has no owner signOff'];
  }
  const result = provenanceSignOffSchema.safeParse(signOff);
  return result.success ? [] : result.error.issues.map((issue) => `signOff: ${issue.message}`);
};