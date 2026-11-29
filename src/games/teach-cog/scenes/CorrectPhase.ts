/**
 * The correction phase: one more drag teaches Cog, then the lesson celebrates.
 *
 * The step is non-critical on purpose. If the child waits, the guide's ghost
 * hand demonstrates the drag and then auto-finishes the step, so the phase
 * still completes and the lesson never dead-ends (BR-COG-4, CK-19). The
 * correction appends the probe's example, which flips the classifier's answer.
 */

import type Phaser from 'phaser';

import type { GuideStep } from '../../../platform/contract';
import { TEACH_LINES } from '../content/lines';
import { CORRECTION_STEP } from '../content/steps';
import { beginCorrection, correct } from '../logic';
import { playLearnTone } from './feedbackTone';
import type { PhaseContext, PhaseController } from './phaseContext';

/** Controller for the one correction drag and the celebration that follows. */
export class CorrectPhase implements PhaseController {
  private readonly context: PhaseContext;
  private readonly runId: number;
  private step: GuideStep | null = null;
  private accepted = false;
  private cancelled = false;

  constructor(context: PhaseContext, runId: number) {
    this.context = context;
    this.runId = runId;
  }

  start(): void {
    this.context.setState(beginCorrection(this.context.getState()));
    this.context.setGuessToyDraggable(true);
    this.promptCorrection();
  }

  /** Asks for the one drag that teaches the corrected rule. */
  private promptCorrection(): void {
    if (!this.isCurrent()) {
      return;
    }

    const correctBin = this.context.getState().correctBin;
    if (correctBin === null) {
      return;
    }

    const step = this.context.host.guide.prompt({
      id: CORRECTION_STEP.id,
      target: () => this.context.viewportRectOf(this.context.board.guessToy),
      action: 'drag',
      dragTo: () => this.context.viewportRectOf(this.context.board.bins[correctBin]),
      line: TEACH_LINES[CORRECTION_STEP.lineId],
      wordIds: ['learn', 'shape', 'color'],
      critical: CORRECTION_STEP.critical,
    });
    this.step = step;
    void step.outcome.then((outcome) => {
      if (outcome === 'auto') {
        this.accept();
      }
    });
  }

  handleDrop(object: Phaser.GameObjects.Image, pointer: Phaser.Input.Pointer): void {
    if (!this.isCurrent() || this.accepted || object !== this.context.board.guessToy) {
      return;
    }

    const correctBin = this.context.getState().correctBin;
    if (correctBin === null) {
      return;
    }
    if (this.context.binAt(pointer.worldX, pointer.worldY) !== correctBin) {
      this.context.returnGuessToyHome();
      return;
    }

    this.accept();
  }

  /** The single acceptance path for a real drag, auto-advance, and E2E control. */
  private accept(): void {
    if (!this.isCurrent() || this.accepted) {
      return;
    }

    const state = this.context.getState();
    const probe = state.probe;
    const correctBin = state.correctBin;
    if (probe === null || correctBin === null) {
      return;
    }

    this.accepted = true;
    this.step?.complete();
    this.step = null;
    this.context.setGuessToyDraggable(false);
    this.context.moveGuessToyIntoBin(correctBin);
    this.context.setState(correct(state, { ...probe, bin: correctBin }));
    this.context.host.guide.celebrate();
    playLearnTone();
    this.context.guardTask(this.celebrate(), this.runId);
  }

  /** Speaks the lesson's result, surfaces the robot word, then offers replay. */
  private async celebrate(): Promise<void> {
    await this.context.host.guide.say(TEACH_LINES['correct-done']);
    if (!this.isCurrent()) {
      return;
    }

    this.context.noteWordShown('robot');
    await this.context.host.guide.word('robot');
    if (!this.isCurrent()) {
      return;
    }

    await this.context.host.guide.say(TEACH_LINES.celebrate);
    if (!this.isCurrent()) {
      return;
    }

    this.context.showReplay();
    await this.context.host.guide.say(TEACH_LINES.replay);
  }

  /** E2E-only: finish the correction or replay from the completed state. */
  completeStep(id: string): void {
    if (id === 'replay') {
      this.context.restartGame();
      return;
    }
    if (id === CORRECTION_STEP.id || id === 'correct' || id === 'guess-toy') {
      this.accept();
    }
  }

  cancel(): void {
    this.cancelled = true;
    this.step?.cancel();
    this.step = null;
    this.context.setGuessToyDraggable(false);
  }

  private isCurrent(): boolean {
    return !this.cancelled && this.context.isCurrent(this.runId);
  }
}