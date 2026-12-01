/**
 * The festival's named story beats: the data half of the story machine.
 *
 * One table per mission names every beat, flags the four critical goals the
 * brief pins (lamp, first shadow, first size match, bell — HR-9), and marks the
 * checkpoints where a mission turns. The transition functions read these tables
 * for prompt references and the scene reads them for escalation; no beat rule
 * is restated in scene code (CK-15).
 */

import type { ShadowLineId } from './content/lines';
import type { StoryMission } from './storySave';

/** Every named beat in story order. */
export type StoryBeatId =
  | 'ready'
  | 'm1-lamp'
  | 'm1-shadow'
  | 'm2-rack'
  | 'm2-three-shadows'
  | 'm3-detents'
  | 'm3-ready'
  | 'show'
  | 'complete';

/** One beat: a named goal, checkpoint, or story moment. */
export type StoryBeat = {
  id: StoryBeatId;
  mission: StoryMission;
  /** A checkpoint is the decisive moment of its mission. */
  checkpoint: boolean;
  /** A critical beat waits for the child indefinitely (BR-SHADOW-10). */
  critical: boolean;
  /** The guide step prompted while this beat waits, when it has one. */
  stepId?: string;
  /** The line that prompt or checkpoint speaks, when it has one. */
  lineId?: ShadowLineId;
};

/** Mission 1: the lamp and Mr. Moon, in either order. */
export const M1_BEATS: readonly StoryBeat[] = [
  {
    id: 'ready',
    mission: 1,
    checkpoint: false,
    critical: true,
    stepId: 'm1-lamp',
    lineId: 'm1LampPrompt',
  },
  {
    id: 'm1-lamp',
    mission: 1,
    checkpoint: false,
    critical: true,
    stepId: 'm1-moon',
    lineId: 'm1MoonPrompt',
  },
  { id: 'm1-shadow', mission: 1, checkpoint: true, critical: false, lineId: 'm1FirstShadow' },
];

/** Mission 2: the two rack puppets; both steps auto-advance after the demo. */
export const M2_BEATS: readonly StoryBeat[] = [
  { id: 'm2-rack', mission: 2, checkpoint: false, critical: false },
  {
    id: 'm2-three-shadows',
    mission: 2,
    checkpoint: true,
    critical: false,
    lineId: 'm2ThreeShadows',
  },
];

/** Mission 3: the size match, the bell, the show, and the replay prompt. */
export const M3_BEATS: readonly StoryBeat[] = [
  {
    id: 'm3-detents',
    mission: 3,
    checkpoint: false,
    critical: true,
    stepId: 'm3-moon-size',
    lineId: 'm3DetentGoal',
  },
  {
    id: 'm3-ready',
    mission: 3,
    checkpoint: true,
    critical: true,
    stepId: 'm3-bell',
    lineId: 'm3BellPrompt',
  },
  { id: 'show', mission: 3, checkpoint: false, critical: false, lineId: 'm3Show' },
  {
    id: 'complete',
    mission: 3,
    checkpoint: true,
    critical: false,
    stepId: 'replay',
    lineId: 'replayPrompt',
  },
];

/** Every beat grouped by the mission it belongs to. */
export const MISSION_BEATS: Readonly<Record<StoryMission, readonly StoryBeat[]>> = {
  1: M1_BEATS,
  2: M2_BEATS,
  3: M3_BEATS,
};

/** Every beat in story order. */
export const STORY_BEATS: readonly StoryBeat[] = [...M1_BEATS, ...M2_BEATS, ...M3_BEATS];

/** The beat a mission starts (or resumes) on. */
const FIRST_BEATS: Readonly<Record<StoryMission, StoryBeatId>> = {
  1: 'ready',
  2: 'm2-rack',
  3: 'm3-detents',
};

/** The beat a mission starts on, used when a stored beat is unreadable. */
export const firstBeatOf = (mission: StoryMission): StoryBeatId => FIRST_BEATS[mission];

/** True when the beat belongs to the mission, so a saved beat round-trips. */
export const isBeatOfMission = (id: string, mission: StoryMission): id is StoryBeatId =>
  MISSION_BEATS[mission].some((beat) => beat.id === id);