/**
 * A recording fake of the slice of Web Audio the audio modules use.
 *
 * jsdom has no `AudioContext`, so `AudioManager` accepts a factory and tests
 * pass `createFakeAudioContext().context`. The fake records every gain ramp and
 * every created oscillator, which lets tests assert audible behaviour (duck
 * levels, scheduled notes, cleared timers) without a real sound device.
 */

export type ParamCall = {
  method: 'setValueAtTime' | 'linearRampToValueAtTime' | 'exponentialRampToValueAtTime';
  value: number;
  time: number;
};

export type FakeAudioParam = {
  value: number;
  calls: ParamCall[];
  setValueAtTime(value: number, time: number): void;
  linearRampToValueAtTime(value: number, time: number): void;
  exponentialRampToValueAtTime(value: number, time: number): void;
};

/** Connection bookkeeping every fake node shares. */
export type FakeConnection = {
  connectedTo: unknown[];
  connect(destination: unknown): void;
  disconnect(): void;
};

export type FakeGainNode = FakeConnection & { gain: FakeAudioParam };

export type FakeOscillatorNode = FakeConnection & {
  type: OscillatorType;
  frequency: FakeAudioParam;
  startedAt: number | null;
  stoppedAt: number | null;
  stopCalls: number;
  start(time: number): void;
  stop(time?: number): void;
  addEventListener(type: 'ended', listener: () => void, options?: { once?: boolean }): void;
  removeEventListener(type: 'ended', listener: () => void): void;
};

export type FakeAudioContextOptions = {
  /** Initial context state; defaults to `suspended`, like a fresh browser context. */
  state?: AudioContextState;
  /** When set, `resume()` rejects, simulating a blocked autoplay attempt. */
  resumeError?: Error;
  /** State after a successful resume; defaults to `running`. */
  resumeState?: AudioContextState;
};

export type FakeAudioContext = {
  context: AudioContext;
  /** Identity marker the two buses connect to. */
  destination: object;
  gains: FakeGainNode[];
  oscillators: FakeOscillatorNode[];
  state: AudioContextState;
  resumeCalls: number;
};

const createParam = (value: number): FakeAudioParam => {
  const calls: ParamCall[] = [];
  return {
    value,
    calls,
    setValueAtTime: (nextValue, time) =>
      calls.push({ method: 'setValueAtTime', value: nextValue, time }),
    linearRampToValueAtTime: (nextValue, time) =>
      calls.push({ method: 'linearRampToValueAtTime', value: nextValue, time }),
    exponentialRampToValueAtTime: (nextValue, time) =>
      calls.push({ method: 'exponentialRampToValueAtTime', value: nextValue, time }),
  };
};

const createGainNode = (): FakeGainNode => {
  const node: FakeGainNode = {
    gain: createParam(1),
    connectedTo: [],
    connect: (destination) => node.connectedTo.push(destination),
    disconnect: () => node.connectedTo.splice(0),
  };
  return node;
};

const createOscillatorNode = (): FakeOscillatorNode => {
  const endedListeners = new Set<() => void>();
  const node: FakeOscillatorNode = {
    type: 'sine',
    frequency: createParam(440),
    startedAt: null,
    stoppedAt: null,
    stopCalls: 0,
    connectedTo: [],
    connect: (destination) => node.connectedTo.push(destination),
    disconnect: () => node.connectedTo.splice(0),
    start: (time) => {
      node.startedAt = time;
    },
    stop: (time = 0) => {
      node.stopCalls += 1;
      node.stoppedAt = time;
    },
    addEventListener: (type, listener) => {
      if (type === 'ended') endedListeners.add(listener);
    },
    removeEventListener: (type, listener) => {
      if (type === 'ended') endedListeners.delete(listener);
    },
  };
  return node;
};

/** A silent placeholder node; noise layers are not asserted in these tests. */
const createSilentNode = (): { connect(): void; disconnect(): void; start(): void; stop(): void } => ({
  connect: () => undefined,
  disconnect: () => undefined,
  start: () => undefined,
  stop: () => undefined,
});

/** Builds a fake context plus the arrays a test asserts against. */
export const createFakeAudioContext = (
  options: FakeAudioContextOptions = {},
): FakeAudioContext => {
  let state: AudioContextState = options.state ?? 'suspended';
  let resumeCalls = 0;
  const destination = { kind: 'destination' };
  const gains: FakeGainNode[] = [];
  const oscillators: FakeOscillatorNode[] = [];

  const context = {
    currentTime: 0,
    sampleRate: 48000,
    destination: destination as unknown as AudioDestinationNode,
    get state(): AudioContextState {
      return state;
    },
    resume: async (): Promise<void> => {
      resumeCalls += 1;
      if (options.resumeError) throw options.resumeError;
      state = options.resumeState ?? 'running';
    },
    createGain: (): GainNode => {
      const node = createGainNode();
      gains.push(node);
      return node as unknown as GainNode;
    },
    createOscillator: (): OscillatorNode => {
      const node = createOscillatorNode();
      oscillators.push(node);
      return node as unknown as OscillatorNode;
    },
    createBufferSource: (): AudioBufferSourceNode =>
      ({ ...createSilentNode(), buffer: null }) as unknown as AudioBufferSourceNode,
    createBiquadFilter: (): BiquadFilterNode =>
      ({ ...createSilentNode(), type: 'lowpass', frequency: createParam(350) }) as unknown as BiquadFilterNode,
    createBuffer: (channels: number, length: number, bufferSampleRate: number): AudioBuffer =>
      ({
        numberOfChannels: channels,
        length,
        sampleRate: bufferSampleRate,
        getChannelData: () => new Float32Array(length),
      }) as unknown as AudioBuffer,
  };

  return {
    context: context as unknown as AudioContext,
    destination,
    gains,
    oscillators,
    get state(): AudioContextState {
      return state;
    },
    get resumeCalls(): number {
      return resumeCalls;
    },
  };
};

/** The last level a gain parameter ramped to, or undefined before any ramp. */
export const lastRampTarget = (param: FakeAudioParam): number | undefined =>
  param.calls.filter((call) => call.method === 'linearRampToValueAtTime').at(-1)?.value;