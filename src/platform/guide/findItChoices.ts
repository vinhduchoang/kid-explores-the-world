import type { WordEntry } from '../contract';

/**
 * Deterministic picture choices for a find-it check (BR-13, CK-15).
 *
 * The target picture is offered next to its neighbours in the shared lexicon.
 * There is no randomness: one word always shows the same choices in the same
 * places, which keeps the check repeatable and lets tests pin the result.
 */

/** How many pictures a find-it check offers: the target plus two distractors. */
export const FIND_IT_CHOICE_COUNT = 3;

/** A stable number derived from the word ID, used to vary the correct slot. */
const stableSlot = (wordId: string): number => {
  let total = 0;
  for (const character of wordId) {
    total += character.codePointAt(0) ?? 0;
  }
  return total;
};

/** Whether two entries would look identical as pictures to the child. */
const samePicture = (first: WordEntry, second: WordEntry): boolean =>
  first.id === second.id || first.image === second.image;

/**
 * Builds the choice set for one word.
 *
 * Distractors are drawn from the lexicon entries that follow the target and
 * never repeat the target's ID or image. A lexicon too small to offer a second
 * picture degrades to the target alone rather than throwing or repeating a
 * picture. The target's own slot varies deterministically, so the correct
 * picture is not always in the same place.
 */
export const selectFindItChoices = (
  wordId: string,
  lexicon: readonly WordEntry[],
  choiceCount = FIND_IT_CHOICE_COUNT,
): WordEntry[] => {
  const correctIndex = lexicon.findIndex((entry) => entry.id === wordId);
  if (correctIndex < 0) {
    return [];
  }

  const correct = lexicon[correctIndex];
  const distractors: WordEntry[] = [];

  for (let step = 1; step < lexicon.length; step += 1) {
    if (distractors.length >= Math.max(1, choiceCount) - 1) {
      break;
    }
    const candidate = lexicon[(correctIndex + step) % lexicon.length];
    const conflicts = samePicture(candidate, correct) || distractors.some((chosen) => samePicture(chosen, candidate));
    if (!conflicts) {
      distractors.push(candidate);
    }
  }

  if (distractors.length === 0) {
    return [correct];
  }

  const choices = [...distractors];
  const slot = stableSlot(wordId) % (choices.length + 1);
  choices.splice(slot, 0, correct);
  return choices;
};