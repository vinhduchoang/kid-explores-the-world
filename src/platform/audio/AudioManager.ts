/**
 * The platform's single audio lifecycle (BR-9, BR-18, CK-34).
 *
 * The manager owns one lazily created `AudioContext`, a music bus, and an
 * effects bus. Splash calls `unlock()` from the first tap; the hub starts the
 * synthesized loop; narration ducks it; the parent area sets the two volumes.
 * Every browser audio call is wrapped, so a blocked or throwing context turns
 * sound off instead of crashing the shell.
 *
 * All sound is generated from the recipes in `sfx.ts`: no files, no samples,
 * no network. Tests inject a fake `AudioContext` factory, because jsdom has no
 * Web Audio implementation.
 */

import { HubMusicLoop } from './HubMusicLoop';
import { SFX_RECIPES, type SfxName } from './sfx';
import { playSfxLayers, rampGain } from './synth';

/** Builds the browser audio context; tests inject a fake of the same shape. */
export type AudioContextFactory = () => AudioContext;

export type AudioManagerOptions = {
  /** Context factory; defaults to the real `AudioContext` constructor. */
  createAudioContext?: AudioContextFactory;
};

/** Music gain multiplier while narration speaks. */
export const DUCK_LEVEL = 0.25;

/** Keeps configured volumes inside 0..1, treating a non-number as silence. */
const clampVolume = (volume: number): number =>
  Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;

export class AudioManager {
  private readonly createAudioContext: AudioContextFactory;
  private readonly music: HubMusicLoop;
  private context: AudioContext | null = null;
  private effectsBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicVolume = 0.5;
  private effectsVolume = 0.7;
  private duckDepth = 0;
  private disabled = false;

  constructor(options: AudioManagerOptions = {}) {
    this.createAudioContext = options.createAudioContext ?? (() => new AudioContext());
    this.music = new HubMusicLoop(() => ({
      context: this.context,
      destination: this.musicBus,
    }));
  }

  /**
   * Creates or resumes the context once and applies stored volumes. The splash
   * tap calls this; repeated calls are idempotent and a blocked context simply
   * leaves the manager silent.
   */
  async unlock(): Promise<void> {
    if (this.disabled) return;
    try {
      const context = this.ensureContext();
      if (context.state === 'suspended') {
        await context.resume();
      }
      this.applyVolumes();
      this.music.resume();
    } catch (error) {
      // Autoplay denial, a closed context, or a throwing constructor must not
      // reach a kid screen: disabling sound is the graceful failure.
      if (import.meta.env.DEV) {
        console.warn('[audio] the context could not start; sound is disabled.', error);
      }
      this.disabled = true;
    }
  }

  /** Sets the music volume; remembered before unlock and applied on unlock. */
  setMusicVolume(volume: number): void {
    this.musicVolume = clampVolume(volume);
    this.applyMusicGain();
  }

  /** Sets the effects volume; remembered before unlock and applied on unlock. */
  setEffectsVolume(volume: number): void {
    this.effectsVolume = clampVolume(volume);
    this.applyBusGain(this.effectsBus, this.effectsVolume);
  }

  /** Starts the hub loop; safe before unlock, where it waits for the tap. */
  startMusicLoop(): void {
    if (this.disabled) return;
    try {
      this.music.start();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('[audio] the music loop could not start; sound is disabled.', error);
      }
      this.disabled = true;
    }
  }

  /** Stops the loop and clears its timer and every scheduled note. */
  stopMusic(): void {
    try {
      this.music.stop();
    } catch (error) {
      // A graph the browser already released may refuse to stop; harmless.
      if (import.meta.env.DEV) {
        console.warn('[audio] the music loop could not stop cleanly.', error);
      }
    }
  }

  /** Lowers the music by one duck level; nested calls stay balanced. */
  duckMusic(): void {
    this.duckDepth += 1;
    this.applyMusicGain();
  }

  /** Releases one duck level, restoring the parent volume at depth zero. */
  unduck(): void {
    this.duckDepth = Math.max(0, this.duckDepth - 1);
    this.applyMusicGain();
  }

  /** Plays a synthesized one-shot through the effects bus; never throws. */
  playSfx(name: SfxName): void {
    const context = this.context;
    const destination = this.effectsBus;
    if (this.disabled || !context || !destination || context.state !== 'running') return;
    try {
      playSfxLayers(context, destination, SFX_RECIPES[name].layers, context.currentTime);
    } catch (error) {
      // A context that closes or blocks mid-call must not crash play.
      if (import.meta.env.DEV) {
        console.warn('[audio] a sound effect could not play; play continues.', error);
      }
    }
  }

  /** Creates the context and the two buses on first successful unlock. */
  private ensureContext(): AudioContext {
    if (!this.context) {
      const context = this.createAudioContext();
      this.context = context;
      this.effectsBus = context.createGain();
      this.effectsBus.connect(context.destination);
      this.musicBus = context.createGain();
      this.musicBus.connect(context.destination);
    }
    return this.context;
  }

  /** Applies both stored volumes to the freshly created buses. */
  private applyVolumes(): void {
    this.applyBusGain(this.effectsBus, this.effectsVolume);
    this.applyMusicGain();
  }

  /** Applies the configured music volume times the current duck factor. */
  private applyMusicGain(): void {
    const duckFactor = this.duckDepth > 0 ? DUCK_LEVEL : 1;
    this.applyBusGain(this.musicBus, this.musicVolume * duckFactor);
  }

  /** Moves one bus to a level; a released context disables sound instead of throwing. */
  private applyBusGain(bus: GainNode | null, target: number): void {
    if (!bus || !this.context) return;
    try {
      rampGain(bus.gain, target, this.context.currentTime);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('[audio] a volume change could not be applied; sound is disabled.', error);
      }
      this.disabled = true;
    }
  }
}