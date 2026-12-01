---
paths:
  - "src/**/*.ts"
---

# Remote URLs Live in Comments, Never in Runtime Data

The zero-network audit (`src/platform/networkAudit.test.ts`) scans shipped runtime source after comments are stripped and requires zero remote URL strings anywhere in runtime data. A citation, provenance, or reference URL stored as a string value fails the audit — even though the code never fetches it — and turns the whole `npm test` gate red. Comment URLs are documentation and pass.

## Incorrect

Citation URLs stored as runtime string data fields:

```ts
// src/games/shadow-puppet/science.ts — trips the zero-network audit
export const SHADOW_SCIENCE = {
  sources: [
    { id: 'exploratorium', title: 'Outdoor Shadows',
      url: 'https://www.exploratorium.edu/snacks/outdoor-shadows' },
  ],
};
```

## Correct

Titles stay in data; URLs live in comments (or the game doc), so runtime code carries no remote URL string:

```ts
// src/games/shadow-puppet/science.ts
// Source: Exploratorium, "Outdoor Shadows"
// https://www.exploratorium.edu/snacks/outdoor-shadows
export const SHADOW_SCIENCE = {
  sources: [{ id: 'exploratorium', title: 'Outdoor Shadows', supports: '…' }],
};
```

Run `npm test` (not just the game-folder vitest run) before hand-off; the network audit is a platform-wide test that game-scoped verification runs never execute.