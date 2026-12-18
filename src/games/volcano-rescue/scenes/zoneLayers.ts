/**
 * The three phased zone layers of the one story scene (BR-RESCUE-03, CK-3).
 *
 * Village, repair station, and lava front are layers of a single Phaser scene;
 * travel is an authored story beat that cross-fades one layer into the next,
 * never a scene switch (ADR-3). The backdrops, palettes, and baked decorative
 * pools live in `zoneLayerData.ts`; this module only creates, fades, and tears
 * down the layers. No per-frame work exists here and nothing is allocated
 * during play.
 *
 * The reduced-motion preference is config: with it set, a travel beat becomes
 * a quick cut instead of a cross-fade while the functional zone change stays
 * (CK-17).
 */

import type Phaser from 'phaser';

import { ZONES, type ZoneId } from '../storyState';
import {
  TRAVEL_CROSSFADE_MS,
  ZONE_DECOR,
  ZONE_DEPTH,
  zoneTravelTarget,
  type ZoneDecoSpec,
} from './zoneLayerData';

/** One zone layer's objects; every member fades with the layer. */
type ZoneObject =
  | Phaser.GameObjects.Image
  | Phaser.GameObjects.Ellipse
  | Phaser.GameObjects.Rectangle;

/** Everything the zone layers need from one mounted scene. */
export type ZoneLayersOptions = {
  scene: Phaser.Scene;
  /** Full-surface backdrop images, one per zone, built by the scene art. */
  backdrops: Readonly<Record<ZoneId, Phaser.GameObjects.Image>>;
  reducedMotion: boolean;
};

/** What the scene may ask of the zone layers. */
export type ZoneLayers = {
  /** The zone currently shown. */
  current(): ZoneId;
  /** Shows a zone immediately (resume restores the checkpoint's zone). */
  setZone(zone: ZoneId): void;
  /** Plays one authored travel beat; `onDone(false)` when the beat is wrong. */
  travel(travel: 'cart-ride' | 'truck-drive', onDone: (completed: boolean) => void): boolean;
  /** Kills fades, settles a pending travel, and destroys the created decor. */
  dispose(): void;
};

/** The created layers plus the alphas and objects they own. */
type ZoneObjects = {
  groups: Record<ZoneId, ZoneObject[]>;
  restAlpha: Map<ZoneObject, number>;
  decor: ZoneObject[];
};

/** Builds one decorative share from its authored spec. */
const createDeco = (scene: Phaser.Scene, spec: ZoneDecoSpec): ZoneObject =>
  spec.shape === 'ellipse'
    ? scene.add.ellipse(spec.x, spec.y, spec.width, spec.height, spec.color, spec.alpha)
    : scene.add.rectangle(spec.x, spec.y, spec.width, spec.height, spec.color, spec.alpha);

/** Creates every zone's backdrop, decor pool, and resting alpha. */
const buildZoneObjects = (
  scene: Phaser.Scene,
  backdrops: Readonly<Record<ZoneId, Phaser.GameObjects.Image>>,
): ZoneObjects => {
  const groups = {} as Record<ZoneId, ZoneObject[]>;
  const restAlpha = new Map<ZoneObject, number>();
  const decor: ZoneObject[] = [];
  for (const zone of ZONES) {
    const backdrop = backdrops[zone].setDepth(ZONE_DEPTH.backdrop);
    const pieces = ZONE_DECOR[zone].map((spec) => createDeco(scene, spec));
    for (const piece of pieces) piece.setDepth(ZONE_DEPTH.decor);
    decor.push(...pieces);
    groups[zone] = [backdrop, ...pieces];
    for (const object of groups[zone]) {
      restAlpha.set(object, object.alpha);
      // Only the opening zone is on stage; the other two layers wait hidden.
      object.setVisible(zone === 'village');
    }
  }
  return { groups, restAlpha, decor };
};

/** Shows exactly one zone at its resting alphas. */
const showOnlyZone = (scene: Phaser.Scene, objects: ZoneObjects, zone: ZoneId): void => {
  for (const groupZone of ZONES) {
    for (const object of objects.groups[groupZone]) {
      scene.tweens.killTweensOf(object);
      object.setVisible(groupZone === zone);
      object.setAlpha(objects.restAlpha.get(object) ?? 1);
    }
  }
};

/** Cross-fades the current zone into the next, then reports completion. */
const crossFadeZone = (
  scene: Phaser.Scene,
  objects: ZoneObjects,
  from: ZoneId,
  to: ZoneId,
  onComplete: () => void,
): void => {
  for (const object of objects.groups[to]) {
    scene.tweens.killTweensOf(object);
    object.setVisible(true);
    object.setAlpha(0);
    scene.tweens.add({
      targets: object,
      alpha: objects.restAlpha.get(object) ?? 1,
      duration: TRAVEL_CROSSFADE_MS,
      ease: 'Sine.easeOut',
    });
  }
  for (const object of objects.groups[from]) {
    scene.tweens.killTweensOf(object);
    scene.tweens.add({
      targets: object,
      alpha: 0,
      duration: TRAVEL_CROSSFADE_MS,
      ease: 'Sine.easeIn',
      onComplete: () => {
        object.setVisible(false);
        object.setAlpha(objects.restAlpha.get(object) ?? 1);
      },
    });
  }
  const clock = { progress: 0 };
  scene.tweens.add({ targets: clock, progress: 1, duration: TRAVEL_CROSSFADE_MS, onComplete });
};

/** Installs the three phased zone layers for one mount. */
export const createZoneLayers = (options: ZoneLayersOptions): ZoneLayers => {
  const { scene, backdrops, reducedMotion } = options;
  const objects = buildZoneObjects(scene, backdrops);
  let currentZone: ZoneId = 'village';
  let traveling = false;
  let travelTarget: ZoneId | undefined;
  let pendingTravel: ((completed: boolean) => void) | undefined;
  let disposed = false;

  /** Settles the pending travel callback exactly once. */
  const finishTravel = (completed: boolean): void => {
    const done = pendingTravel;
    pendingTravel = undefined;
    traveling = false;
    if (completed && travelTarget !== undefined) currentZone = travelTarget;
    travelTarget = undefined;
    done?.(completed);
  };

  const setZone = (zone: ZoneId): void => {
    if (disposed || zone === currentZone) return;
    // A manual placement (resume) cancels an in-flight travel so the pending
    // callback settles false instead of overwriting the restored zone later.
    if (traveling) finishTravel(false);
    showOnlyZone(scene, objects, zone);
    currentZone = zone;
  };

  const travel = (
    beat: 'cart-ride' | 'truck-drive',
    onDone: (completed: boolean) => void,
  ): boolean => {
    const target = zoneTravelTarget(currentZone, beat);
    if (disposed || traveling || target === undefined) {
      onDone(false);
      return false;
    }
    traveling = true;
    travelTarget = target;
    pendingTravel = onDone;
    if (reducedMotion) {
      showOnlyZone(scene, objects, target);
      finishTravel(true);
      return true;
    }
    crossFadeZone(scene, objects, currentZone, target, () => finishTravel(!disposed));
    return true;
  };

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const groupZone of ZONES) {
      for (const object of objects.groups[groupZone]) {
        scene.tweens.killTweensOf(object);
      }
    }
    for (const object of objects.decor) object.destroy();
    finishTravel(false);
  };

  return { current: () => currentZone, setZone, travel, dispose };
};