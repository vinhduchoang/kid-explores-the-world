import { describe, expect, it } from 'vitest';

import { input, issueCodes, line, makeContent, step } from './__fixtures__/contentFixtures';
import { validateReadingGate } from './readingGate';
import { validateAll } from './validateContent';

/**
 * CK-21: a pre-reading child completes every step from narration plus a visual
 * target. A step whose only cue is a UI string, or whose narration is missing,
 * is reading-gated and must fail the content lint.
 */
describe('content lint: reading gate (CK-21)', () => {
  it('accepts a step that pairs narration with a declared visual target', () => {
    expect(validateAll(input())).toEqual([]);
  });

  it('rejects a step whose only cue is a UI string', () => {
    const content = makeContent({ steps: [step({ targetId: '' })] });

    expect(issueCodes(validateAll(input({ contents: [content] })))).toContain('step-reading-gate');
  });

  it('rejects a step that has no narration line', () => {
    const content = makeContent({ steps: [step({ lineId: '' })] });

    expect(issueCodes(validateAll(input({ contents: [content] })))).toContain('step-reading-gate');
  });

  it('audits every step, not only the first', () => {
    const steps = [
      step(),
      step({ id: 'text-only', targetId: '' }),
      step({ id: 'silent', lineId: '' }),
    ];

    const issues = validateReadingGate('demo', steps, { intro: line() });

    expect(issues.map((issue) => issue.path)).toEqual([
      'steps.text-only.targetId',
      'steps.silent.lineId',
    ]);
    expect(issues.every((issue) => issue.code === 'step-reading-gate')).toBe(true);
  });

  it('accepts a blank line key that still resolves to authored narration', () => {
    // An empty key is reported by `line-id-empty`. The step itself still has a
    // narration line, so the reading gate must not double-report it.
    const content = makeContent({ lines: { '': line() }, steps: [step({ lineId: '' })] });

    expect(validateReadingGate('demo', content.steps, content.lines)).toEqual([]);
  });
});