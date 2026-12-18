/**
 * The Pip companion: follows An, points, and demonstrates.
 *
 * Pip is the in-world hint, never a blocker: a tap on Pip always reports the
 * hint request, and a demonstration never gates the child's own input. Demos
 * run through the contract's `storyDemoGate`, so a new demo supersedes one in
 * flight and the superseded promise resolves `false` instead of hanging
 * (CK-24, CK-35). Every pose is authored: no random source, no per-frame
 * object creation (CK-28).
 */

import type Phaser from 'phaser';

import { createDemoGate, type DemoGate } from '../../../platform/contract';
import { RESCUE_WIDTH } from '../designSurface';
import type { ScenePoint } from './targetGeometry';

/** How far behind An Pip follows, in design px. */
export const PIP_FOLLOW_DISTANCE = 90;

/** Pip never leaves the surface, even when An stands at an edge. */
export const PIP_MARGIN = 40;

/** The point and demonstration motions; both are decorative hops. */
export const PIP_POINT_MS = 260;
export const PIP_DEMO_MS = 420;

/** One followed pose: where Pip stands and which way Pip faces. */
export type PipPose = { x: number; y: number; flipX: boolean };

/** Pip follows one step behind An, clamped inside the surface margins. */
export const pipFollowPose = (
  walkerX: number,
  walkerY: number,
  facing: 'left' | 'right',
  surfaceWidth = RESCUE_WIDTH,
): PipPose => {
  const behind = facing === 'right' ? walkerX - PIP_FOLLOW_DISTANCE : walkerX + PIP_FOLLOW_DISTANCE;
  return {
    x: Math.max(PIP_MARGIN, Math.min(behind, surfaceWidth - PIP_MARGIN)),
    y: walkerY,
    flipX: facing === 'left',
  };
};

/** True when Pip must flip to face a target to the left. */
export const pipFacingFor = (pipX: number, targetX: number): boolean => targetX < pipX;

/** A scheduled demonstration: the caller starts its motion and calls `onDone`. */
export type DemoMotion = (onDone: () => void) => void;

/**
 * Runs one demo through the contract gate.
 *
 * A newer demo supersedes this one: the gate settles this promise with `false`
 * so a guide step awaiting it can never hang (the seam's whole purpose).
 */
export const runCompanionDemo = (
  gate: DemoGate,
  schedule: DemoMotion,
): Promise<boolean> =>
  new Promise<boolean>((resolve) => {
    const token = gate.begin(resolve);
    schedule(() => {
      gate.complete(token, true);
    });
  });

/** The authored point/demo runner, shared by both public motions. */
type CompanionMotion = {
  /** Hop toward a target; resolves false when a newer demo supersedes it. */
  run(target: ScenePoint, strength: number, durationMs: number): Promise<boolean>;
  /** True while a demo holds Pip, so `sync` must not fight its tween. */
  busy(): boolean;
  /** Settles any pending demo with false. */
  cancel(): void;
};

/** Builds the point/demo runner for one mount. */
const createCompanionMotion = (
  scene: Phaser.Scene,
  pip: Phaser.GameObjects.Image,
  gate: DemoGate,
  reducedMotion: boolean,
): CompanionMotion => {
  let demonstrating = false;
  let activeMotion = 0;

  const run = (target: ScenePoint, strength: number, durationMs: number): Promise<boolean> => {
    activeMotion += 1;
    const motion = activeMotion;
    demonstrating = true;
    pip.setFlipX(pipFacingFor(pip.x, target.x));
    const schedule: DemoMotion = (done) => {
      if (reducedMotion) {
        done();
        return;
      }
      scene.tweens.killTweensOf(pip);
      const fromX = pip.x;
      const fromY = pip.y;
      const direction = Math.sign(target.x - pip.x) || 1;
      scene.tweens.add({
        targets: pip,
        x: fromX + direction * strength,
        y: fromY - strength / 2,
        duration: durationMs,
        yoyo: true,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          pip.setPosition(fromX, fromY);
          done();
        },
      });
    };
    // A superseded run settles first; only the newest run may release Pip.
    return runCompanionDemo(gate, schedule).finally(() => {
      if (activeMotion === motion) demonstrating = false;
    });
  };

  return { run, busy: () => demonstrating, cancel: () => gate.cancel() };
};

/** Everything the companion needs from one mounted scene. */
export type CompanionOptions = {
  scene: Phaser.Scene;
  /** The Pip sprite; its origin must be the feet anchor (0.5, 1). */
  pip: Phaser.GameObjects.Image;
  onHint: () => void;
  reducedMotion?: boolean;
  demoGate?: DemoGate;
};

/** What the integrated scene may ask of the companion. */
export type Companion = {
  /** Places Pip one step behind the walker; skipped while a demo plays. */
  sync(walkerX: number, walkerY: number, facing: 'left' | 'right'): void;
  /** Pip faces and hops toward a target; resolves false when superseded. */
  pointAt(target: ScenePoint): Promise<boolean>;
  /** A longer show-me motion for a guide cue; resolves false when superseded. */
  demonstrate(target: ScenePoint): Promise<boolean>;
  /** Cancels a pending demo and releases Pip's tap listener. */
  dispose(): void;
};

/** Installs the Pip companion for one mount. */
export const createCompanion = (options: CompanionOptions): Companion => {
  const { scene, pip } = options;
  const gate = options.demoGate ?? createDemoGate();
  const motion = createCompanionMotion(scene, pip, gate, options.reducedMotion ?? false);
  let disposed = false;

  const requestHint = (): void => {
    if (!disposed) options.onHint();
  };
  pip.setInteractive();
  pip.on('pointerdown', requestHint);

  return {
    sync: (walkerX, walkerY, facing) => {
      if (disposed || motion.busy()) return;
      const pose = pipFollowPose(walkerX, walkerY, facing);
      pip.setPosition(pose.x, pose.y);
      pip.setFlipX(pose.flipX);
    },
    pointAt: (target) => motion.run(target, 12, PIP_POINT_MS),
    demonstrate: (target) => motion.run(target, 36, PIP_DEMO_MS),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      motion.cancel();
      pip.off('pointerdown', requestHint);
      scene.tweens.killTweensOf(pip);
    },
  };
};