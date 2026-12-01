/**
 * The scene's only input wiring: one active prop, one snap decision per drop.
 *
 * `createDragControls` installs the scene-level drag events once in `create`
 * and removes them on teardown. The pointer handlers and their shared mount
 * state live in `dragMount.ts`; this module owns the public seam around them:
 * arming the props from the committed state, the guide's demonstration motion,
 * and the teardown. `dragTo` never reports a commit, so a demonstration can
 * never double-count a save or a word moment.
 */

import {
  isLampDraggable,
  isPuppetDraggable,
  type DragPoint,
  type DraggedItem,
} from '../dragRules';
import { PUPPET_IDS } from '../projection';
import {
  createDragHandlers,
  createDragMount,
  installDragHandlers,
  spriteOf,
  uninstallDragHandlers,
  type DragControlsOptions,
  type DragHandlers,
  type DragMount,
} from './dragMount';
import { tweenDemo } from './dragTweens';
import { LAMP_HIT_AREA, PUPPET_HIT_AREA, setPropDraggable } from './propHitAreas';

export type { DragControlsOptions } from './dragMount';

/** The scene-facing surface the kit and the mission controllers use. */
export type DragControls = {
  /** Re-derives which props accept a drag from the committed state. */
  sync(): void;
  /** The guide's demonstration motion; resolves false when superseded or disposed. */
  dragTo(item: DraggedItem, to: DragPoint): Promise<boolean>;
  /** Removes the scene-level listeners and settles a pending demo. */
  dispose(): void;
};

/** Re-derives which props accept a drag from the committed state. */
const syncDragTargets = (mount: DragMount): void => {
  if (mount.disposed) {
    return;
  }
  const state = mount.options.getState();
  setPropDraggable(mount.scene, mount.art.lamp, LAMP_HIT_AREA, isLampDraggable(state));
  for (const puppet of PUPPET_IDS) {
    setPropDraggable(
      mount.scene,
      mount.art.puppets[puppet],
      PUPPET_HIT_AREA,
      isPuppetDraggable(state, puppet),
    );
  }
};

/** The guide's demonstration motion; it never emits a commit. */
const runDragDemo = (mount: DragMount, item: DraggedItem, to: DragPoint): Promise<boolean> =>
  new Promise<boolean>((resolve) => {
    if (mount.disposed) {
      resolve(false);
      return;
    }
    const sprite = spriteOf(mount.art, item);
    // A newer demo supersedes one still in flight: the gate settles the
    // superseded caller with false, so its await can never hang.
    const token = mount.demoGate.begin(resolve);
    // The guide's demonstration takes the prop over from any in-flight child
    // drag, so the two motions can never fight over one sprite.
    mount.active = null;
    mount.settling = true;
    tweenDemo(mount.scene, sprite, to, () => {
      if (mount.disposed) {
        return;
      }
      if (mount.demoGate.complete(token, !mount.options.isCancelled())) {
        mount.settling = false;
      }
    });
  });

/** Removes the listeners once and settles a pending demo. */
const disposeDragControls = (mount: DragMount, handlers: DragHandlers): void => {
  if (mount.disposed) {
    return;
  }
  mount.disposed = true;
  mount.demoGate.cancel();
  mount.active = null;
  uninstallDragHandlers(mount, handlers);
};

/** Installs the scene-level drag handlers for one mount. */
export const createDragControls = (options: DragControlsOptions): DragControls => {
  const mount = createDragMount(options);
  const handlers = createDragHandlers(mount);
  installDragHandlers(mount, handlers);

  return {
    sync: () => syncDragTargets(mount),
    dragTo: (item, to) => runDragDemo(mount, item, to),
    dispose: () => disposeDragControls(mount, handlers),
  };
};