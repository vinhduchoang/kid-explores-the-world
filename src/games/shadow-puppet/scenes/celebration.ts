/**
 * The Big Fix payoff: the shadow show, the thanks, the badge, and the replay
 * offer (HR-20).
 *
 * The celebration only VISUALIZES. The machine owns every reward and every
 * line: the third star arrives through the story kit's `awardStar` effect, the
 * thanks and badge lines arrive through its `say` effects, and the replay is
 * the machine's `replay` beat prompted on the bell. Visualizing here and
 * awarding there is what keeps the star from being paid twice (risk register).
 *
 * Reduced motion keeps the functional shadow scaling exactly as projected and
 * drops only the decorative layers: the show's pulse becomes a short fade and
 * the celebration sparkles never appear (BR-SHADOW-12). The scene builds this
 * once per mount; no `update()` tick allocates.
 */

import Phaser from 'phaser';

import { PUPPET_IDS } from '../projection';
import type { FestivalArt } from './art';
import {
  createCelebrationVisuals,
  hideCelebrationVisuals,
  pulseReplayRing,
  revealBadge,
} from './celebrationVisuals';
import type { DialogueCards } from './dialogueCards';
import type { ProjectionShadows } from './projectionShadows';

/** The show's pulse, its stagger, and the reduced-motion fade's depth. */
const SHOW_PULSE = 1.14;
const SHOW_PULSE_MS = 360;
const SHOW_STAGGER_MS = 460;
const SHOW_FADE_MS = 220;
/** A reduced-motion step fades to this share of the shadow's own alpha. */
const SHOW_FADE_ALPHA = 0.65;

/**
 * Adds one show step to a shadow sprite.
 *
 * The sprite's committed scale IS the functional projection; the show only
 * multiplies it for a moment and yoyos back, so the size rule is never
 * overwritten. Under reduced motion the step is a short alpha fade instead.
 */
const addShowStep = (
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Image,
  stepIndex: number,
  reducedMotion: boolean,
  onComplete: () => void,
): void => {
  const timing = {
    delay: stepIndex * SHOW_STAGGER_MS,
    duration: SHOW_FADE_MS,
    ease: 'Sine.easeInOut',
    yoyo: true,
    onComplete,
  };

  if (reducedMotion) {
    const faded = sprite.alpha * SHOW_FADE_ALPHA;
    scene.tweens.add({ targets: sprite, alpha: faded, ...timing });
    return;
  }
  scene.tweens.add({
    targets: sprite,
    scaleX: sprite.scaleX * SHOW_PULSE,
    scaleY: sprite.scaleY * SHOW_PULSE,
    ...timing,
    duration: SHOW_PULSE_MS,
  });
};

/** The celebration's dependencies; the scene builds it once per mount. */
export type CelebrationOptions = {
  scene: Phaser.Scene;
  art: FestivalArt;
  /** The projected shadows whose matched sizes the show animates. */
  shadows: ProjectionShadows;
  /** Cô Đèn's happy thanks card; the line itself stays with the guide. */
  dialogue: DialogueCards;
  /** Decorative pulses and sparkles are off; functional sizes stay. */
  reducedMotion: boolean;
};

/** The celebration's visual steps, in the order the story plays them. */
export type Celebration = {
  /** The shadow show: each matched shadow acknowledges its size. Resolves when over. */
  playShow(): Promise<void>;
  /**
   * Cô Đèn turns happy to thank the child.
   *
   * Only the portrait and picture appear here: the thanks line is the machine's
   * `say celebrationThanks` effect, spoken by the story kit through the guide,
   * so speaking it here would double it.
   */
  showThanks(): void;
  /** Reveals the Shadow Maker badge; sparkles only when motion is allowed. */
  showBadge(): void;
  /**
   * Rings the bell so the child sees where the replay tap goes.
   *
   * The replay control is the bell itself: its authored target is 160 px, the
   * same size as the recap continue target, and the guide owns the spoken
   * replay prompt and its step completion.
   */
  offerReplay(): void;
  /** True while the show runs, for the E2E bridge's story snapshot. */
  inShow(): boolean;
  /** Hides every celebration visual and releases a running show. */
  reset(): void;
};

/** The show promise and the state the snapshot and teardown read. */
type ShowRunner = {
  playShow(): Promise<void>;
  inShow(): boolean;
  /** Settles a running show exactly once; teardown, reset, and completion call it. */
  finish(): void;
};

/** Runs the shadow show and settles it on completion, reset, or teardown. */
const createShowRunner = (options: CelebrationOptions): ShowRunner => {
  const { scene } = options;
  let showing = false;
  let resolveShow: (() => void) | null = null;

  const finish = (): void => {
    showing = false;
    const settle = resolveShow;
    resolveShow = null;
    settle?.();
  };

  // A teardown mid-show must release the awaited flow instead of stranding it.
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, finish);

  const playShow = (): Promise<void> => {
    if (showing) {
      return Promise.resolve();
    }
    const visibleShadows = PUPPET_IDS.map((puppet) => options.shadows.shadows[puppet]).filter(
      (sprite) => sprite.visible,
    );
    if (visibleShadows.length === 0) {
      return Promise.resolve();
    }

    showing = true;
    return new Promise<void>((resolve) => {
      resolveShow = resolve;
      let remaining = visibleShadows.length;
      visibleShadows.forEach((sprite, index) => {
        addShowStep(scene, sprite, index, options.reducedMotion, () => {
          remaining -= 1;
          if (remaining === 0) {
            finish();
          }
        });
      });
    });
  };

  return { playShow, inShow: () => showing, finish };
};

/** Builds the celebration and returns the story's step hooks. */
export const createCelebration = (options: CelebrationOptions): Celebration => {
  const { scene } = options;
  const visuals = createCelebrationVisuals(scene, options.art.bell);
  const show = createShowRunner(options);

  const reset = (): void => {
    show.finish();
    hideCelebrationVisuals(scene, visuals);
  };

  return {
    playShow: show.playShow,
    showThanks: () => options.dialogue.show('celebrationThanks'),
    showBadge: () => revealBadge(scene, visuals, options.reducedMotion),
    offerReplay: () => pulseReplayRing(scene, visuals, options.reducedMotion),
    inShow: show.inShow,
    reset,
  };
};