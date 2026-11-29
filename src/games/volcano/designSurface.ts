/**
 * The fixed landscape design surface for Volcano Lab (1280x720).
 *
 * Shared by the Phaser game config, the target geometry, and the pure tests so
 * the scene, the guide overlay, and the E2E bridge all describe one canvas.
 * `Scale.FIT` maps this whole surface into the viewport and letterboxes the
 * remainder, which keeps the same game-space coordinates valid from 16:9 to
 * 4:3 (CK-20).
 */

/** Game-space width of the design surface. */
export const VOLCANO_WIDTH = 1280;

/** Game-space height of the design surface. */
export const VOLCANO_HEIGHT = 720;