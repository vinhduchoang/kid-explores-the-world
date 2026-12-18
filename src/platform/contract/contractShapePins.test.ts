import { describe, expect, it } from 'vitest';

import type {
  BilingualText,
  GameHost,
  GameManifest,
  GuideLine,
  GuidePrompt,
  GuideStep,
  LanguageCode,
  Profile,
  Screen,
  Settings,
  TargetRect,
  WordExposure,
} from './index';

/**
 * Compile-time equality: resolves to `true` only when both types are
 * identical. The `satisfies` pins below therefore fail `npm run typecheck` if a
 * contract type widens, loses a required member, or gains an extra one.
 */
type Equals<Left, Right> =
  (<Value>() => Value extends Left ? 1 : 2) extends
  (<Value>() => Value extends Right ? 1 : 2)
    ? true
    : false;

const contractShapePins = {
  manifestFields: true satisfies Equals<
    keyof GameManifest,
    'id' | 'title' | 'blurb' | 'icon' | 'stationArt' | 'hostPup' | 'accent' | 'version' | 'targetWordIds'
  >,
  hostCapabilities: true satisfies Equals<
    keyof GameHost,
    | 'root'
    | 'storage'
    | 'narration'
    | 'guide'
    | 'progress'
    | 'assetUrl'
    | 'fail'
    | 'exit'
    | 'test'
  >,
  promptTarget: true satisfies Equals<GuidePrompt['target'], TargetRect | (() => TargetRect)>,
  promptDragTo: true satisfies Equals<
    GuidePrompt['dragTo'],
    TargetRect | (() => TargetRect) | undefined
  >,
  lineRepeat: true satisfies Equals<GuideLine['repeat'], BilingualText | undefined>,
  lineKeyWords: true satisfies Equals<GuideLine['keyWords'], string[] | undefined>,
  stepOutcome: true satisfies Equals<
    GuideStep['outcome'],
    Promise<'acted' | 'auto' | 'cancelled'>
  >,
  settingsFields: true satisfies Equals<
    keyof Settings,
    | 'schemaVersion'
    | 'displayLanguage'
    | 'motherLanguage'
    | 'musicVolume'
    | 'effectsVolume'
    | 'pin'
  >,
  profileFields: true satisfies Equals<
    keyof Profile,
    'schemaVersion' | 'seeded' | 'enabledGameIds' | 'stars' | 'wordExposures'
  >,
  profileSeeded: true satisfies Equals<Profile['seeded'], boolean>,
  exposureTypes: true satisfies Equals<WordExposure['type'], 'heard' | 'tapped' | 'found'>,
  languageCodes: true satisfies Equals<LanguageCode, 'en' | 'vi'>,
  screens: true satisfies Equals<Screen, 'splash' | 'hub' | 'game' | 'parent'>,
};

describe('contract type shapes', () => {
  it('pins the documented shape of every contract type', () => {
    expect(Object.values(contractShapePins)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
  });
});