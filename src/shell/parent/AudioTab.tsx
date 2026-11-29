import type { JSX } from 'react';

import { BilingualText } from '../../platform/content/BilingualText';
import { audioEffectsLabel, audioMusicLabel } from '../../platform/content/ui-strings';
import { settingsStore, useSettingsStore } from '../../platform/storage/settingsStore';

/**
 * The Audio tab (CK-18): music and effects volume, persisted immediately.
 *
 * Both sliders are 96 px+ targets and write through the settings store on
 * every change, so the hub loop and game effects follow the parent's values
 * without a save step or a reload.
 */

export const AudioTab = (): JSX.Element => {
  const musicVolume = useSettingsStore((state) => state.settings.musicVolume);
  const effectsVolume = useSettingsStore((state) => state.settings.effectsVolume);

  return (
    <div className="audio-tab" data-testid="audio-tab">
      <div className="audio-tab__field">
        <BilingualText text={audioMusicLabel} size="body" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={musicVolume}
          className="audio-tab__slider"
          data-testid="audio-music-volume"
          aria-label={audioMusicLabel.display}
          onChange={(event) =>
            void settingsStore.getState().setMusicVolume(Number(event.target.value))
          }
        />
      </div>

      <div className="audio-tab__field">
        <BilingualText text={audioEffectsLabel} size="body" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={effectsVolume}
          className="audio-tab__slider"
          data-testid="audio-effects-volume"
          aria-label={audioEffectsLabel.display}
          onChange={(event) =>
            void settingsStore.getState().setEffectsVolume(Number(event.target.value))
          }
        />
      </div>
    </div>
  );
};