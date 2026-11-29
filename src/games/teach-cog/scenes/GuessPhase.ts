/**
 * The guess phase: a new toy appears and Cog says its answer out loud.
 *
 * The answer comes from the pure classifier, so it is identical on every run
 * with the same taught examples. The scene only presents it: the probe fades
 * in, the guide bubble shows and speaks both lines, and the correction phase
 * starts afterwards. Nothing here can fail or time out (BR-COG-3).
 */

import { TEACH_LINES } from '../content/lines';
import { GUESS_PROBE, GUESS_PROBE_CORRECT_BIN } from '../content/steps';
import { guess } from '../logic';
import type { PhaseContext, PhaseController } from './phaseContext';

/** The guess phase controller: shows the probe and speaks Cog's answer. */
export class GuessPhase implements PhaseController {
  private readonly context: PhaseContext;
  private readonly runId: number;
  private cancelled = false;
  private finished = false;

  constructor(context: PhaseContext, runId: number) {
    this.context = context;
    this.runId = runId;
  }

  start(): void {
    this.context.guardTask(this.announce(), this.runId);
  }

  /** Enters the guess state, says both lines, then hands over to the correction. */
  private async announce(): Promise<void> {
    const state = guess(this.context.getState(), GUESS_PROBE, GUESS_PROBE_CORRECT_BIN);
    if (state.phase !== 'guess') {
      return;
    }

    this.context.setState(state);
    this.context.showGuessToy();

    await this.context.host.guide.say(TEACH_LINES['guess-intro']);
    if (!this.isCurrent()) {
      return;
    }

    const predictedBin = state.prediction?.bin;
    const predictionLine =
      predictedBin === 'A' ? TEACH_LINES['guess-red-bin'] : TEACH_LINES['guess-blue-bin'];
    await this.context.host.guide.say(predictionLine);
    if (!this.isCurrent()) {
      return;
    }

    this.context.noteWordShown('learn');
    await this.context.host.guide.word('learn');
    if (!this.isCurrent()) {
      return;
    }

    this.finish();
  }

  /** E2E-only: skip the remaining announcement and open the correction. */
  completeStep(id: string): void {
    if (id === 'guess' || id === 'guess-intro') {
      this.finish();
    }
  }

  cancel(): void {
    this.cancelled = true;
  }

  /** Starts the correction exactly once, whether by speech ending or a test. */
  private finish(): void {
    if (this.finished || !this.isCurrent()) {
      return;
    }
    this.finished = true;
    this.context.startCorrectPhase(this.runId);
  }

  private isCurrent(): boolean {
    return !this.cancelled && this.context.isCurrent(this.runId);
  }
}