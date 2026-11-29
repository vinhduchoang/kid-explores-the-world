import { describe, expect, it } from 'vitest';

import { createFakePort, ENGLISH, settle, voice } from './__fixtures__/narrationFixtures';
import { selectVoice, warmUp } from './speech';

describe('selectVoice', () => {
  it('prefers exact locale, then language prefix, then a local voice', () => {
    const remoteExact = voice('vi-VN', 'Remote exact', false);
    const localPrefix = voice('vi', 'Local prefix');
    const localExact = voice('vi-VN', 'Local exact');

    expect(selectVoice([localPrefix, remoteExact], 'vi-VN')).toBe(remoteExact);
    expect(selectVoice([voice('vi-VN', 'Remote', false), localExact], 'vi-VN')).toBe(localExact);
    expect(selectVoice([ENGLISH, localPrefix], 'vi')).toBe(localPrefix);
  });

  it('normalises Android tags and rejects eSpeak, novelty and unknown languages', () => {
    const android = voice('vi_VN', 'Android Vietnamese');

    expect(selectVoice([android], 'vi-VN')).toBe(android);
    expect(selectVoice([voice('vi-VN', 'eSpeak NG')], 'vi')).toBeUndefined();
    expect(selectVoice([voice('en-US', 'Zarvox')], 'en')).toBeUndefined();
    expect(selectVoice([voice('fr-FR', 'Thomas')], 'en')).toBeUndefined();
  });
});

describe('warmUp', () => {
  it('speaks one silent utterance per port', async () => {
    const fake = createFakePort();

    warmUp(fake.port);
    warmUp(fake.port);
    await settle();

    expect(fake.utterances).toHaveLength(1);
    expect(fake.utterances[0]?.text.trim()).toBe('');
  });
});