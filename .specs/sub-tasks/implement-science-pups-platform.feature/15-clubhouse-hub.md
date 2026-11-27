# Step 15: Clubhouse Hub (Phaser Scene, Layout, Garden, Sticker Wall)

**Task File:** `.specs/tasks/todo/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 4
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `14-shell-splash`, `13-guide-ui`, `09-extension-registry`, `08-stores-wordbank`, `04-original-assets`
**Parallel with:** `16-parent-gate-area`, `17-game-hosting`
**Note:** This step replaces ONLY `src/shell/screens/HubSlot.tsx` (created as a placeholder by step 14) with a re-export of `HubScreen`. It MUST NOT edit `src/shell/Shell.tsx` or the other two slot files; steps 16 and 17 own those.

**Goal:** Build the clubhouse hub: one Phaser instance showing the room, Pip/Cog/Sprout and one glowing station per enabled game, DOM overlays for the speech bubble, Word Garden and sticker wall, with immediate rearrangement when games are toggled and a fixed home flow (BR-4, BR-5, BR-13; CK-24, CK-20, CK-33).

Implement:
- `src/hub/HubStationLayout.ts` (pure, no Phaser):
  - `computeHubLayout(enabledGames: Array<{ id: string }>): { pups: PupPlacement[]; stations: StationPlacement[] }` for 0-6 stations in a landscape 1280×720 base.
  - Three pups always present (Pip, Cog, Sprout) and they rearrange when stations are removed — no empty sockets or locks.
  - Stations are evenly distributed with generous spacing; deterministic order by catalogue order.
  - `stationForGame(layout, id)`.
- `src/hub/ClubhouseScene.ts` (Phaser 3):
  - Create all sprites/images once in `create()`: room, three pups, station bases and per-game station art, glow/bounce tweens.
  - No `this.add.sprite`/`this.add.image` inside `update()`; `update` only reuses existing objects (no per-frame allocation).
  - Input: each station is an interactive 96 px+ target; tapping emits `onStationTap(gameId)`; no station for disabled games.
  - `shutdown` removes tweens, timers, input listeners, and references; destroy the game in `HubScreen` with `game.destroy(true)` and await the `'destroy'` event before remounting.
  - Uses `Scale.FIT` + `CENTER_BOTH` at 1280×720 with letterboxing.
- `src/hub/HubScreen.tsx`: creates exactly one Phaser instance in a `useLayoutEffect` with a StrictMode-safe cleanup; passes the enabled catalogue; on mount narrates a short bilingual welcome; on station tap: narrate the game title (bilingual) then `navigateToGame(id)`; owns no game logic.
- `src/hub/HubOverlay.tsx`: DOM layer above the canvas: bilingual speech bubble area, Word Garden button (96 px), sticker wall button (96 px), and a slot for the parent gear rendered by the shell. All labels come from `ui-strings.ts` and render through `BilingualText`.
- `src/hub/WordGarden.tsx`: overlay grid of collected cards derived from `profileStore.getGarden()`; each card uses `WordCard`/`BilingualText` and plays both pronunciations on tap; an empty state communicates "collect words" without reading (visual placeholder).
- `src/hub/StickerWall.tsx`: overlay mapping earned stars to stickers (1-3) per game. The tap rule is fixed (do not leave it to the implementer):
  - 0 stars total: a tap shows exactly one gentle bilingual empty-state line from `ui-strings.stickerWallEmpty`, with no confetti and no cheer SFX.
  - 1-3 stars: a tap plays exactly one celebration (confetti + cheer SFX).
  - No fail state and no penalty in either case.
- `src/shell/screens/HubSlot.tsx`: replace the step-14 placeholder with a one-line re-export of the real `HubScreen` (`export { default } from '../../hub/HubScreen';` or the equivalent named export). Do not touch `Shell.tsx`.
- `src/hub/hub.css`: overlay layering, 96 px targets, landscape letterbox, no text selection.

Tests:
- `src/hub/HubStationLayout.test.ts`: 0/1/2/3 stations produce deterministic placements; pups are always three and rearrange when stations change; no duplicate positions; disabled station absence changes the layout.
- `src/hub/WordGarden.test.tsx`: garden derives only found cards; a newly found card appears without reload; tapping a card triggers two pronunciations.
- `src/hub/StickerWall.test.tsx`: stars map to stickers (0-3); with 0 stars a tap renders the `stickerWallEmpty` line once and does NOT trigger confetti or cheer; with 1-3 stars a tap triggers exactly one celebration (confetti + cheer); repeated taps never create a fail state.

#### Expected Output

- `src/hub/HubStationLayout.ts`
- `src/hub/ClubhouseScene.ts`
- `src/hub/HubScreen.tsx`
- `src/hub/HubOverlay.tsx`
- `src/hub/WordGarden.tsx`
- `src/hub/StickerWall.tsx`
- `src/hub/hub.css`
- `src/shell/screens/HubSlot.tsx` (placeholder replaced with the real screen export)
- `src/hub/{HubStationLayout.test.ts,WordGarden.test.tsx,StickerWall.test.tsx}`

#### Success Criteria

- [ ] The hub shows Pip, Cog, Sprout and exactly one station per enabled game
- [ ] Enabled stations glow and bounce; disabled stations are absent with pups rearranged
- [ ] Station taps launch the correct game after a bilingual title narration
- [ ] The Word Garden shows found cards and updates immediately
- [ ] The sticker wall maps stars to stickers; 0 stars shows one gentle empty-state line with no confetti/cheer, and 1-3 stars plays exactly one celebration per tap
- [ ] `HubSlot.tsx` exports the real hub screen and `Shell.tsx` is unchanged by this step
- [ ] One Phaser instance exists; unmount destroys it and removes the canvas
- [ ] Update loops allocate no new sprites/images
- [ ] `npm test src/hub` passes

#### Subtasks

- [ ] Implement pure station/pup placement in `src/hub/HubStationLayout.ts`
- [ ] Implement `ClubhouseScene.ts` with pre-created objects, glow/bounce, station input, and shutdown cleanup
- [ ] Implement `HubScreen.tsx` with the single Phaser lifecycle and station navigation
- [ ] Implement `HubOverlay.tsx` with garden/sticker controls, bubble area, and gear slot
- [ ] Implement `WordGarden.tsx` and `StickerWall.tsx` (fixed zero-star gentle / 1-3-star celebration rule)
- [ ] Replace the placeholder in `src/shell/screens/HubSlot.tsx` with the real `HubScreen` export; leave `Shell.tsx` untouched
- [ ] Write `hub.css`
- [ ] Write `HubStationLayout.test.ts`, `WordGarden.test.tsx`, and `StickerWall.test.tsx`
- [ ] Run `npm run typecheck` and `npm test src/hub`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | React StrictMode double-mounts the Phaser instance | High | High | Fully destroy in cleanup, await `'destroy'`, no ref guard; verified by E2E one-canvas assertion |
| Risk | Hub overlays steal taps from stations | High | Medium | Overlay `pointer-events: none` except its 96 px controls; test in E2E |
| Risk | Phaser untestable in jsdom | Medium | High | Keep layout/garden logic pure and unit-tested; Phaser behavior covered by E2E |
| Risk | Station layout breaks at 4:3 letterboxing | Medium | Medium | Pure layout in game coordinates; `Scale.FIT` centers; E2E checks viewport |
| Risk | Disabled game leaves a socket | High | Medium | Layout computed only from enabled games; no placeholder nodes |
| Risk | Word Garden duplicates card components | Medium | Medium | Reuse `WordCard`/`BilingualText`; no second card design |
| Risk | Sticker-wall behavior is left ambiguous and fails review | Medium | Medium | Fixed rule in this file: 0 stars -> one `stickerWallEmpty` line, no confetti/cheer; 1-3 stars -> one celebration; tests pin both |
| Risk | The hub slot is not replaced and Phase 4 ships a placeholder | High | Medium | Replace `HubSlot.tsx` in this step; Phase 4 review greps for `data-screen-placeholder` |