import { describe, expect, it, vi } from 'vitest';

// `storyDance` re-exports the authathored celebration table, which imports
// Phaser's scene-shutdown constant; no scene is mounted here.
vi.mock('phaser', () => ({
  default: { Scenes: { Events: { SHUTDOWN: 'shutdown' } } },
}));

import type { GameHost } from '../../../platform/contract';
import { afterRescue } from '../__fixtures__/storyFixtures';
import type { RescueKitOptions } from './rescueKitTypes';
import { performStepAction } from './storyActions';
import { requireStep } from './storyDance';
import {
  applyEvent,
  createKitCore,
  createKitLayers,
} from './storyKitState';

/**
 * The kit's commit pipeline (BR-RESCUE-08): the serialized apply queue and
 * the travel checkpoint.
 *
 * The machine, the ports, and the prompt layer are real; the scene, host,
 * zones, and art are structural doubles (the ports-suite pattern). The two
 * promises pinned here: one commit's effects finish before the next commit
 * starts, and an authored travel beat commits its chapter-closing event only
 * when the fade actually lands.
 */

/** A host double whose voice and write can be held open on demand. */
const createWiring = (overrides: Record<string, unknown> = {}) => {
  const storage = {
    get: vi.fn(async () => undefined),
    set: vi.fn(async () => undefined),
    remove: vi.fn(async () => undefined),
    keys: vi.fn(async () => []),
  };
  const host = {
    storage,
    guide: {
      say: vi.fn(async () => undefined),
      word: vi.fn(async () => true),
    },
    progress: { awardStar: vi.fn() },
  } as unknown as GameHost;
  const zones = { setZone: vi.fn(), travel: vi.fn() };
  const art = { byTarget: {}, syncStory: vi.fn() };
  const options = {
    scene: {},
    host,
    art,
    zones,
    isCancelled: () => false,
    reducedMotion: false,
    ...overrides,
  } as unknown as RescueKitOptions;
  const core = createKitCore(options);
  const layers = createKitLayers(core, () => undefined);
  return { core, layers, host, storage, zones };
};

/** Lets one microtask turn finish; the queue awaits storage and the guide. */
const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('the serialized apply queue', () => {
  it('starts the next commit only after the previous effects settled', async () => {
    const { core, layers, host, storage } = createWiring();
    // Every spoken line waits for the test's go-ahead, so settled-ness is
    // observable; each commit speaks its lines in order before saving.
    const sayResolvers: Array<() => void> = [];
    (host.guide.say as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise<void>((resolve) => sayResolvers.push(resolve)),
    );
    const releaseNextLine = (): void => {
      sayResolvers.shift()?.();
    };

    const talk = applyEvent(core, layers, { type: 'ongTamTalked' });
    const rumble = applyEvent(core, layers, { type: 'mountainTapped' });

    // The first commit speaks; its save stays blocked behind that line, and
    // the second commit cannot have started.
    await vi.waitFor(() => expect(sayResolvers).toHaveLength(1));
    expect(core.story.beat).toBe('ch1-rumble');
    expect(storage.set).not.toHaveBeenCalled();

    // Finishing the first commit's line lets its save run...
    releaseNextLine();
    await vi.waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1));
    // ...and only then does the second commit start (its eruption line).
    await vi.waitFor(() => expect(sayResolvers).toHaveLength(1));

    // The eruption line and the lava word line finish in commit order.
    releaseNextLine();
    await vi.waitFor(() => expect(sayResolvers).toHaveLength(1));
    releaseNextLine();
    await Promise.all([talk, rumble]);

    expect(core.story.beat).toBe('ch1-lava');
    expect(storage.set).toHaveBeenCalledTimes(2);
  });
});

describe('the authored travel commits', () => {
  it('commits the chapter-closing event only when the fade completes', async () => {
    const { core, layers, storage, zones } = createWiring();
    core.story = afterRescue();

    performStepAction(core, layers, requireStep('ch1-cart'));

    expect(zones.travel).toHaveBeenCalledTimes(1);
    const [travel, onFade] = (zones.travel as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      (completed: boolean) => void,
    ];
    expect(travel).toBe('cart-ride');
    // Starting the fade commits nothing yet: the checkpoint waits for the landing.
    expect(core.story.chapter).toBe(1);
    expect(storage.set).not.toHaveBeenCalled();

    // An interrupted fade commits nothing.
    onFade(false);
    await flush();
    expect(storage.set).not.toHaveBeenCalled();

    onFade(true);
    await vi.waitFor(() => expect(core.story.chapter).toBe(2));
    expect(core.story.beat).toBe('ch2-trail');
    await vi.waitFor(() => expect(storage.set).toHaveBeenCalledTimes(1));

    // A spurious second settle cannot double-commit: the machine gates it.
    onFade(true);
    await flush();
    expect(storage.set).toHaveBeenCalledTimes(1);
  });
});

describe('the dialogue card lifetime seam', () => {
  it('forwards the line start and end through createKitLayers', async () => {
    const onSay = vi.fn();
    const onSayEnd = vi.fn();
    const { layers } = createWiring({ onSay, onSayEnd });

    await layers.say('ongTamRequest');

    expect(onSay).toHaveBeenCalledWith('ongTamRequest');
    expect(onSayEnd).toHaveBeenCalledWith('ongTamRequest');
  });
});