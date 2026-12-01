/**
 * Shared Phaser surface policy, framework-agnostic by design.
 *
 * Every play surface uses the same settings: a fixed design canvas that
 * letterboxes with `Scale.FIT` + `CENTER_BOTH`, Phaser's own audio disabled
 * because the shell `AudioManager` owns the one Web Audio lifecycle, and
 * Phaser's window mouse mirroring disabled so a page-level tap on a guide or
 * parent-gate overlay can never be replayed into the scene.
 *
 * The canvas backing store is rendered at `SURFACE_RENDER_SCALE` times the
 * design surface and the scene camera is zoomed by the same factor. Scene code
 * keeps using design pixels; only the raster resolution grows. Textures must be
 * rasterized at `displaySize * SURFACE_RENDER_SCALE`, and any absolute sprite
 * scale must go through `artScale` so authored sizes do not change. Camera
 * shake must go through `surfaceShakeIntensity` and must not run while a DOM
 * guide cue is pointing at the shaking surface.
 *
 * The hub and both games carried three copies of that policy; this module is
 * its single owner. It deliberately does not import Phaser (the contract layer
 * must stay dependency-free): callers pass the `Phaser.Scale` constants they
 * already import, and unit tests pass plain numbers.
 */

/** How much larger the canvas backing store is than the design surface. */
export const SURFACE_RENDER_SCALE = 2;

/** A width/height pair in either design or render pixels. */
export type SurfaceSize = { width: number; height: number };

/** The canvas backing-store size for one design surface. */
export const renderSurfaceSize = (baseWidth: number, baseHeight: number): SurfaceSize => ({
  width: baseWidth * SURFACE_RENDER_SCALE,
  height: baseHeight * SURFACE_RENDER_SCALE,
});

/**
 * Converts a design-space scale factor to the scale of a texture that was
 * rasterized at `displaySize * SURFACE_RENDER_SCALE`. A sprite sized by
 * `setDisplaySize` has a base scale of `artScale(1)`.
 */
export const artScale = (designScale: number): number => designScale / SURFACE_RENDER_SCALE;

/** A custom hit rectangle in Phaser's normalised frame space. */
export type FrameHitRect = { x: number; y: number; width: number; height: number };

/**
 * A custom hit rectangle matching an object's drawn frame.
 *
 * Phaser adds the object's displayOrigin to the pointer before calling a
 * custom hit-area callback, so hit space runs from the frame's top-left
 * (0, 0). A rectangle centred at (-width/2, -height/2) covers only the
 * object's top-left quadrant; touch points then miss the visual.
 */
export const frameHitRect = (width: number, height: number): FrameHitRect => ({
  x: 0,
  y: 0,
  width,
  height,
});

/**
 * Converts a design-space camera shake intensity. Phaser's shake offset grows
 * with camera width and zoom, so the 2x surface needs half the design value.
 */
export const surfaceShakeIntensity = (designIntensity: number): number =>
  designIntensity / SURFACE_RENDER_SCALE;

/** The camera members `applySurfaceCamera` needs; `Phaser.Cameras.Scene2D.Camera` satisfies it. */
export type SurfaceCamera = {
  setZoom(value: number): unknown;
  centerOn(x: number, y: number): unknown;
};

/**
 * Makes the render-sized camera show exactly the design surface.
 *
 * With a camera that is `design * SURFACE_RENDER_SCALE` wide, zoom + centerOn
 * keeps the visible world at `0..designWidth` / `0..designHeight`, so every
 * sprite, input hit area, and `getBounds()` value stays in design pixels.
 */
export const applySurfaceCamera = (
  camera: SurfaceCamera,
  baseWidth: number,
  baseHeight: number,
): void => {
  camera.setZoom(SURFACE_RENDER_SCALE);
  camera.centerOn(baseWidth / 2, baseHeight / 2);
};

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