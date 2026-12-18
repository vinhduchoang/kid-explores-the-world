/**
 * The one assembly of the festival's game-local story shell (HR-20).
 *
 * The boot scene owns Phaser's lifecycle; this module owns the composition of
 * the Story Adventure shell around the story kit: the stage art, Cô Đèn's
 * dialogue cards, the quest strip, the celebration, and the resume recap.
 * Keeping the assembly here lets the scene read as lifecycle and bridge
 * readers, and gives the audits one place to see which layers a mount builds.
 *
 * The construction order matters exactly once: the celebration is created
 * after the kit that calls back into it, so the machine's `celebrate` effect
 * reaches the badge.
 */

import type Phaser from 'phaser';

import type { GameHost } from '../../../platform/contract';
import { createFestivalArt } from './art';
import { createCelebration, type Celebration } from './celebration';
import { createDialogueCards } from './dialogueCards';
import { createQuestStrip, type QuestStrip } from './questStrip';
import { createResumeRecap, type ResumeRecap } from './resumeRecap';
import { createStoryKit, type ShadowStoryKit } from './storyKit';

/** Everything one mount's story shell needs from the scene. */
export type StoryUiOptions = {
  scene: Phaser.Scene;
  host: GameHost;
  /** Read once per mount by the scene, before the layers are built. */
  reducedMotion: boolean;
  isCancelled: () => boolean;
  /** The recap's continue press; the scene forwards it to the story loop. */
  onRecapContinue: () => void;
};

/** The layers one mounted story owns, in construction order. */
export type StoryUi = {
  kit: ShadowStoryKit;
  celebration: Celebration;
  questStrip: QuestStrip;
  recap: ResumeRecap;
};

/** Builds every story layer once, around one kit. */
export const createStoryUi = (options: StoryUiOptions): StoryUi => {
  const { scene, host, reducedMotion } = options;
  // The art owns the lantern flicker; passing the mount's preference lets it
  // start the decorative motion only when motion is welcome (BR-SHADOW-12).
  const art = createFestivalArt(scene, { reducedMotion });
  const dialogue = createDialogueCards({ scene, art });
  // The kit's badge callback needs the celebration that needs the kit's
  // shadows, so the holder breaks the one construction cycle.
  const celebrationRef: { current: Celebration | null } = { current: null };

  const kit = createStoryKit({
    scene,
    host,
    art,
    isCancelled: options.isCancelled,
    reducedMotion,
    onSay: (lineId) => dialogue.show(lineId),
    onSayEnd: () => dialogue.hide(),
    onCelebrate: () => celebrationRef.current?.showBadge(),
  });
  const celebration = createCelebration({
    scene,
    art,
    shadows: kit.shadows,
    dialogue,
    reducedMotion,
  });
  celebrationRef.current = celebration;

  const questStrip = createQuestStrip({
    scene,
    reducedMotion,
    getState: kit.getState,
    speak: kit.sayLine,
    viewportRect: kit.viewportRect,
  });
  const recap = createResumeRecap({ scene, reducedMotion, onResume: options.onRecapContinue });

  return { kit, celebration, questStrip, recap };
};