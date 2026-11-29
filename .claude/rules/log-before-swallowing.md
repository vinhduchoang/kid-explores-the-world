---
title: Log Before Swallowing
impact: MEDIUM
---

# Log Before Swallowing

An intentionally swallowed error — a `catch` that degrades a capability (speech, audio, storage write, effects) instead of propagating — must still log in DEV with context. An empty catch makes the failure invisible forever; the parent warning, a CI failure, or a support question later has no evidence to start from.

## Incorrect

Best-effort degradation with a bare catch; the failure leaves no trace anywhere:

```ts
// src/platform/guide/WordCard.tsx
try {
  await profile.recordExposure(wordId, 'found');
} catch {
  // The exposure already landed in memory; a failed write keeps the success.
}
```

## Correct

Same degradation, but the swallowed error is observable in development:

```ts
try {
  await profile.recordExposure(wordId, 'found');
} catch (error) {
  // The exposure already landed in memory; a failed write keeps the success.
  if (import.meta.env.DEV) {
    console.warn('[word-card] a found exposure could not be persisted.', error);
  }
}
```

Production stays silent (no user-visible noise); development keeps the evidence. This is the convention the codebase already uses in `gameMountSession.ts`, `GuideEngine.ts`, and `boot.ts` — apply it to every catch that decides to continue instead of rethrowing.