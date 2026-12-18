/**
 * The authored look of every spoken line, plus the shipped art it references.
 *
 * A line is heard through the platform guide; this module decides what the
 * child SEES with it: the speaker's portrait and one pictogram that says what
 * the line is about. The look table is exhaustive over every spoken line, so a
 * new line cannot ship without deciding its face, and no picture is a letter
 * (BR-RESCUE-19). The art table is the one owner of the story UI's texture
 * keys, files, and authored sizes: the texture loader and the views both read
 * it, so a picture cannot be fitted against a size the loader did not
 * rasterize. Reused volcano SVGs keep their `volcano` pack path instead of
 * being copied into this game's folder (BR-RESCUE-23).
 */

import type { RescueLineId } from '../content/lines';
import type { RescueWordLineId } from '../content/moments';

/** A line the dialogue card may present: a story line or a word-card line. */
export type DialogueLineId = RescueLineId | RescueWordLineId;

/** Every portrait the card can show; Bác Chũi has a sorry and a happy pose. */
export type DialoguePortraitId =
  | 'pip' | 'ongTam' | 'bacThoMay' | 'bacChui' | 'bacChuiSorry' | 'coLan';

/** Every pictogram a line can show. */
export type DialoguePictureId =
  | 'animals' | 'ongTam' | 'smoke' | 'lava' | 'cart' | 'truck' | 'wheel' | 'wrench'
  | 'hose' | 'water' | 'pump' | 'handPump' | 'rock' | 'flower' | 'badge' | 'sticker';

/** The asset pack a shipped SVG belongs to. */
export type ArtPack = 'rescue' | 'volcano';

/** One shipped SVG: its texture key, file, pack, and authored design size. */
export type StoryArt = {
  /** Phaser texture key; the scene loader keys the texture by this name. */
  texture: string;
  /** File name inside the pack folder, never a URL (BR-RESCUE-21). */
  file: string;
  /** Folder the file ships in; `volcano` files are reused by path. */
  pack: ArtPack;
  /** Authored width in design pixels. */
  width: number;
  /** Authored height in design pixels. */
  height: number;
};

/** Every SVG the story UI references, keyed by a scene-readable name. */
export const STORY_ART = {
  deer: { texture: 'deer', file: 'deer.svg', pack: 'rescue', width: 200, height: 180 },
  rabbit: { texture: 'rabbit', file: 'rabbit.svg', pack: 'rescue', width: 140, height: 140 },
  birds: { texture: 'bird-family', file: 'bird-family.svg', pack: 'rescue', width: 180, height: 140 },
  ongTam: { texture: 'ong-tam', file: 'ong-tam.svg', pack: 'rescue', width: 200, height: 240 },
  bacThoMay: { texture: 'bac-tho-may', file: 'bac-tho-may.svg', pack: 'rescue', width: 200, height: 240 },
  bacChui: { texture: 'bac-chui-happy', file: 'bac-chui-happy.svg', pack: 'rescue', width: 200, height: 240 },
  bacChuiSorry: { texture: 'bac-chui-sorry', file: 'bac-chui-sorry.svg', pack: 'rescue', width: 200, height: 240 },
  coLan: { texture: 'co-lan', file: 'co-lan.svg', pack: 'rescue', width: 200, height: 240 },
  pip: { texture: 'pip', file: 'pip.svg', pack: 'rescue', width: 140, height: 140 },
  smoke: { texture: 'smoke', file: 'smoke.svg', pack: 'volcano', width: 220, height: 220 },
  lava: { texture: 'lava-river', file: 'lava-river.svg', pack: 'volcano', width: 320, height: 360 },
  cart: { texture: 'cart', file: 'cart.svg', pack: 'rescue', width: 420, height: 240 },
  truck: { texture: 'fire-truck-body', file: 'fire-truck-body.svg', pack: 'rescue', width: 560, height: 340 },
  wheels: { texture: 'part-wheels', file: 'part-wheels.svg', pack: 'rescue', width: 200, height: 160 },
  wrench: { texture: 'wrench', file: 'wrench.svg', pack: 'rescue', width: 140, height: 140 },
  hose: { texture: 'part-hose', file: 'part-hose.svg', pack: 'rescue', width: 260, height: 140 },
  water: { texture: 'water-drop', file: 'water-drop.svg', pack: 'volcano', width: 128, height: 128 },
  truckPump: { texture: 'part-pump', file: 'part-pump.svg', pack: 'rescue', width: 200, height: 200 },
  handPump: { texture: 'hand-pump', file: 'hand-pump.svg', pack: 'rescue', width: 240, height: 240 },
  rock: { texture: 'rock', file: 'rock.svg', pack: 'volcano', width: 140, height: 140 },
  flower: { texture: 'flower', file: 'flower.svg', pack: 'volcano', width: 128, height: 164 },
  badge: { texture: 'badge-village-hero', file: 'badge-village-hero.svg', pack: 'rescue', width: 220, height: 220 },
  sticker: { texture: 'sticker-mountain-flower', file: 'sticker-mountain-flower.svg', pack: 'rescue', width: 180, height: 180 },
} as const satisfies Record<string, StoryArt>;

/** Every portrait spec keyed by the portrait ID the look table names. */
export const PORTRAIT_ART: Readonly<Record<DialoguePortraitId, StoryArt>> = {
  pip: STORY_ART.pip,
  ongTam: STORY_ART.ongTam,
  bacThoMay: STORY_ART.bacThoMay,
  bacChui: STORY_ART.bacChui,
  bacChuiSorry: STORY_ART.bacChuiSorry,
  coLan: STORY_ART.coLan,
};

