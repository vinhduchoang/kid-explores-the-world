/**
 * The continuous magma motion: chamber pulse, source glow, conduit heat, and
 * the crater's high-pressure fumarole.
 *
 * Every layer was created once in `art.ts`; this module only starts loops and
 * timers. Ambient motion intentionally survives guide lines, word cards, and a
 * replay. Only scene shutdown clears it (`tweens.killAll` + `removeAllEvents`).
 *
 * The crater wisps are gated on pressure and the eruption star, not on
 * `stage === 'pressure'`: `addPressure` moves the stage to `eruption` at full
 * pressure, before the pressureReady line and the pressure word cards, so a
 * stage gate would miss the whole suspense window.
 */

import type Phaser from 'phaser';

import { artScale } from '../../../platform/contract';
import { CRATER_CENTRE } from './art';
import {
  AMBIENT_BUBBLE_MS,
  CRATER_WISP_MS,
  CRATER_WISP_OFFSETS,
  CRATER_WISP_PRESSURE,
} from './motion';
import { emitBubble } from './pressureVisuals';
import type { VolcanoStageKit } from './stageKit';

/** Mutable ambient bookkeeping, one entry per mounted art set. */
type AmbientState = {
  started: boolean;
  craterWispCursor: number;
  craterWispsSuppressed: boolean;
};

/** Ambient state per mounted scene, keyed like the pressure suspense map. */
const ambientStates = new WeakMap<Phaser.GameObjects.GameObject, AmbientState>();

/** The ambient state for one kit, created on first use. */
const stateOf = (kit: VolcanoStageKit): AmbientState => {
  const existing = ambientStates.get(kit.art.cutaway);
  if (existing !== undefined) {
    return existing;
  }
  const created: AmbientState = {
    started: false,
    craterWispCursor: 0,
    craterWispsSuppressed: false,
  };
  ambientStates.set(kit.art.cutaway, created);
  return created;
};

/** Starts one chamber glimmer, one source glow and the conduit heat loops. */
const startGlowLoops = (kit: VolcanoStageKit): void => {
  const { ambient } = kit.art.motion;

  ambient.chamberPulse.setVisible(true).setAlpha(0.07).setScale(1);
  kit.scene.tweens.add({
    targets: ambient.chamberPulse,
    alpha: 0.15,
    scaleX: 1.08,
    scaleY: 1.08,
    duration: 1600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  ambient.sourceGlow.setVisible(true).setAlpha(0.1).setScale(1);
  kit.scene.tweens.add({
    targets: ambient.sourceGlow,
    alpha: 0.2,
    scaleX: 1.05,
    scaleY: 1.05,
    duration: 2200,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  ambient.conduitWisps.forEach((wisp, index) => {
    const home = { x: wisp.x, y: wisp.y };
    wisp.setVisible(true).setAlpha(0.12).setScale(1);
    kit.scene.tweens.add({
      targets: wisp,
      alpha: 0.3,
      scaleX: 1.3,
      scaleY: 1.3,
      y: home.y - 8,
      duration: 1200 + index * 160,
      delay: index * 140,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  });
};

/** Emits one short fumarole wisp when the chamber is hot and un-erupted. */
const emitCraterWisp = (kit: VolcanoStageKit, state: AmbientState): void => {
  const volcano = kit.getState();
  if (
    state.craterWispsSuppressed ||
    kit.isCancelled() ||
    volcano.starred.eruption ||
    volcano.pressure < CRATER_WISP_PRESSURE
  ) {
    return;
  }

  const { craterWisps } = kit.art.motion.ambient;
  const index = state.craterWispCursor % craterWisps.length;
  const wisp = craterWisps[index];
  const offset = CRATER_WISP_OFFSETS[index % CRATER_WISP_OFFSETS.length];
  state.craterWispCursor += 1;

  const startX = CRATER_CENTRE.x + offset.x;
  const startY = CRATER_CENTRE.y + offset.y;
  kit.scene.tweens.killTweensOf(wisp);
  wisp.setVisible(true).setAlpha(0).setScale(artScale(0.14)).setPosition(startX, startY);

  kit.scene.tweens.add({
    targets: wisp,
    alpha: 0.45,
    duration: 300,
    hold: 300,
    yoyo: true,
    ease: 'Sine.easeOut',
    onComplete: () => wisp.setVisible(false),
  });
  kit.scene.tweens.add({
    targets: wisp,
    y: startY - 50,
    scaleX: artScale(0.22),
    scaleY: artScale(0.22),
    duration: 900,
    ease: 'Sine.easeOut',
  });
};

/** Starts the ambient layers for one mount; safe to call once per scene. */
export const startAmbientVisuals = (kit: VolcanoStageKit): void => {
  const state = stateOf(kit);
  if (state.started) {
    return;
  }
  state.started = true;

  if (kit.reducedMotion) {
    // Keep the chamber visibly alive with two static glows; no loops or timers.
    kit.art.motion.ambient.chamberPulse.setVisible(true).setAlpha(0.1).setScale(1);
    kit.art.motion.ambient.sourceGlow.setVisible(true).setAlpha(0.08).setScale(1);
    return;
  }

  startGlowLoops(kit);

  kit.scene.time.addEvent({
    delay: AMBIENT_BUBBLE_MS,
    loop: true,
    callback: () => emitBubble(kit),
  });
  kit.scene.time.addEvent({
    delay: CRATER_WISP_MS,
    loop: true,
    callback: () => emitCraterWisp(kit, state),
  });
};

/** Stops the small crater wisps once the eruption's own smoke takes over. */
export const suppressCraterWisps = (kit: VolcanoStageKit): void => {
  const state = stateOf(kit);
  state.craterWispsSuppressed = true;
  for (const wisp of kit.art.motion.ambient.craterWisps) {
    kit.scene.tweens.killTweensOf(wisp);
    wisp.setVisible(false);
  }
};

/** Re-arms the crater wisps for a replay; ambient loops are left running. */
export const resetAmbientVisuals = (kit: VolcanoStageKit): void => {
  const state = stateOf(kit);
  state.craterWispCursor = 0;
  state.craterWispsSuppressed = false;
  for (const wisp of kit.art.motion.ambient.craterWisps) {
    kit.scene.tweens.killTweensOf(wisp);
    wisp.setVisible(false).setAlpha(1);
  }
};