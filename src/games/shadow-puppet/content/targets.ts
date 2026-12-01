/**
 * Shadow Puppet Festival guide targets on the 1280x720 design surface.
 *
 * One table feeds the scene art, the guide hints, and the E2E rect checks, so
 * what the child touches and what the guide points at cannot drift. Every rect
 * is at least 120 game pixels on both axes; at the 1024x768 4:3 reference
 * (fit scale 0.8) that is the platform's 96 CSS px minimum (HR-10).
 *
 * The split view puts the backstage cutaway at x 0-760 and the audience screen
 * at x 780-1280. The stand is centred on the projection lamp point from
 * `GEOMETRY`, where the light source sits once the lamp is placed; its centre
 * and the lamp snap point therefore cannot drift apart. The lamp itself waits
 * on the floor directly below, so Mission 1 is one straight lift. The nine
 * detent hints are centred on the projection detents and rails in `GEOMETRY`
 * too, so editing the projection moves the guide with it. They are guide hints
 * only: the functional drop snap reads `projection.detentFor`, never these
 * rects. A 120 px hint is wider than the detent spacing, so neighbouring hints
 * overlap slightly; the drop rule is nearest-centre, so the overlap cannot
 * misfire.
 *
 * The rack row sits just below the rails instead of on the stage floor: the
 * shell's guide bubble is a fixed interactive DOM panel at the bottom centre
 * (about x 320-960, y 540-696 at the 16:9 reference), so a floor-level rack
 * would be untouchable while a prompt line is showing. At y 420-580 every
 * puppet's centre stays above the bubble at 16:9 and the whole row stays above
 * it at the 4:3 reference.
 */

import type { TargetRect } from '../../../platform/contract';
import { GEOMETRY, type DetentId, type RailId } from '../projection';

/** Every guide, scene, and E2E target the game may reference. */
export type ShadowTargetId =
  | 'lamp'
  | 'stand'
  | 'puppet-moon'
  | 'puppet-bird'
  | 'puppet-rabbit'
  | 'rack-moon'
  | 'rack-bird'
  | 'rack-rabbit'
  | 'moon-near-lamp'
  | 'moon-middle'
  | 'moon-near-screen'
  | 'bird-near-lamp'
  | 'bird-middle'
  | 'bird-near-screen'
  | 'rabbit-near-lamp'
  | 'rabbit-middle'
  | 'rabbit-near-screen'
  | 'bell'
  | 'quest-strip'
  | 'recap-continue';

/** Builds a rect from its top-left corner and size; every target uses this shape. */
const rect = (x: number, y: number, width: number, height: number): TargetRect => ({
  x,
  y,
  width,
  height,
});

/** The brief's named stand size in design pixels (HR-10). */
const STAND_SIZE = 180;

/** The brief's named depth-detent hint size in design pixels (HR-10). */
const DETENT_HINT_SIZE = 120;

/** Builds a square rect centred on a point; the stand and hint rects use this. */
const centredRect = (centreX: number, centreY: number, size: number): TargetRect =>
  rect(centreX - size / 2, centreY - size / 2, size, size);

/**
 * Builds one depth-detent hint centred on its projection rail and detent.
 *
 * The hint shows where a released puppet will snap, so its centre comes from
 * `GEOMETRY` instead of a second coordinate copy: a projection edit moves the
 * guide with the snap.
 */
const detentHint = (rail: RailId, detent: DetentId): TargetRect =>
  centredRect(GEOMETRY.detents[detent], GEOMETRY.rails[rail], DETENT_HINT_SIZE);

/**
 * Every target, in declaration order.
 *
 * The moon rides the top rail, the bird the middle rail, and the rabbit the
 * bottom rail. Puppets start centred in their rack slots along the bottom of
 * the cutaway; the bell hangs at the top of the cutaway; the recap continue
 * sits on the audience side so it never overlaps a stage control.
 */
export const TARGET_RECTS: Readonly<Record<ShadowTargetId, TargetRect>> = {
  // The floor lamp waits directly below the stand; the stand is centred on the
  // projection lamp point, where the light source sits.
  lamp: rect(120, 480, 160, 160),
  stand: centredRect(GEOMETRY.lamp.x, GEOMETRY.lamp.y, STAND_SIZE),
  // The puppets start on the rack shelf below the rails, in rack order:
  // moon, bird, rabbit. The shelf clears the guide bubble's bottom band.
  'puppet-moon': rect(290, 430, 140, 140),
  'puppet-bird': rect(450, 430, 140, 140),
  'puppet-rabbit': rect(610, 430, 140, 140),
  'rack-moon': rect(280, 420, 160, 160),
  'rack-bird': rect(440, 420, 160, 160),
  'rack-rabbit': rect(600, 420, 160, 160),
  // Depth detents, top to bottom: moon on the top rail, bird on the middle,
  // rabbit on the bottom; each hint sits on the detent the puppet snaps to.
  'moon-near-lamp': detentHint('top', 'near-lamp'),
  'moon-middle': detentHint('top', 'middle'),
  'moon-near-screen': detentHint('top', 'near-screen'),
  'bird-near-lamp': detentHint('middle', 'near-lamp'),
  'bird-middle': detentHint('middle', 'middle'),
  'bird-near-screen': detentHint('middle', 'near-screen'),
  'rabbit-near-lamp': detentHint('bottom', 'near-lamp'),
  'rabbit-middle': detentHint('bottom', 'middle'),
  'rabbit-near-screen': detentHint('bottom', 'near-screen'),
  bell: rect(580, 40, 160, 160),
  // Three 120 px picture goals side by side: the named 120 is each goal's size.
  'quest-strip': rect(20, 20, 360, 120),
  'recap-continue': rect(960, 520, 160, 160),
};

/** Declared target IDs in declaration order. */
export const TARGET_IDS: readonly ShadowTargetId[] = Object.keys(
  TARGET_RECTS,
) as ShadowTargetId[];

/** True when an untrusted ID names a declared target. */
export const isShadowTargetId = (id: string): id is ShadowTargetId =>
  Object.hasOwn(TARGET_RECTS, id);