/**
 * Teach Cog's only Phaser scene: display owner, lifecycle, and phase host.
 *
 * `preload` loads the original SVGs, `create` builds every object exactly
 * once, and drag handlers only move those objects. The scene has no `update`
 * loop at all, so the play surface allocates nothing per frame (CK-33). The
 * phase controllers orchestrate the lesson through the adapter in
 * `phaseContextAdapter.ts`; `dispose` settles them and releases input, tweens,
 * and guide state so a remount never inherits listeners or timers.
 */

import Phaser from 'phaser';

import { applySurfaceCamera, type GameHost } from '../../../platform/contract';
import type { TeachCogState } from '../logic';
import { createInitialState } from '../logic';
import { GAME_HEIGHT, GAME_WIDTH } from '../content/targets';
import { createTeachBoard, preloadTeachBoard, type TeachBoard } from './board';
import { resetBoard as resetBoardObjects } from './boardMotion';
import { CorrectPhase } from './CorrectPhase';
import { createDragInput, type DragInput } from './dragInput';
import { GuessPhase } from './GuessPhase';
import type { PhaseContext, PhaseController } from './phaseContext';
import { createPhaseContext } from './phaseContextAdapter';
import { TeachPhase } from './TeachPhase';

/** The one play scene; owns display, input, lifecycle, and phase swaps. */
export class TeachScene extends Phaser.Scene {
  private readonly host: GameHost;
  private boardRef: TeachBoard | null = null;
  private state: TeachCogState = createInitialState();
  private activePhase: PhaseController | null = null;
  private context: PhaseContext | null = null;
  private dragInput: DragInput | null = null;
  private runId = 0;
  private disposed = false;
  private readonly wordsShown: string[] = [];

  constructor(host: GameHost) {
    super({ key: 'teach-cog' });
    this.host = host;
  }

  /** The board exists after `create`; phases only run once it does. */
  get board(): TeachBoard {
    if (this.boardRef === null) {
      throw new Error('Teach Cog board is not ready.');
    }
    return this.boardRef;
  }

  preload(): void {
    preloadTeachBoard(this, this.host);
  }

  create(): void {
    applySurfaceCamera(this.cameras.main, GAME_WIDTH, GAME_HEIGHT);
    this.boardRef = createTeachBoard(this);
    this.dragInput = createDragInput(this, (toy, pointer) =>
      this.activePhase?.handleDrop?.(toy, pointer),
    );
    this.context = createPhaseContext(this, {
      host: this.host,
      board: () => this.board,
      getState: () => this.state,
      setState: (next) => {
        this.state = next;
      },
      isCurrent: (runId) => this.isCurrent(runId),
      setToyDraggable: (toy, draggable) => this.dragInput?.setDraggable(toy, draggable),
      noteWordShown: (wordId) => this.noteWordShown(wordId),
      startGuessPhase: (runId) => this.startGuessPhase(runId),
      startCorrectPhase: (runId) => this.startCorrectPhase(runId),
      restartGame: () => this.restartGame(),
      guardTask: (task, runId) => this.guardTask(task, runId),
    });

    this.board.replayButton.on(
      Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN,
      this.handleReplayTap,
      this,
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.dispose, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.dispose, this);
    this.startTeachPhase();
  }

  getState(): TeachCogState { return this.state; }

  /** The live board, or `null` before `create` and after teardown. */
  getBoard(): TeachBoard | null {
    return this.boardRef;
  }

  getWordsShown(): readonly string[] { return this.wordsShown; }

  isCurrent(runId: number): boolean {
    return !this.disposed && runId === this.runId;
  }

  /** E2E-only controlled completion of the active step. */
  completeStep(id: string): void {
    if (!this.disposed) this.activePhase?.completeStep?.(id);
  }

  noteWordShown(wordId: string): void {
    if (!this.wordsShown.includes(wordId)) {
      this.wordsShown.push(wordId);
    }
  }

  startGuessPhase(runId: number): void {
    if (!this.isCurrent(runId)) {
      return;
    }
    this.stopPhase();
    this.activePhase = new GuessPhase(this.requireContext(), runId);
    this.activePhase.start();
  }

  startCorrectPhase(runId: number): void {
    if (!this.isCurrent(runId)) {
      return;
    }
    this.stopPhase();
    this.activePhase = new CorrectPhase(this.requireContext(), runId);
    this.activePhase.start();
  }

  restartGame(): void {
    if (this.disposed) return;
    this.stopPhase();
    this.host.narration.cancel();
    this.host.guide.cancelAll();
    this.wordsShown.length = 0;
    this.state = createInitialState();
    if (this.boardRef !== null) {
      resetBoardObjects(this, this.boardRef);
    }
    this.startTeachPhase();
  }

  guardTask(task: Promise<void>, runId: number): void {
    void task.catch((error: unknown) => {
      if (this.isCurrent(runId)) this.host.fail(error);
    });
  }

  /** The one place a new lesson begins; every replay goes through it. */
  private startTeachPhase(): void {
    this.runId += 1;
    this.activePhase = new TeachPhase(this.requireContext(), this.runId);
    this.activePhase.start();
  }

  private stopPhase(): void {
    const phase = this.activePhase;
    this.activePhase = null;
    phase?.cancel();
  }

  private requireContext(): PhaseContext {
    if (this.context === null) {
      throw new Error('Teach Cog phase context is not ready.');
    }
    return this.context;
  }

  private handleReplayTap(): void {
    this.restartGame();
  }

  /** Scene teardown: settle phases, drop input, and release every reference. */
  private dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.runId += 1;

    try {
      // Phase cancel's input toggles can run after the scene systems are gone.
      this.stopPhase();
      this.dragInput?.dispose();
      this.tweens.killAll();
      this.time.removeAllEvents();
      this.boardRef?.replayButton.off(
        Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN,
        this.handleReplayTap,
        this,
      );
    } catch {
      // The scene systems may already be mid-destroy; cleanup must not throw.
    }

    this.dragInput = null;
    this.context = null;
    this.boardRef = null;
    this.host.guide.cancelAll();
    this.host.narration.cancel();
  }
}