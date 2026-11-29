/**
 * Shared Phaser surface policy, framework-agnostic by design.
 *
 * Every play surface uses the same three settings: a fixed design canvas that
 * letterboxes with `Scale.FIT` + `CENTER_BOTH`, Phaser's own audio disabled
 * because the shell `AudioManager` owns the one Web Audio lifecycle, and
 * Phaser's window mouse mirroring disabled so a page-level tap on a guide or
 * parent-gate overlay can never be replayed into the scene.
 *
 * The hub and both games carried three copies of that policy; this module is
 * its single owner. It deliberately does not import Phaser (the contract layer
 * must stay dependency-free): callers pass the `Phaser.Scale` constants they
 * already import, and unit tests pass plain numbers.
 */

/** The `Phaser.Scale` members the surface policy needs. */
export interface SurfaceScaleConstants {
  /** `Phaser.Scale.FIT`: scale to fit while preserving the aspect ratio. */
  FIT: number;
  /** `Phaser.Scale.CENTER_BOTH`: centre the canvas on both axes. */
  CENTER_BOTH: number;
}

/** The Phaser config fields every play surface shares. */
export interface SurfacePolicy {
  /** Fit-to-viewport letterboxing centred on both axes. */
  scale: { mode: number; autoCenter: number };
  /** Phaser's sound system stays off; the shell owns audio. */
  audio: { noAudio: true };
  /** No window-level mouse mirroring; canvas and object input stay enabled. */
  input: { windowEvents: false };
}

/**
 * Builds the shared surface fields for one Phaser game config.
 *
 * Callers spread the result next to their surface-specific `parent`, `scene`,
 * `width`/`height`, and `backgroundColor`. The scale values flow through from
 * the caller so this module holds no numeric Phaser enums.
 */
export const createSurfacePolicy = (scale: SurfaceScaleConstants): SurfacePolicy => ({
  scale: { mode: scale.FIT, autoCenter: scale.CENTER_BOTH },
  audio: { noAudio: true },
  input: { windowEvents: false },
});