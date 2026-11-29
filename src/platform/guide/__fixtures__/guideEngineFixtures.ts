import { vi, type Mock } from 'vitest';

import type { BilingualText, GuideLine, GuidePrompt, GuideStep, TargetRect } from '../../contract';
import {
  createGuideEngine,
  type GuideEngine,
  type GuideNarration,
  type GuideScheduler,
  type GuideTimer,
} from '../GuideEngine';

/**
 * Shared fixtures for the guide-engine and guide-line suites.
 *
 * Both engine test files drive the same injected scheduler and spy callbacks;
 * keeping the harness here stops the two files from drifting apart. The line
 * fixture is also shared with the helper/short-line suites so every suite
 * exercises the same bilingual line shape.
 */

/** The tap target every prompt points at. */
export const TARGET: TargetRect = { x: 10, y: 20, width: 120, height: 96 };

/** The drag destination used by drag prompts. */
export const DRAG_DESTINATION: TargetRect = { x: 300, y: 20, width: 120, height: 96 };

/** The bilingual line the guide fixtures prompt with. */
export const guideLine = (overrides: Partial<GuideLine> = {}): GuideLine => ({
  display: 'Drag the hot rock into the volcano.',
  mother: 'Kéo hòn đá nóng vào núi lửa.',
  keyWords: ['hot', 'rock'],
  ...overrides,
});

/** The first clause of the fixture line, which the guide repeats at 6 s. */
export const expectedShortLine = (): BilingualText => ({
  display: 'Drag the hot rock into the volcano',
  mother: 'Kéo hòn đá nóng vào núi lửa',
});

export type Harness = {
  engine: GuideEngine;
  sayLine: Mock<(line: GuideLine) => Promise<void>>;
  onPulse: Mock<(target: TargetRect) => void>;
  onGhostHand: Mock<
    (target: TargetRect, dragTo?: TargetRect, action?: GuidePrompt['action']) => void
  >;
  onCheer: Mock<() => void>;
  onLine: Mock<(line: BilingualText) => void>;
  clearTimeoutSpy: Mock<(timer: GuideTimer) => void>;
  prompt(overrides?: Partial<GuidePrompt>): GuideStep;
};

/** Builds the engine with synchronous fakes and a scheduler the fake clock controls. */
export const createHarness = (options: { sayLine?: GuideNarration['sayLine'] } = {}): Harness => {
  const sayLine = vi.fn<(line: GuideLine) => Promise<void>>(options.sayLine ?? (async () => {}));
  const onPulse = vi.fn<(target: TargetRect) => void>();
  const onGhostHand = vi.fn<
    (target: TargetRect, dragTo?: TargetRect, action?: GuidePrompt['action']) => void
  >();
  const onCheer = vi.fn<() => void>();
  const onLine = vi.fn<(line: BilingualText) => void>();
  const clearTimeoutSpy = vi.fn<(timer: GuideTimer) => void>();
  const scheduler: GuideScheduler = {
    setTimeout: (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
    clearTimeout: (timer) => {
      clearTimeoutSpy(timer);
      globalThis.clearTimeout(timer);
    },
  };

  const engine = createGuideEngine({
    narration: { sayLine },
    scheduler,
    onPulse,
    onGhostHand,
    onCheer,
    onLine,
  });

  const prompt = (overrides: Partial<GuidePrompt> = {}): GuideStep =>
    engine.prompt({
      id: 'step-1',
      target: TARGET,
      action: 'tap',
      line: guideLine(),
      ...overrides,
    });

  return { engine, sayLine, onPulse, onGhostHand, onCheer, onLine, clearTimeoutSpy, prompt };
};