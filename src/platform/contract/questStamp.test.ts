import { describe, expect, it, vi } from 'vitest';

import { GOAL_CELL, GOAL_STAMP, createQuestStamp, type QuestStampOptions } from './questStamp';

/**
 * The shared quest-seal bookkeeping (CK-24).
 *
 * The games' strip and recap suites pin the scene behaviour; this suite pins
 * the pure half every game cell delegates to: the pop/fade decision under
 * reduced motion, the seal-follows-picture rule, and the no-op repetition.
 */

const createHarness = (reducedMotion: boolean = false) => {
  const show = vi.fn();
  const hide = vi.fn();
  const setPictureVisible = vi.fn();
  let pictureVisible = true;

  const options: QuestStampOptions = {
    reducedMotion,
    show,
    hide,
    setPictureVisible: (visible) => {
      pictureVisible = visible;
      setPictureVisible(visible);
    },
    isPictureVisible: () => pictureVisible,
  };

  return { options, controls: createQuestStamp(options), show, hide, setPictureVisible };
};

describe('createQuestStamp reveal policy', () => {
  it('pops a freshly earned seal under full motion', () => {
    const { controls, show, hide } = createHarness();

    controls.setStamped(true);

    expect(show).toHaveBeenCalledWith(true);
    expect(hide).not.toHaveBeenCalled();
  });

  it('fades a freshly earned seal under reduced motion', () => {
    const { controls, show } = createHarness(true);

    controls.setStamped(true);

    expect(show).toHaveBeenCalledWith(false);
  });

  it('a hidden picture never shows its seal', () => {
    const { controls, show, hide, setPictureVisible } = createHarness();

    controls.setVisible(false);
    expect(setPictureVisible).toHaveBeenCalledWith(false);
    expect(hide).toHaveBeenCalledOnce();

    controls.setStamped(true);
    expect(show).not.toHaveBeenCalled();
    expect(hide).toHaveBeenCalledTimes(2);
  });

  it('re-showing a visible stamped picture reveals the seal again', () => {
    const { controls, show } = createHarness();

    controls.setStamped(true);
    controls.setVisible(false);
    controls.setVisible(true);

    expect(show).toHaveBeenCalledTimes(2);
  });
});

describe('createQuestStamp no-op repetitions', () => {
  it('repeating a stamped or visible value is a no-op', () => {
    const { controls, show, setPictureVisible } = createHarness();

    controls.setStamped(false);
    controls.setVisible(true);

    expect(show).not.toHaveBeenCalled();
    expect(setPictureVisible).not.toHaveBeenCalled();
  });

  it('reports the live picture visibility', () => {
    const { controls } = createHarness();

    expect(controls.isVisible()).toBe(true);
    controls.setVisible(false);
    expect(controls.isVisible()).toBe(false);
  });
});

describe('GOAL_STAMP constants', () => {
  it('pins the authored seal look both games draw', () => {
    // A silent size or timing change would drift the strip and the recap at
    // once; the constants are the single owner both games import.
    expect(GOAL_STAMP.radius).toBe(20);
    expect(GOAL_STAMP.inset).toBe(24);
    expect(GOAL_STAMP.popMs).toBe(260);
    expect(GOAL_STAMP.fadeMs).toBe(200);
    expect(GOAL_STAMP.checkPath).toHaveLength(3);
  });

  it('pins the shared picture-goal layout both games tile (CK-24)', () => {
    // The three goal cells tiling the authored 360 px strip, the picture box,
    // and the seal-corner lift are the single owner both questPictures
    // modules alias; a silent change would drift the strip and the recap.
    expect(GOAL_CELL.size).toBe(120);
    expect(GOAL_CELL.pictureBox).toEqual({ width: 76, height: 60 });
    expect(GOAL_CELL.pictureLift).toBe(6);
  });
});