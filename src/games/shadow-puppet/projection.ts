/**
 * Point-source shadow projection for the Shadow Puppet Festival (BR-25).
 *
 * The single source of truth for the stage's shadow geometry. One point-like
 * lamp at (200, 360) throws a puppet's silhouette onto the paper-screen plane
 * at x = 720. A puppet nearer the lamp blocks a wider part of the beam, so its
 * shadow is bigger; a puppet nearer the screen casts a smaller shadow. The
 * scene, the drag rules, and the shadow layer all read these constants and this
 * formula, so scene code must never restate the geometry.
 *
 * Pure and framework-free: no Phaser and no platform imports, which keeps the
 * formula pinned by table-driven unit tests without a canvas.
 */

/** The three depth detents on every puppet rail, nearest the lamp first. */
export type DetentId = 'near-lamp' | 'middle' | 'near-screen';

/** The three puppet rails; `top` is Mr. Moon's rail, `bottom` Bé Thỏ's. */
export type RailId = 'top' | 'middle' | 'bottom';

/** The three story puppets, in the order the story introduces them. */
export type PuppetId = 'moon' | 'bird' | 'rabbit';

/** Every detent ID in declaration order, nearest the lamp first. */
export const DETENT_IDS: readonly DetentId[] = ['near-lamp', 'middle', 'near-screen'];

/** Every rail ID in fixed top-to-bottom order. */
export const RAIL_IDS: readonly RailId[] = ['top', 'middle', 'bottom'];

/** Every puppet ID in fixed story order. */
export const PUPPET_IDS: readonly PuppetId[] = ['moon', 'bird', 'rabbit'];

/** A rectangle on the audience paper screen, in design pixels (top-left based). */
export type ShadowRect = { x: number; y: number; width: number; height: number };

/** The audience paper-screen rectangle a projected shadow is clamped inside. */
export type ScreenBounds = { left: number; top: number; right: number; bottom: number };

/** One puppet's committed rail and depth: everything the projection needs. */
export type Placement = { puppet: PuppetId; rail: RailId; detent: DetentId };

/** The pinned stage geometry every shadow calculation reads. */
export type Geometry = {
  /** The single point-like lamp: the projection origin. */
  lamp: { x: number; y: number };
  /** The paper screen: its cutaway depth plane and its audience drawable area. */
  screen: { x: number; bounds: ScreenBounds };
  /** Detent x positions along a rail, in design pixels. */
  detents: Record<DetentId, number>;
  /** Rail y positions, in design pixels. */
  rails: Record<RailId, number>;
  /** Fixed horizontal lane offsets from the paper's centre, per puppet. */
  laneOffsets: Record<PuppetId, number>;
};

/**
 * The authored puppet silhouette size, in design pixels.
 *
 * A shadow is the same silhouette scaled by the projection factor, so this base
 * size is the one geometry constant the shadow layer shares with the stage art
 * instead of restating.
 */
export const PUPPET_DESIGN_SIZE = 140;

/**
 * The pinned projection geometry.
 *
 * The paper's drawable area leaves the top strip for the quest steps and the
 * bottom for the stage floor; the widest shadow (455 px at the near-lamp
 * detent) still fits inside it.
 */
export const GEOMETRY: Geometry = {
  lamp: { x: 200, y: 360 },
  screen: { x: 720, bounds: { left: 780, top: 120, right: 1280, bottom: 640 } },
  detents: { 'near-lamp': 360, middle: 460, 'near-screen': 600 },
  rails: { top: 320, middle: 360, bottom: 400 },
  laneOffsets: { moon: -70, bird: 0, rabbit: 70 },
};

/** Restricts `value` to the closed interval from `min` to `max`. */
const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/**
 * The shadow magnification for a puppet at depth `puppetX`.
 *
 * Straight-line light from the point lamp spreads by the ratio of the
 * lamp-to-screen distance to the lamp-to-puppet distance:
 * `(screen.x - lamp.x) / (puppetX - lamp.x)`.
 *
 * A puppet at or behind the lamp plane has no defined projection onto the
 * screen (the divisor would be zero or negative). The guard falls back to the
 * strongest magnification the game's detents author, which keeps the drawn
 * shadow finite and inside the paper screen.
 */
export const projectScale = (geometry: Geometry, puppetX: number): number => {
  const lampToPuppet = puppetX - geometry.lamp.x;
  if (lampToPuppet <= 0) {
    return (
      (geometry.screen.x - geometry.lamp.x) /
      (geometry.detents['near-lamp'] - geometry.lamp.x)
    );
  }
  return (geometry.screen.x - geometry.lamp.x) / lampToPuppet;
};

/**
 * The projected shadow centre on the paper screen for a puppet at `puppetY`.
 *
 * The lamp and the puppet lie on one straight ray; extending that ray to the
 * screen plane gives `lampY + (puppetY - lampY) × scale`.
 */
export const projectShadowY = (lampY: number, puppetY: number, scale: number): number =>
  lampY + (puppetY - lampY) * scale;

/**
 * The detent whose x position is nearest to `x`.
 *
 * A tie keeps the detent nearer the lamp, which makes a dropped puppet snap
 * deterministically toward the authored maximum size.
 */
export const detentFor = (x: number): DetentId =>
  DETENT_IDS.reduce((nearest, candidate) =>
    Math.abs(x - GEOMETRY.detents[candidate]) < Math.abs(x - GEOMETRY.detents[nearest])
      ? candidate
      : nearest,
  );

/**
 * The shadow rectangle a committed placement casts on the audience screen.
 *
 * The rectangle is centred on the puppet's lane and projected height, sized by
 * the puppet's authored silhouette times the projection factor, then clamped so
 * every allowed placement lands fully inside the paper screen.
 */
export const shadowRect = (placement: Placement): ShadowRect => {
  const scale = projectScale(GEOMETRY, GEOMETRY.detents[placement.detent]);
  const size = PUPPET_DESIGN_SIZE * scale;
  const { bounds } = GEOMETRY.screen;
  const centreX = (bounds.left + bounds.right) / 2 + GEOMETRY.laneOffsets[placement.puppet];
  const centreY = projectShadowY(GEOMETRY.lamp.y, GEOMETRY.rails[placement.rail], scale);

  return {
    x: clamp(centreX - size / 2, bounds.left, bounds.right - size),
    y: clamp(centreY - size / 2, bounds.top, bounds.bottom - size),
    width: size,
    height: size,
  };
};