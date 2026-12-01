/**
 * The fixed landscape design surface for the Shadow Puppet Festival (1280x720).
 *
 * Shared by the Phaser game config, the target geometry, and the pure tests so
 * the scene, the guide overlay, and the E2E bridge all describe one canvas.
 * The split view reads this same surface: the backstage cutaway occupies
 * x 0-760 and the audience screen x 780-1280. `Scale.FIT` maps this whole
 * surface into the viewport and letterboxes the remainder, which keeps the
 * same game-space coordinates valid from 16:9 to 4:3 (HR-10).
 */

/** Game-space width of the design surface. */
export const FESTIVAL_WIDTH = 1280;

/** Game-space height of the design surface. */
export const FESTIVAL_HEIGHT = 720;