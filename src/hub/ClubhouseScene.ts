import Phaser from 'phaser';

import {
  applySurfaceCamera,
  renderSurfaceSize,
  type GameManifest,
} from '../platform/contract';
import { releaseClubhouseResources } from './clubhouseTeardown';
import {
  computeHubLayout,
  HUB_HEIGHT,
  HUB_WIDTH,
  PUP_IDS,
  type HubLayout,
  type PupId,
} from './HubStationLayout';

/**
 * The clubhouse Phaser scene (CK-24, CK-33).
 *
 * Every texture is loaded once in `preload` and every sprite is created once in
 * `create`; the glow and bounce are tweens, so the scene has no per-frame update
 * loop that could allocate objects. Only enabled games get a station, and each
 * station's 96 px+ hit area forwards its game ID to the React layer.
 * `shutdown` removes the tweens, timers, input listeners, and references so a
 * StrictMode remount starts from a clean scene.
 */

export type ClubhouseSceneOptions = {
  /** Enabled manifests in catalogue order; one station each. */
  enabledGames: readonly GameManifest[];
  /** Forwarded from a station tap; the hub screen narrates and navigates. */
  onStationTap: (gameId: string) => void;
};

const SCENE_KEY = 'clubhouse';

const HUB_ASSET_ROOT = '/assets/hub/';
const ROOM_TEXTURE = 'hub-room';
const STATION_BASE_TEXTURE = 'hub-station-base';
const PUP_TEXTURES: Record<PupId, string> = {
  pip: 'hub-pip',
  cog: 'hub-cog',
  sprout: 'hub-sprout',
};
const PUP_PATHS: Record<PupId, string> = {
  pip: `${HUB_ASSET_ROOT}pip.svg`,
  cog: `${HUB_ASSET_ROOT}cog.svg`,
  sprout: `${HUB_ASSET_ROOT}sprout.svg`,
};

/** Authored display sizes; each SVG is rasterized at `surfaceRenderSize` of these. */
const ROOM_SIZE = { width: HUB_WIDTH, height: HUB_HEIGHT };
const PUP_SIZE = { width: 150, height: 188 };
const STATION_ART_SIZE = { width: 256, height: 220 };
const STATION_ICON_SIZE = { width: 220, height: 220 };
const STATION_BASE_SIZE = { width: 256, height: 160 };
const STATION_BASE_RATIO = 160 / 256;

/** The 2x raster size for one authored display size. */
const loadSize = (size: { width: number; height: number }): { width: number; height: number } =>
  renderSurfaceSize(size.width, size.height);

/** Pixel height of the gentle station bounce. */
const BOUNCE_HEIGHT = 10;

/**
 * The manifest's optional station art, or its square icon.
 *
 * The game supplies the path, so the hub names no game and a new folder's
 * station appears with only its manifest (Key Decision #3, CK-1).
 */
const stationArtPath = (manifest: GameManifest): string => manifest.stationArt ?? manifest.icon;

/** Optional station art is authored wide; a fallback icon is drawn square. */
const stationArtSize = (manifest: GameManifest): typeof STATION_ART_SIZE =>
  manifest.stationArt === undefined ? STATION_ICON_SIZE : STATION_ART_SIZE;

/** One texture key per game so two stations never share art unexpectedly. */
const stationTextureKey = (gameId: string): string => `hub-station-${gameId}`;

export class ClubhouseScene extends Phaser.Scene {
  private readonly options: ClubhouseSceneOptions;
  private stations: Phaser.GameObjects.Container[] = [];
  private pups: Phaser.GameObjects.Image[] = [];
  private shuttingDown = false;

  constructor(options: ClubhouseSceneOptions) {
    super({ key: SCENE_KEY });
    this.options = options;
  }

