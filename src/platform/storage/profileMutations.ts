import type { Profile, Settings, StorageApi, WordExposure } from '../contract';
import {
  deriveGarden,
  getExposureCounts as countExposures,
  recordExposure as appendExposure,
  type ExposureCounts,
} from '../guide/WordBank';
import type { RestorePlan } from './backup';

/**
 * Profile mutations against the scoped `profile:*` and `settings:*` APIs.
 *
 * The store owns Zustand state; this module owns what a mutation means —
 * seeding once, toggling without touching game data, capping stars, and
 * restoring a validated backup — and takes a `publish` callback so the rules
 * are testable without Zustand while every write stays scoped.
 */

/** The contract caps stars at three per game. */
export const MAX_STARS_PER_GAME = 3;

export type ProfileGameActions = {
  seedEnabledGames: (discoveredIds: readonly string[]) => Promise<void>;
  toggleGame: (gameId: string) => Promise<void>;
  isEnabled: (gameId: string) => boolean;
};

export type ProfileStarActions = {
  awardStar: (gameId: string, max: number) => Promise<void>;
  getStars: (gameId: string) => number;
  resetStars: (gameId?: string) => Promise<void>;
};

export type ProfileWordActions = {
  recordExposure: (wordId: string, type: WordExposure['type'], at?: number) => Promise<void>;
  getGarden: () => string[];
  getExposureCounts: (wordId: string) => ExposureCounts;
};

export type ProfileRestoreActions = {
  applyRestore: (plan: RestorePlan) => Promise<boolean>;
  setLastExportAt: (iso: string) => Promise<void>;
};

export type ProfileMutationContext = {
  profileStorage: StorageApi;
  /** The shared `settings:*` scope used by restore and last-export metadata. */
  settingsStorage: StorageApi;
  /** Lets the settings store follow a restored settings record. */
  onSettingsRestored?: (settings: Settings) => void;
  getProfile: () => Profile;
  publish: (patch: { profile?: Profile; lastExportAt?: string | null }) => void;
};

/** Discovers IDs once each, ignoring blanks that would poison a backup. */
const uniqueGameIds = (ids: readonly string[]): string[] => [
  ...new Set(ids.filter((id) => id.length > 0)),
];

/** A finite whole number of stars, never above the platform cap. */
const starLimit = (max: number): number =>
  Number.isFinite(max)
    ? Math.min(MAX_STARS_PER_GAME, Math.max(0, Math.floor(max)))
    : MAX_STARS_PER_GAME;

/** A new star map without one game's entry; the input is never mutated. */
const withoutStar = (stars: Record<string, number>, gameId: string): Record<string, number> => {
  const { [gameId]: _removedStars, ...remainingStars } = stars;
  return remainingStars;
};

const writeRestoredSettings = async (storage: StorageApi, settings: Settings): Promise<void> => {
  // Clear the credential first: an import never carries a PIN, so a failure
  // part-way through must not leave the old parent PIN accepted.
  await storage.remove('pin');
  await Promise.all([
    storage.set('schemaVersion', settings.schemaVersion),
    storage.set('displayLanguage', settings.displayLanguage),
    storage.set('motherLanguage', settings.motherLanguage),
    storage.set('musicVolume', settings.musicVolume),
    storage.set('effectsVolume', settings.effectsVolume),
  ]);
};

const writeRestoredProfile = async (storage: StorageApi, profile: Profile): Promise<void> => {
  // Data first, marker last: a failed restore must not claim a seeded profile
  // whose enabled list or word history never arrived.
  await Promise.all([
    storage.set('schemaVersion', profile.schemaVersion),
    storage.set('enabledGameIds', [...profile.enabledGameIds]),
    storage.set('stars', { ...profile.stars }),
    storage.set('wordExposures', profile.wordExposures.map((exposure) => ({ ...exposure }))),
  ]);
  await storage.set('seeded', true);
};

/** First-boot seeding; a seeded profile makes every call a no-op. */
export const createSeedEnabledGames =
  (context: ProfileMutationContext) =>
  async (discoveredIds: readonly string[]): Promise<void> => {
    if (context.getProfile().seeded) {
      return;
    }

    const enabledGameIds = uniqueGameIds(discoveredIds);
    const profile: Profile = { ...context.getProfile(), seeded: true, enabledGameIds };
    context.publish({ profile });

    // Persist the schema version too, so the next boot migrates this profile
    // instead of seeing a versionless record. The `seeded` marker lands last:
    // an interrupted first boot must reseed rather than hide every game.
    await context.profileStorage.set('schemaVersion', profile.schemaVersion);
    await context.profileStorage.set('enabledGameIds', enabledGameIds);
    await context.profileStorage.set('seeded', true);
  };

export const createGameActions = (
  context: ProfileMutationContext,
): ProfileGameActions => ({
  seedEnabledGames: createSeedEnabledGames(context),

  toggleGame: async (gameId) => {
    const { enabledGameIds } = context.getProfile();
    const next = enabledGameIds.includes(gameId)
      ? enabledGameIds.filter((id) => id !== gameId)
      : [...enabledGameIds, gameId];
    context.publish({ profile: { ...context.getProfile(), enabledGameIds: next } });
    await context.profileStorage.set('enabledGameIds', next);
  },

  isEnabled: (gameId) => context.getProfile().enabledGameIds.includes(gameId),
});

export const createStarActions = (
  context: ProfileMutationContext,
): ProfileStarActions => ({
  awardStar: async (gameId, max) => {
    const profile = context.getProfile();
    const current = profile.stars[gameId] ?? 0;
    if (current >= starLimit(max)) {
      // Replay at the cap changes nothing, so a repeated stage transition can
      // never award a fourth star.
      return;
    }

    const stars = { ...profile.stars, [gameId]: current + 1 };
    context.publish({ profile: { ...profile, stars } });
    await context.profileStorage.set('stars', stars);
  },

  getStars: (gameId) => context.getProfile().stars[gameId] ?? 0,

  resetStars: async (gameId) => {
    const profile = context.getProfile();
    const stars = gameId === undefined ? {} : withoutStar(profile.stars, gameId);
    context.publish({ profile: { ...profile, stars } });
    await context.profileStorage.set('stars', stars);
  },
});

export const createWordActions = (
  context: ProfileMutationContext,
): ProfileWordActions => ({
  recordExposure: async (wordId, type, at = Date.now()) => {
    const profile = context.getProfile();
    const wordExposures = appendExposure(profile.wordExposures, { wordId, type, at });
    context.publish({ profile: { ...profile, wordExposures } });
    await context.profileStorage.set('wordExposures', wordExposures);
  },

  getGarden: () => deriveGarden(context.getProfile().wordExposures),

  getExposureCounts: (wordId) =>
    countExposures(context.getProfile().wordExposures, wordId),
});

/** Applies a validated restore plan; a newer-schema plan is never applied. */
export const createRestoreActions = (
  context: ProfileMutationContext,
): ProfileRestoreActions => ({
  applyRestore: async (plan) => {
    if (plan.kind === 'reject-newer') {
      return false;
    }

    const restored: Profile = { ...plan.migrated.profile, seeded: true };
    await writeRestoredSettings(context.settingsStorage, plan.migrated.settings);
    await writeRestoredProfile(context.profileStorage, restored);

    context.publish({ profile: restored });
    context.onSettingsRestored?.(plan.migrated.settings);
    return true;
  },

  setLastExportAt: async (iso) => {
    context.publish({ lastExportAt: iso });
    await context.settingsStorage.set('lastExportAt', iso);
  },
});
