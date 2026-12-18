import { describe, expect, it } from 'vitest';

import { findForbiddenImports } from '../../../test/gameImportChecks';
import { listRepoFiles, readRepoFile } from '../../../test/repoFile';
import { methodBodies, stripSourceComments } from '../../../test/typescriptSource';
import {
  AUDIO_ENTRY_POINT,
  AUDIO_FILE,
  RANDOM,
  TEXT_NODE,
  TIMER,
} from '../__fixtures__/auditPatterns';

/**
 * Local static audits for the interaction-surface scene modules (CK-18, CK-19,
 * CK-23, CK-28, CK-33).
 *
 * The platform play-surface audit still runs over every scene folder; these
 * checks fail fast while the modules are being written: no update loop, no
 * random source, no timer, no canvas text, no remote URL, no audio file, and
 * the game import boundary honored. All game audio lives in `zoneMusic.ts`.
 */

const INTERACTION_MODULES = [
  'targetGeometry.ts',
  'movementLayout.ts',
  'movementControls.ts',
  'movementView.ts',
  'zoneLayerData.ts',
  'zoneLayers.ts',
  'zoneMusic.ts',
  'assemblyBench.ts',
  'toolBeltData.ts',
  'toolBeltDrag.ts',
  'toolBeltMount.ts',
  'toolBelt.ts',
  'bigFixVisuals.ts',
  'bigFixHudArt.ts',
  'bigFixHud.ts',
  'bigFix.ts',
  'companion.ts',
] as const;

const SCENE_ROOT = 'src/games/volcano-rescue/scenes';
const ASSET_ROOT = 'public/assets/games/volcano-rescue';

/** Comment-stripped source, so documentation never satisfies a check. */
const code = (file: string): string => stripSourceComments(readRepoFile(`${SCENE_ROOT}/${file}`));

describe('the interaction modules import only the game folder and the contract', () => {
  it.each(INTERACTION_MODULES)('%s stays inside the game boundary', (file) => {
    const path = `${SCENE_ROOT}/${file}`;
    expect(findForbiddenImports(path, readRepoFile(path), 'volcano-rescue')).toEqual([]);
  });
});

describe('the interaction modules are allocation-free outside create', () => {
  it.each(INTERACTION_MODULES)('%s declares no update() loop', (file) => {
    expect(methodBodies(code(file), 'update')).toEqual([]);
  });
});

describe('deterministic authored motion', () => {
  it.each(INTERACTION_MODULES)('%s chooses no random source', (file) => {
    expect(code(file)).not.toMatch(RANDOM);
  });
});

describe('no timers and no canvas text', () => {
  it.each(INTERACTION_MODULES)('%s schedules no timer', (file) => {
    expect(code(file)).not.toMatch(TIMER);
  });

  it.each(INTERACTION_MODULES)('%s renders no text node', (file) => {
    expect(code(file)).not.toMatch(TEXT_NODE);
  });
});

describe('offline and no-audio conformance', () => {
  it.each(INTERACTION_MODULES.filter((file) => file !== 'zoneMusic.ts'))(
    '%s reaches no audio entry point',
    (file) => {
      expect(code(file)).not.toMatch(AUDIO_ENTRY_POINT);
    },
  );

  it('keeps the one audio owner DEV-logged through the shared logger', () => {
    const music = code('zoneMusic.ts');

    expect(music).toMatch(AUDIO_ENTRY_POINT);
    // The swallowed audio failures log through the shared contract logger
    // (CK-24); the inline DEV gate moved into devLogger.ts.
    expect(music).toMatch(/createDevLogger|logDev/);
    expect(music).not.toMatch(/\.(?:mp3|ogg|wav|m4a)\b/i);
  });

  it('ships no audio file under the game asset folder', () => {
    expect(listRepoFiles(ASSET_ROOT).filter((path) => AUDIO_FILE.test(path))).toEqual([]);
  });

  it.each(INTERACTION_MODULES)('%s carries no remote URL in runtime data', (file) => {
    expect(code(file)).not.toMatch(/https?:\/\//i);
  });
});