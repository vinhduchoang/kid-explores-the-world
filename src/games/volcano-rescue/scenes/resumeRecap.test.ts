import { describe, expect, it, vi } from 'vitest';

// The recap view uses Phaser's pointer event constant; the pure gate does not.
vi.mock('phaser', () => ({
  default: { Input: { Events: { GAMEOBJECT_POINTER_DOWN: 'gameobjectdown' } } },
}));

import { readRepoFile } from '../../../test/repoFile';
import { stripSourceComments } from '../../../test/typescriptSource';
import type { Chapter } from '../storyState';
import { createRecapGate } from './resumeRecap';

/**
 * The resume-recap gate order (CK-10, BR-RESCUE-11).
 *
 * A continue is valid exactly once per opening: a double tap, a tap before the
 * recap opens, or a tap after it closed must never trigger a second restore.
 * The stamps snapshot must be detached from the gate's memory.
 */

describe('recap gate order', () => {
  it('starts closed and ignores a continue before it opens', () => {
    const gate = createRecapGate();

    expect(gate.isOpen()).toBe(false);
    expect(gate.takeContinue()).toBe(false);
  });

  it('reports exactly one continue per opening and closes as it reports', () => {
    const gate = createRecapGate();

    gate.open([1]);
    expect(gate.isOpen()).toBe(true);
    expect(gate.takeContinue()).toBe(true);
    expect(gate.isOpen()).toBe(false);
    expect(gate.takeContinue()).toBe(false);
  });

  it('accepts a new opening after the previous run continued', () => {
    const gate = createRecapGate();

    gate.open([1]);
    expect(gate.takeContinue()).toBe(true);
    gate.open([1, 2]);
    expect(gate.isOpen()).toBe(true);
    expect(gate.stamps()).toEqual([1, 2]);
    expect(gate.takeContinue()).toBe(true);
  });

  it('closes without reporting a continue after a hide', () => {
    const gate = createRecapGate();

    gate.open([1, 3]);
    gate.close();

    expect(gate.isOpen()).toBe(false);
    expect(gate.takeContinue()).toBe(false);
  });

  it('remembers the saved stamps in order', () => {
    const gate = createRecapGate();

    gate.open([1, 2, 3]);

    expect(gate.stamps()).toEqual([1, 2, 3]);
  });

  it('hands out a detached stamp snapshot', () => {
    const gate = createRecapGate();
    gate.open([1]);

    const snapshot = gate.stamps() as Chapter[];
    snapshot.push(3);

    expect(gate.stamps()).toEqual([1]);
  });
});

describe('the recap pictures come from the one shared goal list', () => {
  it('renders the strip’s goal cells instead of a second picture list', () => {
    const source = stripSourceComments(
      readRepoFile('src/games/volcano-rescue/scenes/resumeRecap.ts'),
    );

    expect(source).toContain('QUEST_GOALS.map');
    expect(source).toMatch(/createGoalPicture\(/);
    expect(source).toContain("from './questPictures'");
  });
});