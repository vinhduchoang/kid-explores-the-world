/**
 * The one assembly of the rescue's game-local story shell (ADR-1).
 *
 * The boot scene owns Phaser's lifecycle; this module owns the composition of
 * the Story Adventure shell around the story kit: the scene art, the zone
 * layers, the dialogue cards, the celebration, the kit, the companion, the
 * quest strip, and the resume recap. Keeping the assembly here lets the scene
 * read as lifecycle and bridge readers, and gives the audits one place to see
 * which layers a mount builds.
 */

import type Phaser from 'phaser';

import type { GameHost } from '../../../platform/contract';
import { createRescueArt } from './art';
import { createCelebration, type Celebration } from './celebration';
import { createCompanion, type Companion } from './companion';
import { createDialogueCards } from './dialogueCards';
import { createQuestStrip } from './questStrip';
import { createResumeRecap, type ResumeRecap } from './resumeRecap';
import { createStoryKit, type RescueStoryKit } from './storyKit';
import { logDev } from './storyPorts';
import { createZoneLayers, type ZoneLayers } from './zoneLayers';
import { currentGoal } from '../questState';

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
  kit: RescueStoryKit;
  zones: ZoneLayers;
  celebration: Celebration;
  companion: Companion;
  recap: ResumeRecap;
  /** Unsubscribes the strip's state listener (the scene calls it on shutdown). */
  offSync: () => void;
};

/** Builds every story layer once, around one kit. */
export const createStoryUi = (options: StoryUiOptions): StoryUi => {
  const { scene, host, reducedMotion } = options;
  const art = createRescueArt(scene, { reducedMotion });
  const zones = createZoneLayers({ scene, backdrops: art.backdrops, reducedMotion });
  const dialogue = createDialogueCards({ scene });
  const celebration = createCelebration({ scene, reducedMotion });

  // The kit wires the input views; the companion follows the walker, so a
  // holder ref breaks their one construction cycle.
  const companionRef: { current: Companion | null } = { current: null };
  const kit = createStoryKit({
    scene,
    host,
    art,
    zones,
    reducedMotion,
    isCancelled: options.isCancelled,
    onSay: (lineId) => dialogue.show(lineId),
    onSayEnd: () => dialogue.hide(),
    onCelebrate: () => host.guide.celebrate(),
    onMovementPose: (x, y, facing) => companionRef.current?.sync(x, y, facing),
    isInputBlocked: () => recapRef.current?.isOpen() ?? false,
  });
  const companion = createCompanion({
    scene,
    pip: art.pip,
    reducedMotion,
    onHint: () => {
      // Tap-Pip re-speaks the current goal, the same help the quest strip tap
      // offers; a lost child always finds the way without reading.
      const goal = currentGoal(kit.getState());
      void kit.sayLine(goal.lineId).catch((error: unknown) => {
        logDev('the in-world hint could not be spoken.', error);
      });
    },
  });
  companionRef.current = companion;

  const questStrip = createQuestStrip({
    scene,
    reducedMotion,
    getState: kit.getState,
    speak: kit.sayLine,
    viewportRect: kit.viewportRect,
  });
  const offSync = kit.onStateChange(() => questStrip.sync());
  questStrip.sync();

  // The recap's continue press forwards to the loop through the scene, so the
  // recap itself stays loop-free; the holder ref breaks the kit's usage.
  const recapRef: { current: ResumeRecap | null } = { current: null };
  const recap = createResumeRecap({
    scene,
    reducedMotion,
    onResume: options.onRecapContinue,
  });
  recapRef.current = recap;

  return { kit, zones, celebration, companion, recap, offSync };
};