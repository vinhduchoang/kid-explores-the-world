import Phaser from 'phaser';

import {
  createSurfacePolicy,
  renderSurfaceSize,
  type GameManifest,
} from '../platform/contract';
import { ClubhouseScene } from './ClubhouseScene';
import { HUB_HEIGHT, HUB_WIDTH } from './HubStationLayout';

/**
 * The Phaser bootstrap for the one clubhouse game (CK-24, CK-33).
 *
 * Loading this module is what pulls Phaser into a lazy chunk; the hub screen
 * imports it only when the clubhouse mounts. The game renders at the fixed
 * 1280x720 design surface through the shared `createSurfacePolicy` (FIT
 * letterboxing, no Phaser audio, no window mouse mirroring), so every aspect
 * ratio letterboxes instead of cropping and all sound comes from the shared
 * `AudioManager` (one Web Audio lifecycle).
 */

export type ClubhouseGameOptions = {
  /** The DOM element Phaser attaches its canvas to. */
  host: HTMLElement;
  /** Enabled manifests in catalogue order; one station each. */
  enabledGames: readonly GameManifest[];
  /** Forwarded from a station tap; the hub screen narrates and navigates. */
  onStationTap: (gameId: string) => void;
};

export const createClubhouseGame = ({
  host,
  enabledGames,
  onStationTap,
}: ClubhouseGameOptions): Phaser.Game => {
  const renderSize = renderSurfaceSize(HUB_WIDTH, HUB_HEIGHT);

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: host,
    width: renderSize.width,
    height: renderSize.height,
    backgroundColor: '#0d1b2a',
    // The shared policy also disables window mouse mirroring; without it, a
    // click on a parent-gate PIN key would hit-test a hub station and launch a
    // game behind the open gate (CK-17, CK-39). Object input on the canvas is
    // unaffected, and the hub listens only for POINTER_DOWN, never for the
    // window-level events this switch removes.
    ...createSurfacePolicy(Phaser.Scale),
    scene: [new ClubhouseScene({ enabledGames, onStationTap })],
  });
};