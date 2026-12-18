/**
 * The one aspect-fit rule every story game's pictures share.
 *
 * Both story games size authored art into fixed boxes — quest goal cells,
 * dialogue bubbles, recap cards, badges — and the contain-fit math is the
 * same everywhere: pick the axis that runs out first, scale both axes by it.
 * Shadow Puppet owned a copy (`fitPicture`) and Volcano Rescue another
 * (`fitArtInBox`); this module is the single owner, so the two games cannot
 * drift apart (reuse-existing-helpers).
 *
 * Like the rest of the contract it imports nothing: callers pass the art spec
 * they already hold and adapt only their own element accessor at each call
 * site. The game-specific lookups (`FESTIVAL_TEXTURES[key]`,
 * `STORY_ART[name]`) stay in the games.
 */

/** A width/height pair, in design pixels. */
export type ArtSize = { readonly width: number; readonly height: number };

/** A box a picture must fit inside, in design pixels. */
export type PictureBox = ArtSize;

/**
 * Fits a picture inside a box without distortion.
 *
 * The result keeps the art's authored aspect ratio and is as large as the box
 * allows: the axis whose ratio is smaller bounds both axes.
 */
export const fitArtInBox = (art: ArtSize, box: PictureBox): ArtSize => {
  const scale = Math.min(box.width / art.width, box.height / art.height);
  return { width: art.width * scale, height: art.height * scale };
};