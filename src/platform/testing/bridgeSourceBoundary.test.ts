import { describe, expect, it } from 'vitest';

import { readSource } from '../../test/repoFile';
import { importSpecifiers } from '../../test/typescriptSource';

/**
 * Static source boundary for the E2E bridge (step 20).
 *
 * `main.tsx` may evaluate the concrete bridge import only behind the compile-
 * time E2E flag and only before React renders. The shell and the mount hook
 * must reach the adapter seam through `bridgeRegistry.ts` instead, exactly as
 * the game host already does, so no production module imports bridge code.
 */

/** The concrete bridge module, matched without catching `bridgeRegistry`. */
const isConcreteBridge = (specifier: string): boolean =>
  /(^|\/)bridge(\.ts)?$/.test(specifier);

describe('E2E bridge source boundary', () => {
  it('registers from main.tsx only behind the E2E guard and before render', () => {
    const source = readSource('src/main.tsx');
    expect(source).not.toMatch(/^import[^;]*platform\/testing\/bridge/m);

    const importIndex = source.indexOf("import('./platform/testing/bridge')");
    expect(importIndex).toBeGreaterThan(-1);
    expect(
      source.lastIndexOf("import.meta.env.VITE_E2E === '1'", importIndex),
    ).toBeGreaterThan(-1);
    expect(source.indexOf('createRoot(')).toBeGreaterThan(importIndex);
  });

  it.each(['src/shell/Shell.tsx', 'src/shell/useGameMount.ts'])(
    '%s never imports the concrete bridge',
    (sourcePath) => {
      expect(importSpecifiers(readSource(sourcePath)).filter(isConcreteBridge)).toEqual([]);
    },
  );

  it('keeps the game host on the bridge-registry seam', () => {
    const specifiers = importSpecifiers(readSource('src/shell/gameHost.ts'));

    expect(specifiers).toContain('../platform/testing/bridgeRegistry');
    expect(specifiers.filter(isConcreteBridge)).toEqual([]);
  });
});