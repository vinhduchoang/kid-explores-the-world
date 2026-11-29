/**
 * The teach phase: one guided drag per toy, four examples in total.
 *
 * Only the current toy is interactive; the others wait, dimmed but visible.
 * A correct drop records one example and plays a soft tone; a missed drop
 * slides the toy home with no penalty. Every step is non-critical, so the
 * guide's 12-second ghost-hand demonstration auto-finishes it if the child
 * waits, keeping the lesson free of dead ends (BR-COG-2, CK-19).
 */

import type Phaser from 'phaser';

import type { GuideStep } from '../../../platform/contract';
import { TEACH_LINES } from '../content/lines';
import { TEACH_STEPS, TEACH_TOYS, WORD_AFTER_TOY, type TeachToy } from '../content/steps';
import { addExample } from '../logic';
import { playDropTone } from './feedbackTone';
import type { PhaseContext, PhaseController } from './phaseContext';

/** The teach phase controller: one guided drag per scripted toy. */
export class TeachPhase implements PhaseController {
  private readonly context: PhaseContext;
  private readonly runId: number;
  private index = 0;
  private step: GuideStep | null = null;
  private accepted = false;
  private cancelled = false;

  constructor(context: PhaseContext, runId: number) {
    this.context = context;
    this.runId = runId;
  }

  start(): void {
    this.context.guardTask(this.begin(), this.runId);
  }

  /** Says the welcome line before the first prompt, so the bubble is calm. */
  private async begin(): Promise<void> {
    await this.context.host.guide.say(TEACH_LINES['teach-intro']);
    if (!this.isCurrent()) {
      return;
    }
    this.promptToy(0);
  }

  /** Focuses one toy and asks the guide to demonstrate and watch that drag. */
  private promptToy(index: number): void {
    if (!this.isCurrent()) {
      return;
    }

    this.index = index;
    this.accepted = false;
    this.focusToy(index);

    const toy = TEACH_TOYS[index];
    const stepContent = TEACH_STEPS[index];
    const step = this.context.host.guide.prompt({
      id: stepContent.id,
      target: () => this.context.viewportRectOf(this.context.board.toys[index]),
      action: 'drag',
      dragTo: () => this.context.viewportRectOf(this.context.board.bins[toy.bin]),
      line: TEACH_LINES[stepContent.lineId],
      wordIds: ['toy', 'color'],
      critical: stepContent.critical,
    });
    this.step = step;
    void step.outcome.then((outcome) => {
      if (outcome === 'auto') {
        this.acceptToy(toy);
      }
    });
  }

  /** Keeps exactly one toy draggable and visually in focus. */
  private focusToy(index: number): void {
    this.context.board.toys.forEach((image, toyIndex) => {
      const active = toyIndex === index;
      this.context.setToyDraggable(image, active);
      image.setAlpha(active ? 1 : 0.55);
    });
  }

  handleDrop(object: Phaser.GameObjects.Image, pointer: Phaser.Input.Pointer): void {
    if (!this.isCurrent() || this.index >= TEACH_TOYS.length) {
      return;
    }

    const toy = TEACH_TOYS[this.index];
    if (object !== this.context.board.toys[this.index]) {
      return;
    }
    if (this.context.binAt(pointer.worldX, pointer.worldY) !== toy.bin) {
      this.context.returnToyHome(object);
      return;
    }

    this.acceptToy(toy);
  }

  /** The single acceptance path for a real drop and for the guide's auto-advance. */
  private acceptToy(toy: TeachToy): void {
    if (!this.isCurrent() || this.accepted) {
      return;
    }
    this.accepted = true;

    const image = this.context.board.toys[this.index];
    this.step?.complete();
    this.step = null;
    this.context.setToyDraggable(image, false);
    this.context.setState(
      addExample(this.context.getState(), {
        shape: toy.shape,
        color: toy.color,
        bin: toy.bin,
      }),
    );
    this.context.moveToyIntoBin(toy, image);
    playDropTone();
    this.context.guardTask(this.afterDrop(), this.runId);
  }

  /** Shows the toy's word moment, then starts the next toy or the guess. */
  private async afterDrop(): Promise<void> {
    // Indexed through the scripted tuple so the toy ID stays a literal union.
    const wordId = WORD_AFTER_TOY[TEACH_TOYS[this.index].id];
    if (wordId !== null) {
      this.context.noteWordShown(wordId);
      await this.context.host.guide.word(wordId);
    }
    if (!this.isCurrent()) {
      return;
    }

    const nextIndex = this.index + 1;
    if (nextIndex >= TEACH_TOYS.length) {
      this.context.startGuessPhase(this.runId);
      return;
    }
    this.promptToy(nextIndex);
  }

  /** E2E-only controlled completion of the active teach step. */
  completeStep(id: string): void {
    const toy = TEACH_TOYS[this.index];
    if (toy === undefined) {
      return;
    }
    if (id === TEACH_STEPS[this.index]?.id || id === toy.id) {
      this.acceptToy(toy);
    }
  }

  cancel(): void {
    this.cancelled = true;
    this.step?.cancel();
    this.step = null;
    const image = this.context.board.toys[this.index];
    if (image !== undefined) {
      this.context.setToyDraggable(image, false);
    }
  }

  private isCurrent(): boolean {
    return !this.cancelled && this.context.isCurrent(this.runId);
  }
}