  preload(): void {
    this.load.svg(ROOM_TEXTURE, `${HUB_ASSET_ROOT}clubhouse-room.svg`, loadSize(ROOM_SIZE));
    for (const pupId of PUP_IDS) {
      this.load.svg(PUP_TEXTURES[pupId], PUP_PATHS[pupId], loadSize(PUP_SIZE));
    }
    this.load.svg(
      STATION_BASE_TEXTURE,
      `${HUB_ASSET_ROOT}station-base.svg`,
      loadSize(STATION_BASE_SIZE),
    );
    for (const manifest of this.options.enabledGames) {
      this.load.svg(
        stationTextureKey(manifest.id),
        stationArtPath(manifest),
        loadSize(stationArtSize(manifest)),
      );
    }
  }

  create(): void {
    // A restarted scene instance reuses this flag; re-arm cleanup for the run.
    this.shuttingDown = false;
    applySurfaceCamera(this.cameras.main, HUB_WIDTH, HUB_HEIGHT);
    const layout = computeHubLayout(this.options.enabledGames);
    // Static scenery needs no reference: scene shutdown destroys it with the
    // display list. Only objects with tweens or input need explicit cleanup.
    this.add
      .image(HUB_WIDTH / 2, HUB_HEIGHT / 2, ROOM_TEXTURE)
      .setDisplaySize(HUB_WIDTH, HUB_HEIGHT);
    this.drawStations(layout);
    this.drawPups(layout);
    // A scene stop emits SHUTDOWN; `game.destroy` emits only DESTROY
    // (Phaser 3.90 Systems.destroy). Listen to both; the guard is idempotent.
    for (const event of [Phaser.Scenes.Events.SHUTDOWN, Phaser.Scenes.Events.DESTROY]) {
      this.events.once(event, this.handleShutdown, this);
    }
  }

  /** Created once; moving the art is a tween on the existing object. */
  private drawStations(layout: HubLayout): void {
    const manifestsById = new Map(this.options.enabledGames.map((manifest) => [manifest.id, manifest]));

    layout.stations.forEach((station, index) => {
      const container = this.add.container(station.x, station.y);
      const glow = this.add.ellipse(
        0,
        station.height * 0.3,
        station.width * 1.05,
        station.height * 0.32,
        0xffd166,
        0.45,
      );
      const base = this.add.image(0, station.height * 0.28, STATION_BASE_TEXTURE);
      base.setDisplaySize(station.width, station.width * STATION_BASE_RATIO);
      const art = this.add.image(0, -station.height * 0.08, stationTextureKey(station.gameId));
      // Authored station art is 256x220; a fallback manifest icon is drawn
      // square so the fallback never stretches it.
      const hasStationArt = manifestsById.get(station.gameId)?.stationArt !== undefined;
      art.setDisplaySize(
        station.width * (hasStationArt ? 0.94 : 0.8),
        hasStationArt ? station.height * 0.9 : station.width * 0.8,
      );

      container.add([glow, base, art]);
      container.setSize(station.width, station.height);
      container.setInteractive(
        new Phaser.Geom.Rectangle(
          -station.width / 2,
          -station.height / 2,
          station.width,
          station.height,
        ),
        Phaser.Geom.Rectangle.Contains,
      );
      container.on(Phaser.Input.Events.POINTER_DOWN, () =>
        this.options.onStationTap(station.gameId),
      );

      this.tweens.add({
        targets: art,
        y: art.y - BOUNCE_HEIGHT,
        duration: 1100 + index * 90,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
      });
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.25, to: 0.7 },
        duration: 900,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
      });

      this.stations.push(container);
    });
  }

  private drawPups(layout: HubLayout): void {
    for (const pup of layout.pups) {
      const image = this.add.image(pup.x, pup.y, PUP_TEXTURES[pup.id]);
      image.setOrigin(0.5, 1);
      image.setDisplaySize(PUP_SIZE.width, PUP_SIZE.height);
      this.pups.push(image);
    }
  }

  /**
   * Scene teardown, idempotent because SHUTDOWN and DESTROY can both fire.
   * Phaser's display list usually destroys the stations before this listener
   * runs; `releaseClubhouseResources` disables input only while it still exists.
   */
  private handleShutdown(): void {
    if (this.shuttingDown) {
      return;
    }
    this.shuttingDown = true;
    releaseClubhouseResources(this.tweens, this.time, this.stations);
    this.stations = [];
    this.pups = [];
  }
}