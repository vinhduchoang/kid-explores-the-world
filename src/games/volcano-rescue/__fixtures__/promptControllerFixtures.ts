/**
 * Shared scene and guide fakes for the prompt-controller suite.
 *
 * The prompt layer reads only the canvas box and the guide port, so these
 * stand-ins let the escalation decision table run without Phaser or the shell.
 * Nothing here is imported by runtime code.
 */

import { vi } from 'vitest';
import type Phaser from 'phaser';

import type { GameHost, GuidePrompt, GuideStep } from '../../../platform/contract';

/** The 1280x720 canvas sits at the page origin with a 1:1 fit in these tests. */
export const CANVAS = { x: 0, y: 0, width: 1280, height: 720 } as const;

/** A scene stand-in exposing only what the prompt layer reads. */
export const fakeScene = (): Phaser.Scene =>
  ({
    game: { canvas: { getBoundingClientRect: () => CANVAS } },
    children: { bringToTop: vi.fn() },
  }) as unknown as Phaser.Scene;

/** A guide step whose outcome the test settles itself. */
export type FakeGuideStep = GuideStep & { settle(outcome: 'acted' | 'auto' | 'cancelled'): void };

/** Creates a step handle plus the resolver that settles it. */
export const createFakeStep = (prompt: GuidePrompt): FakeGuideStep => {
  let settle!: (outcome: 'acted' | 'auto' | 'cancelled') => void;
  const outcome = new Promise<'acted' | 'auto' | 'cancelled'>((resolve) => {
    settle = resolve;
  });

  return {
    id: prompt.id,
    outcome,
    complete: () => settle('acted'),
    cancel: () => settle('cancelled'),
    settle,
  };
};

/** One host that records every prompt and keeps the step handles. */
export type PromptRecorder = {
  host: GameHost;
  prompts: GuidePrompt[];
  steps: FakeGuideStep[];
};

/** Builds a host whose guide records prompts and hands back settleable steps. */
export const createPromptHost = (): PromptRecorder => {
  const prompts: GuidePrompt[] = [];
  const steps: FakeGuideStep[] = [];
  const host = {
    guide: {
      prompt: (prompt: GuidePrompt): GuideStep => {
        const step = createFakeStep(prompt);
        prompts.push(prompt);
        steps.push(step);
        return step;
      },
    },
  } as unknown as GameHost;

  return { host, prompts, steps };
};

/** Lets the prompt layer's `outcome.then` handlers run. */
export const flush = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
};