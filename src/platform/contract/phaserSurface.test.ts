import { describe, expect, it } from 'vitest';

import { createSurfacePolicy } from './phaserSurface';

describe('createSurfacePolicy', () => {
  it('pins the shared letterbox, no-audio and no-window-events policy', () => {
    expect(createSurfacePolicy({ FIT: 71, CENTER_BOTH: 73 })).toEqual({
      scale: { mode: 71, autoCenter: 73 },
      audio: { noAudio: true },
      input: { windowEvents: false },
    });
  });

  it('passes the caller scale constants through instead of hardcoding enums', () => {
    const policy = createSurfacePolicy({ FIT: 101, CENTER_BOTH: 202 });

    expect(policy.scale).toEqual({ mode: 101, autoCenter: 202 });
  });
});