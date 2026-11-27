# Step 02: Contract Types and Geometry

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 1
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`
**Parallel with:** `04-original-assets`
**Note:** None

**Goal:** Create the single dependency-free contract module that every game and platform module imports, plus the pure `Scale.FIT` coordinate math the guide overlay uses to pulse and demonstrate canvas targets.

Define in `src/platform/contract/types.ts` exactly the interfaces fixed by the task file's `## Contracts` section:

```ts
type BilingualText = { display: string; mother: string };
type TargetRect = { x: number; y: number; width: number; height: number }; // viewport CSS px
type GameManifest = { id: string; title: BilingualText; blurb: BilingualText;
  icon: string; accent: string; version: number; targetWordIds: string[] };
type GameModule = { mount(host: GameHost): Promise<void>; unmount(): Promise<void> };
type MiniGame = { manifest: GameManifest; module: GameModule };
type GameHost = { root: HTMLElement; storage: StorageApi; narration: NarrationApi;
  guide: GuideApi; progress: { getStars(): number; awardStar(max: number): void };
  assetUrl(path: string): string; fail(error: unknown): void; exit(): void;
  test?: GameTestAdapter };
```

Also define `StorageApi`, `NarrationApi`, `GuideApi`, `GuideStep`, `GuidePrompt`, `GuideLine`, `GameTestAdapter`, `WordEntry`, `WordExposure`, `Settings`, `Profile`, `LanguageCode` (`'en' | 'vi'`) and `Screen` (`'splash' | 'hub' | 'game' | 'parent'`) exactly as written in the task file. `GuideLine` carries `display`, `mother`, optional `helper`, optional `repeat?: BilingualText`, optional `keyWords?: string[]`. `GuidePrompt` carries `id`, `target: TargetRect | (() => TargetRect)`, `action: 'tap' | 'drag' | 'hold'`, optional `dragTo`, `line`, optional `wordIds`, optional `critical`.

`Profile` additionally carries `seeded: boolean` — the explicit first-boot marker. It is required so that an empty `enabledGameIds` array (a parent who disabled every game) is never mistaken for a first boot and reseeded. The flag lives under `profile:seeded` and is set once by the seeding action.

`src/platform/contract/geometry.ts` must be pure math with no DOM or Phaser import:

- `resolveRect(target: TargetRect | (() => TargetRect)): TargetRect` — evaluate resolvers defensively.
- `gameRectToViewport(gameRect, opts: { baseWidth: number; baseHeight: number; canvasRect: { x; y; width; height } }): TargetRect` — compute the `Scale.FIT` scale factor as `min(canvas.width / baseWidth, canvas.height / baseHeight)`, derive letterbox offsets, and map the game-space rect to viewport CSS pixels.
- `viewportRectToGame` if needed by tests only (optional).

`src/platform/contract/index.ts` re-exports types and geometry. No file in this module may import React, Phaser, Zustand, idb-keyval, or any `src/platform/*` module outside `contract/`.

Unit tests in `src/platform/contract/geometry.test.ts`:
- 1280×720 game in a 1920×1080 canvas → scale 1.5, no letterbox, rect maps proportionally.
- 1280×720 game in a 1024×768 canvas → scale 0.8, vertical letterbox of 96 px top/bottom, rect offsets are correct.
- 1280×720 game in a 1366×768 canvas → horizontal letterbox and correct x offset.
- Resolver functions are evaluated; `null`/undefined safety is covered where the contract allows it.
- Add a `types.test-d.ts`-style compile check or a plain source-audit test that `contract/` has no forbidden imports.

#### Expected Output

- `src/platform/contract/types.ts`
- `src/platform/contract/geometry.ts`
- `src/platform/contract/index.ts`
- `src/platform/contract/geometry.test.ts`
- `src/platform/contract/contractBoundary.test.ts`

#### Success Criteria

- [ ] Contract module compiles under TS strict and has zero runtime dependencies
- [ ] `GameHost` exposes exactly `root`, `storage`, `narration`, `guide`, `progress`, `assetUrl`, `fail`, `exit`, optional `test`
- [ ] `Profile` carries the required `seeded: boolean` first-boot flag alongside `schemaVersion`, `enabledGameIds`, `stars`, `wordExposures`
- [ ] `GuidePrompt` supports value or resolver targets and `dragTo`
- [ ] `GuideLine` supports explicit `repeat` and `keyWords`
- [ ] Geometry maps correct rects at 16:9, 4:3, and 16:9-in-4:3 letterbox
- [ ] Source audit proves no React/Phaser/IDB/Zustand imports inside `contract/`
- [ ] `npm test src/platform/contract` passes

#### Subtasks

- [ ] Define all contract types in `src/platform/contract/types.ts` exactly as the task file specifies
- [ ] Implement FIT letterbox math and target resolution in `src/platform/contract/geometry.ts`
- [ ] Add the barrel export in `src/platform/contract/index.ts`
- [ ] Write `src/platform/contract/geometry.test.ts` for 16:9, 4:3, and letterboxed cases
- [ ] Write `src/platform/contract/contractBoundary.test.ts` scanning `contract/` sources for forbidden imports
- [ ] Run `npm run typecheck` and `npm test src/platform/contract`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | FIT math mixes game-space and viewport-space coordinates | High | Medium | Unit tests pin scale factor and letterbox offsets; document coordinate spaces in JSDoc |
| Risk | Contract drift from the task file's authoritative types | High | Low | Copy the task file contract verbatim; boundary test imports nothing else |
| Risk | `GuideStep.outcome` typing becomes awkward for auto-advance | Medium | Medium | Use `Promise<'acted' \| 'auto' \| 'cancelled'>` as specified; engine resolves it |
| Risk | Future games need extra host capabilities | Low | Medium | Contract is versioned by `GameManifest.version`; additions stay optional |