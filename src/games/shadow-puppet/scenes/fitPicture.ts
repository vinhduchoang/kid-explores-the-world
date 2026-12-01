/**
 * The one aspect-fit rule shared by every picture in the story UI.
 *
 * The quest cells and the dialogue bubble both size an SVG texture to sit
 * inside a fixed box without distortion, so the rule lives here once instead of
 * drifting between the two scene modules (CK-6).
 */

import { FESTIVAL_TEXTURES, type FestivalTextureKey } from './textures';

/** A box a picture must fit inside, in design pixels. */
export type PictureBox = { readonly width: number; readonly height: number };

/**
 * Scales a texture to the largest size that fits the box while keeping its
 * authored aspect ratio, so the whole picture stays visible.
 */
export const fitPicture = (
  texture: FestivalTextureKey,
  box: PictureBox,
): { width: number; height: number } => {
  const spec = FESTIVAL_TEXTURES[texture];
  const fit = Math.min(box.width / spec.width, box.height / spec.height);

  return { width: spec.width * fit, height: spec.height * fit };
};