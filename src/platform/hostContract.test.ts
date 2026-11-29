import { describe, expect, it } from 'vitest';

import { readSource } from '../test/repoFile';
import { importSpecifiers } from '../test/typescriptSource';

/**
 * Static host-composition boundary (CK-2, CK-4).
 *
 * Game hosting is the one place the shell hands capabilities to game code. It
 * may reach the E2E adapter only through the step-14 registry seam, never
 * through the concrete bridge, and it may never name a game folder or Phaser.
 * Step 22 repeats the raw source scan across the whole tree; this test keeps
 * the hosting modules honest on their own.
 */

/** The concrete bridge module, matched without catching `bridgeRegistry`. */
const isConcreteBridge = (specifier: string): boolean => /(^|\/)bridge(\.ts)?$/.test(specifier);

const HOST_SOURCES = [
  'src/shell/gameHost.ts',
  'src/shell/gameMountSession.ts',
  'src/shell/gameMountLifecycle.ts',
  'src/shell/useGameMount.ts',
  'src/shell/GameScreen.tsx',
];

describe('host composition import boundary', () => {
  it.each(HOST_SOURCES)('%s never imports the concrete test bridge', (sourcePath) => {
    expect(importSpecifiers(readSource(sourcePath)).filter(isConcreteBridge)).toEqual([]);
  });

  it('reaches the E2E adapter only through the bridge registry seam', () => {
    const source = readSource('src/shell/gameHost.ts');

    expect(importSpecifiers(source)).toContain('../platform/testing/bridgeRegistry');
    expect(source).toContain('getHostTest');
  });

  it('sees dynamic import() and require() of the concrete bridge', () => {
    const source = [
      "const loadBridge = () => import('../platform/testing/bridge');",
      "const legacyBridge = require('../platform/testing/bridge.ts');",
    ].join('\n');

    expect(importSpecifiers(source).filter(isConcreteBridge)).toEqual([
      '../platform/testing/bridge',
      '../platform/testing/bridge.ts',
    ]);
  });

  it('takes every game-facing capability type from the contract module', () => {
    const contractImport = readSource('src/shell/gameHost.ts').match(
      /import type \{([^}]+)\} from '\.\.\/platform\/contract'/,
    );
    const importedTypes = contractImport?.[1] ?? '';

    for (const capability of [
      'GameHost',
      'GameTestAdapter',
      'GuideApi',
      'NarrationApi',
      'StorageApi',
    ]) {
      expect(importedTypes).toContain(capability);
    }
  });

  it.each(HOST_SOURCES)('%s never names a game folder or Phaser', (sourcePath) => {
    const specifiers = importSpecifiers(readSource(sourcePath));

    expect(specifiers.filter((specifier) => specifier.includes('/games/'))).toEqual([]);
    expect(specifiers).not.toContain('phaser');
  });

  it('ships the real game screen through the slot instead of a placeholder', () => {
    const slot = readSource('src/shell/screens/GameSlot.tsx');

    expect(slot).toContain("export { default } from '../GameScreen'");
    expect(slot).not.toContain('data-screen-placeholder');
  });
});