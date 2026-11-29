/**
 * The pressure readout: gauge fill, chamber glow, rising bubbles, and the
 * full-gauge suspense.
 *
 * Everything here mutates objects created once in `art.ts`; nothing is
 * allocated during play (CK-33). The rumble is a cutaway and gauge jitter, not
 * `camera.shake`, because the guide's DOM cues are resolved from sprite bounds:
 * shaking the camera would slide the art out from under a stationary pulse.
 */

import type Phaser from 'phaser';

import { PRESSURE_FULL } from '../logic';
import { CHAMBER_BUBBLE_LANES, PRESSURE_FILL_TWEEN_MS } from './motion';
import type { VolcanoStageKit } from './stageKit';
import { VOLCANO_RECT } from './art';

/** The bubble rise path inside the chamber, in game-space pixels. */
const CHAMBER_BOTTOM_Y = 466;
const CHAMBER_TOP_Y = 388;

/** One bubble's rise duration; short enough to keep the chamber lively. */
const BUBBLE_RISE_MS = 700;

/** How often the full gauge spits a bubble while the child waits. */
const SUSPENSE_BUBBLE_MS = 200;

/** The cutaway's home position, restored when the rumble stops. */
const CUTAWAY_HOME = {
  x: VOLCANO_RECT.x + VOLCANO_RECT.width / 2,
  y: VOLCANO_RECT.y + VOLCANO_RECT.height / 2,
} as const;

/** The active full-gauge timer per art set; one at a time per mount. */
const suspenseTimers = new WeakMap<Phaser.GameObjects.GameObject, Phaser.Time.TimerEvent>();

/** Emits one bubble from the fixed pool and sends it rising through the chamber. */
export const emitBubble = (kit: VolcanoStageKit): void => {
  const { bubbles } = kit.art;
  if (bubbles.length === 0) return;

  const index = kit.art.bubbleCursor % bubbles.length;
  const bubble = bubbles[index];
  kit.art.bubbleCursor += 1;

  const lane = CHAMBER_BUBBLE_LANES[index % CHAMBER_BUBBLE_LANES.length];
  kit.scene.tweens.killTweensOf(bubble);
  bubble
    .setVisible(true)
    .setAlpha(0.9)
    .setScale(1)
    .setPosition(lane, CHAMBER_BOTTOM_Y);
  kit.scene.tweens.add({
    targets: bubble,
    y: CHAMBER_TOP_Y,
    alpha: 0,
    duration: BUBBLE_RISE_MS,
    ease: 'Sine.easeIn',
    onComplete: () => bubble.setVisible(false),
  });
};

/** Draws the current pressure: tube fill, chamber glow, and hot-gauge colour. */
export const updatePressureVisuals = (kit: VolcanoStageKit): void => {
  const ratio = Math.min(1, Math.max(0, kit.getState().pressure / PRESSURE_FULL));
  const fill = kit.art.pressureFill;

  // A short tween turns the 120 ms tick steps into one continuous rise. The
  // previous tick's tween is killed so only the newest target competes.
  kit.scene.tweens.killTweensOf(fill);
  kit.scene.tweens.add({
    targets: fill,
    scaleY: ratio,
    duration: PRESSURE_FILL_TWEEN_MS,
    ease: 'Sine.easeOut',
  });

  fill.setFillStyle(ratio >= 1 ? 0xffc145 : 0xff7a3c);
  kit.art.chamberGlow.setAlpha(0.12 + ratio * 0.5);
};

/**
 * Starts the "about to blow" suspense: a shaking cutaway, a pulsing gauge, and
 * rapid bubbles.
 *
 * It runs while the `pressureReady` line and the pressure word cards are open,
 * so the full gauge stays visibly urgent and the automatic eruption remains
 * attached to it.
 */
export const startPressureSuspense = (kit: VolcanoStageKit): void => {
  if (suspenseTimers.has(kit.art.cutaway)) return;

  // Reduced motion keeps the full gauge as the cue; no jitter, pulse, or
  // rapid bubbles are decorative motion the child has not asked for.
  if (kit.reducedMotion) return;

  emitBubble(kit);
  const timer = kit.scene.time.addEvent({
    delay: SUSPENSE_BUBBLE_MS,
    loop: true,
    callback: () => emitBubble(kit),
  });
  suspenseTimers.set(kit.art.cutaway, timer);

  kit.scene.tweens.add({
    targets: kit.art.cutaway,
    x: CUTAWAY_HOME.x + 2,
    y: CUTAWAY_HOME.y + 1,
    duration: 90,
    yoyo: true,
    repeat: -1,
  });
  kit.scene.tweens.add({
    targets: kit.art.gaugeFrame,
    scaleX: 1.05,
    scaleY: 1.03,
    duration: 420,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
};

/** Stops the suspense timer and restores the cutaway and gauge to rest. */
export const stopPressureSuspense = (kit: VolcanoStageKit): void => {
  const timer = suspenseTimers.get(kit.art.cutaway);
  if (timer !== undefined) {
    timer.remove(false);
    suspenseTimers.delete(kit.art.cutaway);
  }

  kit.scene.tweens.killTweensOf(kit.art.cutaway);
  kit.scene.tweens.killTweensOf(kit.art.gaugeFrame);
  kit.art.cutaway.setPosition(CUTAWAY_HOME.x, CUTAWAY_HOME.y);
  kit.art.gaugeFrame.setScale(1);
};

/** Empties the tube and dims the chamber as the eruption releases the gas. */
export const releasePressureVisuals = (kit: VolcanoStageKit): void => {
  stopPressureSuspense(kit);

  kit.scene.tweens.killTweensOf(kit.art.pressureFill);
  kit.scene.tweens.add({
    targets: kit.art.pressureFill,
    scaleY: 0,
    duration: 520,
    ease: 'Quad.easeIn',
  });
  kit.scene.tweens.add({
    targets: kit.art.chamberGlow,
    alpha: 0.1,
    duration: 520,
  });
};