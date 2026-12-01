---
title: Test-Case Channels Must Match Implemented Assertions
impact: HIGH
---

# Test-Case Channels Must Match Implemented Assertions

A test-case inventory row marked `automated` is a claim that a real test asserts the row's stated outcome. If the automated spec only verifies a weaker signal — a card is skipped instead of found, a screen opens instead of its visual being checked — the row must be `manual` or the test completed. A false `automated` channel defeats the coverage gate it is supposed to prove.

## Incorrect

The trace row promises a `found` exposure, while the only automated assertion records a `heard` encounter because the helper skips the card:

```markdown
| TC-SHADOW-31 | BR-SHADOW-05 | UC-SHADOW-01 | The six cards ... land as `found` exposures in the Word Garden | automated |
```

```ts
// e2e/kid/shadowPuppet.spec.ts — the find-it check never runs
exposures.some((exposure) => exposure.wordId === wordId && exposure.type === 'heard');
```

## Correct

Either assert the stated outcome, or state the outcome the test actually verifies and mark the stronger path manual:

```ts
// Complete the find-it check, then assert the `found` receipt.
await completeFindItCheck(page, wordId);
expect(exposureFor(await getProfile(page), wordId)).toBe('found');
```

```markdown
| TC-SHADOW-31 | BR-SHADOW-05 | UC-SHADOW-01 | The six cards open and record a `heard` exposure; the find-it `found` path is manual | automated |
```

Every `automated` row must name an assertion that fails if the stated expected result is not produced.