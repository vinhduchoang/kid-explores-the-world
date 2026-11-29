/**
 * Turns the pure recipes in `sfx.ts` into scheduled Web Audio nodes.
 *
 * This is the only place that touches oscillators, noise buffers, filters, and
 * envelopes, so `AudioManager` stays about lifecycle (unlock, buses, volumes,
 * ducking) and `sfx.ts` stays readable data. No files, samples, or network are
 * involved: every sound is generated from math at play time.
 */

import type { NoiseLayer, SfxLayer, ToneLayer } from './sfx';

/** Near-silence, because an exponential ramp cannot target zero. */
const SILENCE = 0.0001;
const ATTACK_SECONDS = 0.012;
const GAIN_RAMP_SECONDS = 0.08;

/** One oscillator voice with the gain node that shapes it. */
export type ScheduledNote = { oscillator: OscillatorNode; gain: GainNode };

/** Options for one oscillator note. */
export type SynthNoteOptions = {
  wave: OscillatorType;
  frequency: number;
  /** Frequency reached at the end of the note; omitted holds `frequency`. */
  glideTo?: number;
  /** Context time in seconds at which the note starts. */
  startAt: number;
  /** Note length in seconds; the oscillator stops when it ends. */
  seconds: number;
  /** Peak gain in 0..1. */
  peak: number;
};

/** Short attack/decay envelope on one gain parameter. */
const applyEnvelope = (param: AudioParam, startAt: number, peak: number, seconds: number): void => {
  param.setValueAtTime(SILENCE, startAt);
  param.linearRampToValueAtTime(peak, startAt + Math.min(ATTACK_SECONDS, seconds / 4));
  param.exponentialRampToValueAtTime(SILENCE, startAt + seconds);
};

/** Moves a gain parameter to a new level without an audible click. */
export const rampGain = (param: AudioParam, target: number, now: number): void => {
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(target, now + GAIN_RAMP_SECONDS);
};

/** White-noise buffer long enough for one noise layer. */
const createNoiseBuffer = (context: AudioContext, seconds: number): AudioBuffer => {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = Math.random() * 2 - 1;
  }
  return buffer;
};

/** Plays one oscillator note and returns the nodes backing it. */
export const startSynthNote = (
  context: AudioContext,
  destination: AudioNode,
  options: SynthNoteOptions,
): ScheduledNote => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = options.wave;
  oscillator.frequency.setValueAtTime(options.frequency, options.startAt);
  if (options.glideTo !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, options.glideTo),
      options.startAt + options.seconds,
    );
  }
  applyEnvelope(gain.gain, options.startAt, options.peak, options.seconds);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(options.startAt);
  oscillator.stop(options.startAt + options.seconds);
  return { oscillator, gain };
};

/** Plays one recipe tone layer through the shared note scheduler. */
const playToneLayer = (
  context: AudioContext,
  destination: AudioNode,
  layer: ToneLayer,
  startAt: number,
): void => {
  startSynthNote(context, destination, {
    wave: layer.wave,
    frequency: layer.from,
    glideTo: layer.to,
    startAt,
    seconds: layer.seconds,
    peak: layer.peak,
  });
};

/** Plays one filtered noise burst. */
const playNoiseLayer = (
  context: AudioContext,
  destination: AudioNode,
  layer: NoiseLayer,
  startAt: number,
): void => {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();

  source.buffer = createNoiseBuffer(context, layer.seconds);
  filter.type = layer.filter;
  filter.frequency.setValueAtTime(layer.frequency, startAt);
  if (layer.filterTo !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(1, layer.filterTo), startAt + layer.seconds);
  }
  applyEnvelope(gain.gain, startAt, layer.peak, layer.seconds);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(startAt);
  source.stop(startAt + layer.seconds + 0.02);
};

/** Plays every layer of one recipe, honouring each layer's delay. */
export const playSfxLayers = (
  context: AudioContext,
  destination: AudioNode,
  layers: readonly SfxLayer[],
  startAt: number,
): void => {
  for (const layer of layers) {
    const layerStart = startAt + (layer.delay ?? 0);
    if (layer.kind === 'tone') {
      playToneLayer(context, destination, layer, layerStart);
    } else {
      playNoiseLayer(context, destination, layer, layerStart);
    }
  }
};