/** Every portrait ID, in creation order. */
export const PORTRAIT_IDS = Object.keys(PORTRAIT_ART) as DialoguePortraitId[];

/** Every pictogram spec keyed by the picture ID the look table names. */
export const PICTURE_ART: Readonly<Record<DialoguePictureId, StoryArt>> = {
  animals: STORY_ART.deer,
  ongTam: STORY_ART.ongTam,
  smoke: STORY_ART.smoke,
  lava: STORY_ART.lava,
  cart: STORY_ART.cart,
  truck: STORY_ART.truck,
  wheel: STORY_ART.wheels,
  wrench: STORY_ART.wrench,
  hose: STORY_ART.hose,
  water: STORY_ART.water,
  pump: STORY_ART.truckPump,
  handPump: STORY_ART.handPump,
  rock: STORY_ART.rock,
  flower: STORY_ART.flower,
  badge: STORY_ART.badge,
  sticker: STORY_ART.sticker,
};

/** The portrait and pictogram one spoken line presents. */
export type DialogueLook = { portrait: DialoguePortraitId; picture: DialoguePictureId };

/**
 * Every spoken line's look, in the authored story order.
 *
 * The cast follows the design: Ông Tám asks for help in chapter 1, Bác Thợ Máy
 * walks the repair in chapter 2, Cô Lan brings the festival bread, Bác Chũi
 * apologizes, and Pip narrates the science and every prompt.
 */
const LOOK_BY_LINE: Readonly<Record<DialogueLineId, DialogueLook>> = {
  // Chapter 1 — the mountain wakes (village).
  ch1Arrival: { portrait: 'pip', picture: 'flower' },
  ch1TalkPrompt: { portrait: 'pip', picture: 'ongTam' },
  ongTamRequest: { portrait: 'ongTam', picture: 'animals' },
  ch1RumblePrompt: { portrait: 'pip', picture: 'smoke' },
  ch1Eruption: { portrait: 'pip', picture: 'lava' },
  ch1CrossingPrompt: { portrait: 'pip', picture: 'animals' },
  ch1Rescue: { portrait: 'ongTam', picture: 'animals' },
  ch1CartPrompt: { portrait: 'pip', picture: 'cart' },
  cartRide: { portrait: 'pip', picture: 'cart' },
  // Chapter 2 — the broken fire truck (repair station).
  ch2Arrival: { portrait: 'bacThoMay', picture: 'truck' },
  ch2CollectPrompt: { portrait: 'bacThoMay', picture: 'truck' },
  ch2WrenchPrompt: { portrait: 'bacThoMay', picture: 'wrench' },
  ch2AssemblyPrompt: { portrait: 'bacThoMay', picture: 'truck' },
  ch2HosePrompt: { portrait: 'bacThoMay', picture: 'hose' },
  ch2Fill: { portrait: 'bacThoMay', picture: 'water' },
  ch2PumpPrompt: { portrait: 'bacThoMay', picture: 'pump' },
  ch2TruckReady: { portrait: 'bacThoMay', picture: 'wheel' },
  truckDrive: { portrait: 'pip', picture: 'truck' },
  // Chapter 3 — the big spray (lava front).
  ch3Arrival: { portrait: 'pip', picture: 'lava' },
  ch3AimPrompt: { portrait: 'pip', picture: 'lava' },
  ch3SprayPrompt: { portrait: 'pip', picture: 'water' },
  ch3RoundOne: { portrait: 'pip', picture: 'smoke' },
  ch3RoundTwo: { portrait: 'pip', picture: 'rock' },
  ch3Stop: { portrait: 'pip', picture: 'rock' },
  ch3RefillPrompt: { portrait: 'pip', picture: 'handPump' },
  ch3RefillDone: { portrait: 'pip', picture: 'water' },
  // The celebration, the replay offer, the recap, and the no-fail re-prompts.
  celebrationBread: { portrait: 'coLan', picture: 'flower' },
  celebrationAnimals: { portrait: 'pip', picture: 'animals' },
  celebrationApology: { portrait: 'bacChuiSorry', picture: 'flower' },
  celebrationBadge: { portrait: 'pip', picture: 'badge' },
  replayPrompt: { portrait: 'pip', picture: 'badge' },
  recapIntro: { portrait: 'pip', picture: 'sticker' },
  recapContinue: { portrait: 'pip', picture: 'sticker' },
  continueStory: { portrait: 'pip', picture: 'sticker' },
  wrongPart: { portrait: 'pip', picture: 'truck' },
  sprayTooSoon: { portrait: 'pip', picture: 'handPump' },
  questAnimals: { portrait: 'pip', picture: 'animals' },
  questTruck: { portrait: 'pip', picture: 'truck' },
  questLava: { portrait: 'pip', picture: 'lava' },
  // The six word cards.
  wordLava: { portrait: 'pip', picture: 'lava' },
  wordHose: { portrait: 'pip', picture: 'hose' },
  wordPump: { portrait: 'pip', picture: 'pump' },
  wordWheel: { portrait: 'pip', picture: 'wheel' },
  wordSteam: { portrait: 'pip', picture: 'smoke' },
  wordCool: { portrait: 'pip', picture: 'rock' },
};

/** The pose and picture that present one spoken line. */
export const lookFor = (lineId: DialogueLineId): DialogueLook => LOOK_BY_LINE[lineId];