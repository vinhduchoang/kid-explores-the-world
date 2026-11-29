import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';

import { useAudio } from '../platform/audio/AudioProvider';
import type { GameManifest, NarrationApi } from '../platform/contract';
import { hubWelcome } from '../platform/content/ui-strings';
import { useNarration } from '../platform/guide/NarrationProvider';
import { useProfileStore } from '../platform/storage/profileStore';
import type { ScreenSlotProps } from '../shell/Shell';
import { useNavigation, type Navigation } from '../shell/navigation';
import { HubOverlay } from './HubOverlay';
import { PUP_IDS } from './HubStationLayout';
import { StickerWall } from './StickerWall';
import { useClubhouseGame } from './useClubhouseGame';
import { WordGarden } from './WordGarden';

import './hub.css';

/**
 * The clubhouse hub (BR-4, BR-5, CK-24, CK-33).
 *
 * It owns the room scene through `useClubhouseGame` (exactly one Phaser game,
 * destroyed on unmount), the welcome narration, and the DOM overlay for the
 * Word Garden and sticker wall. Station taps are announced with the game's
 * bilingual title and then handed to the guarded navigation command; the hub
 * owns no game logic.
 */

export type HubScreenProps = ScreenSlotProps;

type NarrationSpeaking = Pick<NarrationApi, 'sayLine'>;
type WordSpeaking = Pick<NarrationApi, 'sayWord'>;
type OverlayName = 'garden' | 'stickers' | null;

/**
 * Speaks the welcome once per mount. The ref absorbs StrictMode's double effect
 * run, which must not say everything twice.
 */
const useHubWelcome = (narration: NarrationSpeaking): void => {
  const hasWelcomedRef = useRef(false);

  useEffect(() => {
    if (hasWelcomedRef.current) {
      return;
    }
    hasWelcomedRef.current = true;
    void narration.sayLine(hubWelcome).catch((error: unknown) => {
      // The welcome is optional: a missing voice must not block the child.
      if (import.meta.env.DEV) {
        console.warn('[hub] the welcome line could not be spoken.', error);
      }
    });
  }, [narration]);
};

/**
 * Announces the tapped game's bilingual title, then opens it.
 *
 * Both promise outcomes navigate, so a missing voice can never strand the child
 * on the hub; the navigation guard still refuses a disabled ID.
 */
const useStationTapHandler = (
  gamesById: ReadonlyMap<string, GameManifest>,
  narration: NarrationSpeaking,
  navigation: Navigation,
): ((gameId: string) => void) =>
  useCallback(
    (gameId: string) => {
      const title = gamesById.get(gameId)?.title;
      const announcement = title === undefined ? Promise.resolve() : narration.sayLine(title);
      void announcement.then(
        () => navigation.navigateToGame(gameId),
        () => navigation.navigateToGame(gameId),
      );
    },
    [gamesById, narration, navigation],
  );

type HubOverlaysProps = {
  open: OverlayName;
  games: readonly GameManifest[];
  stars: Readonly<Record<string, number>>;
  narration: WordSpeaking;
  playCheer: () => void;
  onClose: () => void;
};

/** The optional reward overlays, mounted only while open. */
const HubOverlays = ({
  open,
  games,
  stars,
  narration,
  playCheer,
  onClose,
}: HubOverlaysProps): JSX.Element => (
  <>
    {open === 'garden' ? <WordGarden narration={narration} onClose={onClose} /> : null}
    {open === 'stickers' ? (
      <StickerWall games={games} stars={stars} playCheer={playCheer} onClose={onClose} />
    ) : null}
  </>
);

export const HubScreen = ({ catalogue, enabledGameIds }: HubScreenProps): JSX.Element => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [openOverlay, setOpenOverlay] = useState<OverlayName>(null);

  const narration = useNarration();
  const navigation = useNavigation();
  const audio = useAudio();
  const stars = useProfileStore((state) => state.profile.stars);

  const enabledGames = useMemo(
    () => catalogue.filter((manifest) => enabledGameIds.includes(manifest.id)),
    [catalogue, enabledGameIds],
  );

  const enabledGamesById = useMemo(
    () => new Map(enabledGames.map((manifest) => [manifest.id, manifest])),
    [enabledGames],
  );

  useHubWelcome(narration);
  const handleStationTap = useStationTapHandler(enabledGamesById, narration, navigation);
  useClubhouseGame(hostRef, enabledGames, handleStationTap);

  const closeOverlay = useCallback(() => setOpenOverlay(null), []);
  const playCheer = useCallback(() => audio.manager.playSfx('cheer'), [audio.manager]);

  return (
    <div
      className="hub-root"
      data-testid="hub-screen"
      data-hub-pups={PUP_IDS.join(' ')}
      data-hub-stations={enabledGames.map((manifest) => manifest.id).join(' ')}
      data-hub-station-hosts={enabledGames
        .map((manifest) => manifest.hostPup ?? '-')
        .join(' ')}
    >
      <div className="hub-canvas" ref={hostRef} data-testid="hub-canvas" aria-hidden="true" />

      <HubOverlay
        onOpenGarden={() => setOpenOverlay('garden')}
        onOpenStickers={() => setOpenOverlay('stickers')}
      />

      <HubOverlays
        open={openOverlay}
        games={enabledGames}
        stars={stars}
        narration={narration}
        playCheer={playCheer}
        onClose={closeOverlay}
      />
    </div>
  );
};

export default HubScreen;