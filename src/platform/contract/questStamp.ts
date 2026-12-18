/**
 * The one quest-scroll seal policy every story game shares (CK-24).
 *
 * Both story games stamp each earned quest goal with the same gold seal: a
 * check mark inside a disc, popped into place — or only faded when the mount
 * prefers reduced motion. The pure half of that policy lives here: the
 * authored size, colours, and motion timings, and the idempotent
 * stamped/visible bookkeeping every goal cell runs. The Phaser-bound drawing
 * (the disc, the check path, the tween) stays in each game's `questPictures`
 * module: games may not import one another and the contract cannot host a
 * framework — the recorded ADR-1 exception in the Volcano Rescue design doc,
 * section "Game-local shell — the recorded ADR-1 exception".
 */

/**
 * The one picture-goal layout every story game shares (CK-24).
 *
 * Both quest strips and both resume recaps tile the same three 120 px goal
 * cells, fit the same picture box inside them, and lift the picture by the
 * same amount so the stamped seal covers the picture's corner rather than its
 * middle. The values live here — the game `questPictures` modules alias them —
 * because games may not import one another and the contract cannot host
 * Phaser drawing.
 */
export const GOAL_CELL = {
  /** The named 120 px picture-goal size the strip and the recap share. */
  size: 120,
  /** The largest picture that fits one goal cell, in design pixels. */
  pictureBox: { width: 76, height: 60 },
  /** The lift that keeps the seal over the picture's corner, not its middle. */
  pictureLift: 6,
} as const;

/** The seal's authored look: sizes, colours, and motion timings. */
export const GOAL_STAMP = {
  /** The seal disc radius, in design pixels. */
  radius: 20,
  /** How far the seal centre sits from the cell's bottom-right corner. */
  inset: 24,
  gold: 0xf7b32b,
  ink: 0x3b2a1f,
  stroke: 3,
  checkWidth: 5,
  /** The check mark's path points, relative to the seal centre. */
  checkPath: [
    { x: -8, y: 0 },
    { x: -2, y: 7 },
    { x: 9, y: -8 },
  ],
  /** The scale the pop starts from; reduced motion replaces it with a fade. */
  popFrom: 0.55,
  popMs: 260,
  fadeMs: 200,
} as const;

/** The drawing callbacks the game's Phaser layer supplies. */
export type QuestStampOptions = {
  /** Reduced motion keeps the seal's fade but drops its pop. */
  reducedMotion: boolean;
  /** Reveals the seal: pop when `pop` is true, fade otherwise. */
  show: (pop: boolean) => void;
  /** Hides the seal, stopping any pop or fade still running. */
  hide: () => void;
  /** Shows or hides the goal picture itself. */
  setPictureVisible: (visible: boolean) => void;
  /** True while the picture is drawn. */
  isPictureVisible: () => boolean;
};

/** The idempotent stamped/visible controls one goal cell hands out. */
export type QuestStampControls = {
  /** Shows or hides the earned seal; repeating a value is a no-op. */
  setStamped: (stamped: boolean) => void;
  /** Shows or hides the picture and its seal as one unit. */
  setVisible: (visible: boolean) => void;
  /** True while the picture is drawn. */
  isVisible: () => boolean;
};

/**
 * Creates one goal cell's pure bookkeeping around the game's seal drawing.
 *
 * The seal follows the picture: a hidden picture never shows its seal, and a
 * repeated stamped/visible value is a no-op, so the recap and the strip settle
 * to the same state without restarting a pop or double-drawing.
 */
export const createQuestStamp = (options: QuestStampOptions): QuestStampControls => {
  const { reducedMotion, show, hide, setPictureVisible, isPictureVisible } = options;
  let stamped = false;
  let visible = true;

  const apply = (): void => {
    if (visible && stamped) {
      show(!reducedMotion);
      return;
    }
    hide();
  };

  return {
    setStamped: (next) => {
      if (next === stamped) {
        return;
      }
      stamped = next;
      apply();
    },
    setVisible: (next) => {
      if (next === visible) {
        return;
      }
      visible = next;
      setPictureVisible(next);
      apply();
    },
    isVisible: isPictureVisible,
  };
};