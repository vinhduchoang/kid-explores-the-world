import type { BilingualText, GuideApi, GuideLine, GuidePrompt, GuideStep, NarrationApi, TargetRect } from '../contract';
import { resolveRect } from '../contract';
import { deriveShortLine } from './shortLine';

/**
 * Pure guide escalation (BR-8, CK-14): introduce → repeat at 6 s → ghost hand
 * at 12 s; non-critical steps then auto-advance with a cheer, critical steps
 * wait. Both timers run from prompt start, and every settle clears them, so
 * complete/cancel are idempotent and silent after navigation.
 *
 * The injected scheduler is the only clock: tests pin the 5 999/6 000/6 001 and
 * 11 999/12 000/12 001 boundaries; no React, DOM, Phaser, audio, storage, network.
 */

/** The timer handle the injected scheduler hands back; opaque to the engine. */
export type GuideTimer = ReturnType<typeof setTimeout>;

/** Timer port injected so tests control escalation without real waiting. */
export type GuideScheduler = {
  setTimeout(callback: () => void, delayMs: number): GuideTimer;
  clearTimeout(timer: GuideTimer): void;
};

/** The narration capability the engine needs; the queue owns voices. */
export type GuideNarration = Pick<NarrationApi, 'sayLine'>;

/** Overlay side effects; all optional so a headless host can omit them. */
export type GuideCallbacks = {
  /** Pulses the target once, at the 6 s repeat. */
  onPulse?(target: TargetRect): void;
  /** Shows the ghost hand once, at the 12 s demo; `dragTo` only for drag prompts. */
  onGhostHand?(target: TargetRect, dragTo?: TargetRect, action?: GuidePrompt['action']): void;
  /** Plays the cheer that accompanies an auto-advance or an explicit celebration. */
  onCheer?(): void;
  /** Reports the line currently being presented so the bubble renders it. */
  onLine?(line: BilingualText): void;
};

/** Everything `createGuideEngine` needs; the scheduler is the engine's clock. */
export type GuideEngineOptions = GuideCallbacks & {
  narration: GuideNarration;
  scheduler: GuideScheduler;
};

/** Engine surface; `word()` is composed by the guide provider (needs UI + storage). */
export type GuideEngine = Omit<GuideApi, 'word'>;

/** The three ways a prompt can settle, derived from the contract. */
type GuideOutcome = Awaited<GuideStep['outcome']>;

/** A suspended callback plus the state needed to settle it exactly once. */
type PendingPrompt = {
  timers: GuideTimer[];
  settled: boolean;
  resolve(outcome: GuideOutcome): void;
};

/** Delay from prompt start to the short repeat and target pulse. */
export const GUIDE_REPEAT_DELAY_MS = 6_000;

/** Delay from prompt start to the ghost-hand demonstration. */
export const GUIDE_DEMO_DELAY_MS = 12_000;

/** The process-wide state shared by every prompt this engine owns. */
type EngineScope = {
  narration: GuideNarration;
  scheduler: GuideScheduler;
  callbacks: GuideCallbacks;
  pending: Set<PendingPrompt>;
};

/** Creates a promise together with its external resolver. */
const createOutcome = (): { outcome: Promise<GuideOutcome>; resolve: (outcome: GuideOutcome) => void } => {
  let resolve!: (outcome: GuideOutcome) => void;
  const outcome = new Promise<GuideOutcome>((settle) => {
    resolve = settle;
  });
  return { outcome, resolve };
};

/** Speaks without letting a speech failure stop escalation or auto-advance. */
const speakQuietly = (scope: EngineScope, line: GuideLine): void => {
  void scope.narration.sayLine(line).catch((error: unknown) => {
    if (import.meta.env.DEV) {
      console.warn('[guide] Narration failed; guidance continues.', error);
    }
  });
};

/** Clears every timer, removes the prompt from the registry, and resolves once. */
const settlePrompt = (scope: EngineScope, prompt: PendingPrompt, outcome: GuideOutcome): void => {
  if (prompt.settled) {
    return;
  }

  prompt.settled = true;
  for (const timer of prompt.timers) {
    scope.scheduler.clearTimeout(timer);
  }
  prompt.timers.length = 0;
  scope.pending.delete(prompt);
  prompt.resolve(outcome);
};

/** Announces a line to the bubble and speaks it. */
const announce = (scope: EngineScope, line: GuideLine): void => {
  scope.callbacks.onLine?.(line);
  speakQuietly(scope, line);
};

/** Starts the two escalation timers and returns the contract step handle. */
const createPromptStep = (scope: EngineScope, guidePrompt: GuidePrompt): GuideStep => {
  const { outcome, resolve } = createOutcome();
  const prompt: PendingPrompt = { timers: [], settled: false, resolve };
  scope.pending.add(prompt);

  const targetNow = (): TargetRect => resolveRect(guidePrompt.target);

  const repeat = (): void => {
    if (prompt.settled) {
      return;
    }

    const shortLine = deriveShortLine(guidePrompt.line);
    announce(scope, { display: shortLine.display, mother: shortLine.mother });
    scope.callbacks.onPulse?.(targetNow());
  };

  const demonstrate = (): void => {
    if (prompt.settled) {
      return;
    }

    const dragTo = guidePrompt.dragTo === undefined ? undefined : resolveRect(guidePrompt.dragTo);
    scope.callbacks.onGhostHand?.(targetNow(), dragTo, guidePrompt.action);

    if (guidePrompt.critical === true) {
      return;
    }

    scope.callbacks.onCheer?.();
    settlePrompt(scope, prompt, 'auto');
  };

  prompt.timers.push(
    scope.scheduler.setTimeout(repeat, GUIDE_REPEAT_DELAY_MS),
    scope.scheduler.setTimeout(demonstrate, GUIDE_DEMO_DELAY_MS),
  );

  announce(scope, guidePrompt.line);

  return {
    id: guidePrompt.id,
    outcome,
    complete: () => settlePrompt(scope, prompt, 'acted'),
    cancel: () => settlePrompt(scope, prompt, 'cancelled'),
  };
};

/** Cancels every pending prompt; used when navigation or a game exits. */
const cancelAllPrompts = (scope: EngineScope): void => {
  // Settling deletes only the prompt being visited, which Set iteration allows.
  for (const prompt of scope.pending) {
    settlePrompt(scope, prompt, 'cancelled');
  }
};

/**
 * Creates the guide engine for one provider lifetime.
 *
 * Callers inject a scheduler (fake timers in tests, `globalThis` timers in the
 * browser) and the narration port, so the engine itself never reads a clock.
 */
export const createGuideEngine = (options: GuideEngineOptions): GuideEngine => {
  const scope: EngineScope = {
    narration: options.narration,
    scheduler: options.scheduler,
    callbacks: {
      onPulse: options.onPulse,
      onGhostHand: options.onGhostHand,
      onCheer: options.onCheer,
      onLine: options.onLine,
    },
    pending: new Set<PendingPrompt>(),
  };

  return {
    prompt: (guidePrompt) => createPromptStep(scope, guidePrompt),
    say: (line) => {
      scope.callbacks.onLine?.(line);
      return scope.narration.sayLine(line);
    },
    celebrate: () => {
      scope.callbacks.onCheer?.();
    },
    cancelAll: () => {
      cancelAllPrompts(scope);
    },
  };
};