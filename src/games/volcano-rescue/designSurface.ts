/**
 * The fixed landscape design surface for Volcano Rescue (1280x720).
 *
 * One scene layers the three zones (village, repair station, lava front) on
 * this surface, and every target rect, movement path, and E2E bridge reads the
 * same two constants so art, guide hints, and tests describe one canvas.
 * `Scale.FIT` maps the surface into any viewport and letterboxes the
 * remainder, keeping the same game-space coordinates valid from 16:9 to 4:3.
 */

/** Game-space width of the design surface. */
export const RESCUE_WIDTH = 1280;

/** Game-space height of the design surface. */
export const RESCUE_HEIGHT = 720;