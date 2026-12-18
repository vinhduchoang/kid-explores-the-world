/**
 * The kit's authored action tables: tapped targets and demonstrated steps.
 *
 * Every commit here is beat-gated by the machine, so a stray tap always
 * changes nothing. Non-critical steps reach `performStepAction` through the
 * guide's ghost-hand demonstration: the scene performs the authored action,
 * so an idle child is never stuck (BR-RESCUE-15). The travel beats start the
 * authored zone cross-fade and commit their chapter-closing event when the
 * fade lands.
 */

import type Phaser from 'phaser';

import type { RescueStepContent } from '../content/steps';
import { TARGET_RECTS, type RescueTargetId } from '../content/targets';
import type { StoryEvent } from '../storyMachine';
import { TRAIL_PARTS } from '../storyRepair';
import { createHoseDrag } from './hoseDrag';
import { applyQuietly, type KitCore, type KitLayers } from './storyKitState';
import { rectContains, type ScenePoint } from './targetGeometry';
import { playZoneMotif } from './zoneMusic';

/** True when a design-space point lies inside one authored target rect. */
const isInTarget = (point: ScenePoint, id: RescueTargetId): boolean =>
  rectContains(TARGET_RECTS[id], point);

/** Starts an authored travel beat, then commits its chapter-closing event. */
const beginTravel = (
  core: KitCore,
  layers: KitLayers,
  travel: 'cart-ride' | 'truck-drive',
  event: StoryEvent,
): void => {
  core.options.zones.travel(travel, (completed) => {
    if (!completed || core.disposed || core.options.isCancelled()) {
      return;
    }
    applyQuietly(core, layers, event);
  });
};

/**
 * Performs one non-critical step after the guide demonstrated it.
 *
 * Exported so `storyKit.ts` hands it to the prompt controller's auto-advance
 * seam; a critical step never reaches it because the guide never auto-advances
 * one.
 */
export const performStepAction = (core: KitCore, layers: KitLayers, step: RescueStepContent): void => {
  switch (step.id) {
    case 'ch1-cart':
      beginTravel(core, layers, 'cart-ride', { type: 'cartRideStarted' });
      return;
    case 'ch2-collect': {
      const collected = core.story.parts;
      for (const part of TRAIL_PARTS) {
        if (!collected.includes(part)) {
          applyQuietly(core, layers, { type: 'partCollected', part });
        }
      }
      return;
    }
    case 'ch2-pump-test':
      applyQuietly(core, layers, { type: 'pumpCycled' });
      return;
    case 'ch2-drive':
      beginTravel(core, layers, 'truck-drive', { type: 'truckDriveStarted' });
      return;
    case 'ch3-aim':
      applyQuietly(core, layers, { type: 'lavaAimTapped' });
      return;
    case 'ch3-refill':
      // Exactly the five-tap boundary: taps 1-4 count without a save, the
      // fifth refills and saves once (BR-RESCUE-06).
      for (let tap = 0; tap < 5; tap += 1) {
        if (core.story.tankFull) {
          break;
        }
        applyQuietly(core, layers, { type: 'pumpTapped' });
      }
      return;
    case 'celebration-continue':
      applyQuietly(core, layers, { type: 'celebrationBeatDone' });
      return;
    default:
      return;
  }
};

/**
 * Routes one canvas tap for the authored tap targets. The views (pads, cards,
 * spray zones) own their own input and commit their own facts.
 */
const commitTapAt = (core: KitCore, layers: KitLayers, point: ScenePoint): void => {
  if (core.options.isInputBlocked?.() === true) {
    return;
  }
  const on = (id: RescueTargetId, event: StoryEvent): void => {
    if (isInTarget(point, id)) {
      applyQuietly(core, layers, event);
    }
  };
  // A tap is a user gesture; the zone song may create or resume its context.
  playZoneMotif(core.story.zone);

  switch (core.story.beat) {
    case 'ch1-arrival':
      on('context-button', { type: 'ongTamTalked' });
      return;
    case 'ch1-rumble':
      on('mountain', { type: 'mountainTapped' });
      return;
    case 'ch1-rescue':
      if (isInTarget(point, 'cart')) {
        beginTravel(core, layers, 'cart-ride', { type: 'cartRideStarted' });
      }
      return;
    case 'ch2-wrench':
      on('wrench', { type: 'wrenchFound' });
      return;
    case 'ch2-pump-test':
      on('truck-pump', { type: 'pumpCycled' });
      return;
    case 'ch2-truck-drive':
      if (isInTarget(point, 'truck')) {
        beginTravel(core, layers, 'truck-drive', { type: 'truckDriveStarted' });
      }
      return;
    case 'celebration-bread':
    case 'celebration-animals':
    case 'celebration-apology':
    case 'celebration-badge':
      on('context-button', { type: 'celebrationBeatDone' });
      return;
    default:
      return;
  }
};

/** Installs the scene-level tap router and the hose drag; returns teardown. */
export const installStoryInput = (core: KitCore, layers: KitLayers): (() => void) => {
  const { scene } = core.options;
  const onPointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (!core.disposed && !core.options.isCancelled()) {
      commitTapAt(core, layers, { x: pointer.worldX, y: pointer.worldY });
    }
  };
  scene.input.on('pointerdown', onPointerDown);
  const disposeHoseDrag = createHoseDrag(core, layers);

  return () => {
    scene.input.off('pointerdown', onPointerDown);
    disposeHoseDrag();
  };
};