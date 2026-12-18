/**
 * Volcano Rescue's named story beats: the data half of the story machine.
 *
 * One table per chapter names every beat in story order and the guide step it
 * prompts. Criticality is owned solely by `content/steps.ts`, so a beat never
 * restates a step's critical flag. The transition functions read these tables
 * for guards and the scene reads them for prompts; no beat rule is restated in
 * scene code (CK-2, CK-3).
 */

import type { RescueLineId } from './content/lines';
import type { Chapter } from './storyState';

/** Every named beat in story order, including the celebration's closing beats. */
export type StoryBeatId =
  // Chapter 1 — the mountain wakes (village).
  | 'ch1-arrival'
  | 'ch1-rumble'
  | 'ch1-lava'
  | 'ch1-crossing'
  | 'ch1-rescue'
  // Chapter 2 — the broken fire truck (repair station).
  | 'ch2-trail'
  | 'ch2-wrench'
  | 'ch2-assembly'
  | 'ch2-hose'
  | 'ch2-pump-test'
  | 'ch2-truck-drive'
  // Chapter 3 — the big spray (lava front).
  | 'ch3-arrival'
  | 'ch3-spray'
  // The celebration and the replay prompt, gated behind the third round.
  | 'celebration-bread'
  | 'celebration-animals'
  | 'celebration-apology'
  | 'celebration-badge'
  | 'complete';

/** One beat: a named story moment and the guide step it prompts. */
export type StoryBeat = {
  id: StoryBeatId;
  chapter: Chapter;
  /** The guide step prompted while this beat waits, when it has one. */
  stepId?: string;
  /** The line this beat speaks, when it has one. */
  lineId?: RescueLineId;
};

/** Chapter 1: arrive, talk, feel the rumble, cross with the animals, be ready. */
export const CH1_BEATS: readonly StoryBeat[] = [
  { id: 'ch1-arrival', chapter: 1, stepId: 'ch1-talk', lineId: 'ch1TalkPrompt' },
  { id: 'ch1-rumble', chapter: 1, stepId: 'ch1-mountain', lineId: 'ch1RumblePrompt' },
  { id: 'ch1-lava', chapter: 1, lineId: 'ch1Eruption' },
  { id: 'ch1-crossing', chapter: 1, stepId: 'ch1-crossing', lineId: 'ch1CrossingPrompt' },
  { id: 'ch1-rescue', chapter: 1, stepId: 'ch1-cart', lineId: 'ch1Rescue' },
];

/** Chapter 2: collect, find the wrench, assemble, connect, pump, roll out. */
export const CH2_BEATS: readonly StoryBeat[] = [
  { id: 'ch2-trail', chapter: 2, stepId: 'ch2-collect', lineId: 'ch2CollectPrompt' },
  { id: 'ch2-wrench', chapter: 2, stepId: 'ch2-wrench', lineId: 'ch2WrenchPrompt' },
  { id: 'ch2-assembly', chapter: 2, stepId: 'ch2-assembly', lineId: 'ch2AssemblyPrompt' },
  { id: 'ch2-hose', chapter: 2, stepId: 'ch2-hose', lineId: 'ch2HosePrompt' },
  { id: 'ch2-pump-test', chapter: 2, stepId: 'ch2-pump-test', lineId: 'ch2PumpPrompt' },
  { id: 'ch2-truck-drive', chapter: 2, stepId: 'ch2-drive', lineId: 'ch2TruckReady' },
];

/** Chapter 3: the spray rounds, then the gated celebration beats in order. */
export const CH3_BEATS: readonly StoryBeat[] = [
  { id: 'ch3-arrival', chapter: 3, stepId: 'ch3-aim', lineId: 'ch3AimPrompt' },
  { id: 'ch3-spray', chapter: 3, stepId: 'ch3-spray', lineId: 'ch3SprayPrompt' },
  { id: 'celebration-bread', chapter: 3, stepId: 'celebration-continue', lineId: 'celebrationBread' },
  { id: 'celebration-animals', chapter: 3, stepId: 'celebration-continue', lineId: 'celebrationAnimals' },
  { id: 'celebration-apology', chapter: 3, stepId: 'celebration-continue', lineId: 'celebrationApology' },
  { id: 'celebration-badge', chapter: 3, stepId: 'celebration-continue', lineId: 'celebrationBadge' },
  { id: 'complete', chapter: 3, stepId: 'replay', lineId: 'replayPrompt' },
];

/** Every beat grouped by the chapter it belongs to. */
export const CHAPTER_BEATS: Readonly<Record<Chapter, readonly StoryBeat[]>> = {
  1: CH1_BEATS,
  2: CH2_BEATS,
  3: CH3_BEATS,
};

/** Every beat in story order. */
export const STORY_BEATS: readonly StoryBeat[] = [...CH1_BEATS, ...CH2_BEATS, ...CH3_BEATS];

/** The beat a chapter starts (or resumes) on. */
const FIRST_BEATS: Readonly<Record<Chapter, StoryBeatId>> = {
  1: 'ch1-arrival',
  2: 'ch2-trail',
  3: 'ch3-arrival',
};

/** The beat a chapter starts on, used when a stored beat is unreadable. */
export const firstBeatOf = (chapter: Chapter): StoryBeatId => FIRST_BEATS[chapter];

/** True when the beat belongs to the chapter, so a saved beat round-trips. */
export const isBeatOfChapter = (id: string, chapter: Chapter): id is StoryBeatId =>
  CHAPTER_BEATS[chapter].some((beat) => beat.id === id);

/** The beat's index inside its chapter, or -1 when it belongs elsewhere. */
export const beatIndexOf = (chapter: Chapter, beatId: string): number =>
  CHAPTER_BEATS[chapter].findIndex((beat) => beat.id === beatId);

/** True when the run sits on `target` or any later beat of the chapter. */
export const isBeatAtOrAfter = (
  chapter: Chapter,
  beatId: string,
  target: StoryBeatId,
): boolean => {
  // Both ids must belong to the chapter; a target from another chapter has no
  // position here and must never compare as "before" the current beat.
  if (!isBeatOfChapter(beatId, chapter) || !isBeatOfChapter(target, chapter)) {
    return false;
  }
  return beatIndexOf(chapter, beatId) >= beatIndexOf(chapter, target);
};