---
title: Snapshot Accessors Must Return Detached Copies
impact: MEDIUM
---

# Snapshot Accessors Must Return Detached Copies

An accessor documented as a `snapshot` (a read-only point-in-time copy) must not hand out live references into stored state. A caller who treats the snapshot as a scratch copy — or the "fallback copy" path a snapshot is often kept for — silently corrupts the store when nested values are shared.

## Incorrect

Top-level copy only; nested values are the store's own objects, so mutating them writes through into the store:

```ts
// src/platform/storage/backend.ts
const data = new Map<string, unknown>();
snapshot: (): Record<string, unknown> => Object.fromEntries(data.entries()),
// mutating snapshot()['x'].field corrupts the stored value
```

## Correct

Detach the copy with the same clone discipline the store uses on read/write:

```ts
const cloneValue = <T>(value: T): T => structuredClone(value);
snapshot: (): Record<string, unknown> =>
  cloneValue(Object.fromEntries(data.entries())),
```

If a live view is ever genuinely wanted, name and document it as one (`view()`), never as a `snapshot()`.