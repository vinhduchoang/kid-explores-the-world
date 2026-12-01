# Step 07: Stage Visuals (Textures, Art, Shadow Layer, Motion Preference)

**Task File:** `.specs/tasks/todo/implement-shadow-puppet-festival.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 3
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `02-projection-science`, `03-content-modules`, `05-manifest-skeleton`
**Parallel with:** `08-game-art-assets`
**Note:** Parallel-safe because step 08 touches only SVG files and `assets-src/provenance.json`; this step touches only code. The texture keys below are the contract both sides agree on — name them exactly.

**Goal:** Build the scene's rendering layer — texture loading, the one-time stage art assembly, the tinted-puppet shadow projection, and the game-local reduced-motion probe — as scene helpers the boot step (11) wires together.

Follow `src/games/volcano/scenes/{textures,art,motionPreference}.ts`. The split view: left 0–760 backstage cutaway (lamp, three rails, screen profile, rack), right 780–1280 the audience paper screen that glows when the beam reaches it and shows the projected shadows.

#### Expected Output

- `src/games/shadow-puppet/scenes/textures.ts` — one spec table for the 14 game SVGs (the asset keys `stage-backdrop`, `screen-side`, `screen-face`, `lamp`, `puppet-moon`, `puppet-bird`, `puppet-rabbit`, `puppet-rack`, `co-den-worried`, `co-den-happy`, `lantern`, `bell`, `badge-shadow-maker`; `icon` is hub-only and not loaded by the scene); `loadFestivalTextures(scene, assetUrl)` via `renderSurfaceSize` (follow `volcano/scenes/textures.ts:25-48`)
- `src/games/shadow-puppet/scenes/art.ts` — `createFestivalArt`: cutaway + audience screen, lamp on the floor at start, three rails at y 320/360/400, puppet rack, bell, decorative lanterns, Cô Đèn portrait poses (worried/happy), M3 ghost outlines; assembled ONCE in `create()` — no `this.add.*` or `new Phaser.*` inside any `update()` (the play-surface allocation audit scans every scene file)
- `src/games/shadow-puppet/scenes/projectionShadows.ts` — shadows are the TINTED puppet texture (D8, no silhouette SVGs): verify the exact tint overloads against the installed `phaser/types/phaser.d.ts` before pinning the approach (`setTint` dark multiplicative tint, or `setTintFill` flat silhouette keeping texture alpha); shadow display size = puppet size × `projectScale(...)` via the contract's `artScale`; per-puppet lane offsets (moon left, bird center, rabbit right); clamped inside the audience screen; updates ONLY on committed placement/detent changes — never per-`update()` tick; an optional subtle sway that is disabled under reduced motion
- `src/games/shadow-puppet/scenes/motionPreference.ts` — game-local media-query probe read once per mount (`matchMedia('(prefers-reduced-motion: reduce)')`); a failing probe returns `false` and never blocks play. Copy of the volcano module — a RECORDED deviation forced by D3 (contract frozen) and R15 (volcano frozen); note the deviation in the file comment
- `src/games/shadow-puppet/scenes/motionPreference.test.ts` — probe behavior following `volcano/scenes/motionPreference.test.ts`

#### Success Criteria

- [X] All 13 scene texture keys resolve against the SVG file names shipped by step 08 (`/assets/games/shadow-puppet/<name>.svg`)
- [X] `createFestivalArt` matches the pinned geometry — lamp start (200, 360) floor position, rails at 320/360/400, screen boundary at x=720 cutaway / 780 audience, target sizes from `TARGET_RECTS` (lamp 160, stand 180, puppets 140, rack slots 160, bell 160)
- [X] Shadows are tinted puppet textures scaled through `artScale` from the `projection.ts` factor (no silhouette SVGs — D8); scaling is recomputed only on committed changes
- [X] Reduced motion disables ONLY decorative motion (flicker, sway); the probe failure path returns false and never throws
- [X] No object allocation in any `update()` body (the audit test `playSurfaceAudit` scans this folder automatically)
- [X] `motionPreference.test.ts` passes; `npm run typecheck` and `npm run lint` green; full `npm test` stays green

#### Subtasks

- [X] Create `src/games/shadow-puppet/scenes/textures.ts` (spec table + loader)
- [X] Create `src/games/shadow-puppet/scenes/art.ts` (one-time assembly)
- [X] Create `src/games/shadow-puppet/scenes/projectionShadows.ts` (tint + artScale + lanes + committed-change updates)
- [X] Create `src/games/shadow-puppet/scenes/motionPreference.ts` + `motionPreference.test.ts`
- [X] Verify Phaser tint overloads in `node_modules/phaser/types/phaser.d.ts`; record which overload is used in a code comment
- [X] Run the new test, `npm run typecheck`, `npm run lint`

#### Discoveries & Deviations

- **Static stage split out.** `art.ts` exceeded the 200-line file limit, so the scenery half (backdrop, screen side/face + glow, beam, rails, stand, rack) lives in `scenes/stageSet.ts`. `createFestivalArt` remains the one assembly entry point in `art.ts`, and every object is still created once per mount.
- **The stand has no shipped SVG.** The 14-file asset contract has no `stand.svg`, so the stand is drawn in `stageSet.ts` as stage furniture (a 180 px foot and a post up to the lamp's light point). It is scenery, not a target sprite: the guide resolves the static `TARGET_RECTS.stand` rect, matching the volcano fallback pattern.
- **Lamp-start wording.** The art places the lamp on its floor target (`TARGET_RECTS.lamp` centre, 200×560). The pinned projection point `GEOMETRY.lamp` (200, 360) is the stand's light point the lamp moves to after Mission 1's drag; both values are read from the existing `projection.ts` / `content/targets.ts` owners with no restated literals.
- **Texture sizes matched to the authored SVGs.** The portraits (viewBox 256×320) are listed as 160×200 and the lantern (160×220) as 96×132 so the 2× rasterization keeps the art's aspect ratio; every other spec matches its authored viewBox exactly.
- **Extra unit test.** `scenes/textures.test.ts` pins the 13-key/file-name contract and the 2× loader, because the texture table is the contract shared with the parallel asset step (the sub-task's top risk). It imports no Phaser.
- **Lantern flicker authored (phase-review iteration 1).** The brief's motion list names the lantern flicker but no code authored it. `scenes/lanternFlicker.ts` now owns the pure plan (one short, subtle alpha yoyo per lantern, staggered delays, empty plan under reduced motion) plus the starter that hands one tween config per lantern to Phaser's tween manager — no `update()` loop and no Phaser import, so the gating is unit-tested with a fake host (`lanternFlicker.test.ts`, 5 cases; the can-fail proof inverted the gating → 2 red → reverted). `createFestivalArt` gained `FestivalArtOptions.reducedMotion` and starts the flicker at assembly. The boot wiring is step 11's one line: `createStoryUi` must call `createFestivalArt(scene, { reducedMotion })` — it already holds the mount's probe answer, so `FestivalScene.ts` needs no change.

- **Unused seam surface removed (phase-review iteration 3).** `FestivalArt.rails` was exported but never read; the field and its now-dead `StageSet.rails` source were dropped, and `createRails` no longer returns the bars it draws. The rails and detent beads are still created once per mount as scenery in `stageSet.ts`, so staging is unchanged; no test title changed and the game suite (271), full suite (1416), typecheck, and lint stay green.

- **Deviation comment generalized (Phase 4 review iteration 2).** The recorded-deviation comment in `scenes/motionPreference.ts` said "both games should import the single owner", which pinned the count even though more games can carry a probe copy. It now says "every game that copies the probe should import the single owner", keeping the D3/R15 rationale and the future contract-seam extraction plan intact. Comment-only change: no code, behaviour, test, or accepted-debt copy was altered; typecheck and lint stay green.

- **Scene scaling wiring pinned (Phase 4 review iteration 3).** Only the pure `shadowRect` was unit-tested, and `applyProjectionToSprite` accepted a Phaser `Image`, so a scene regression that still repositioned but stopped resizing would have passed. The transform computation now lives in the Phaser-free `shadowProjectionPlan`, and `applyProjectionToSprite` takes a structural `ShadowSpriteHost` (`setPosition` + `setScale`) — the `lanternFlicker.ts` technique. New `scenes/projectionShadows.test.ts` (no Phaser import; 54 cases) drives a recording sprite through all 27 puppet × rail × detent placements, which contains every detent × rail placement: "positions the $puppet shadow at the pure shadowRect centre for $rail/$detent" (27 cases) and "scales the $puppet shadow through artScale for $rail/$detent" (27 cases). Rendering stays byte-for-byte identical (same expressions and call order). Can-fail proof: neutralising `setScale` to `1` turned 18 scaling cases red (the middle detent's art scale is legitimately 1) while the position cases stayed green; then reverted. Game suite 330, full suite 1477, typecheck and lint green.

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Risk | Texture keys mismatch the SVG file names produced by step 08 (parallel step) | Med | Low | The key list in this file IS the contract; name SVGs exactly `stage-backdrop.svg` etc. per the brief's 14-name list |
| Risk | Shadow re-projects every frame in `update()` (allocation/audit failure) | High | Low | Update the shadow layer only from committed placement/detent events; keep `update()` allocation-free |
| Risk | Tint overload used without verifying the installed types (skill: "verify exact overloads before pinning tests") | Med | Med | Check `phaser/types/phaser.d.ts`; prefer `setTint` dark multiplicative tint; comment the verified overload |
| Risk | Deviation-copy of motionPreference gets silently "fixed" into a contract import | Low | Low | D3/R15 forbid contract moves; the file comment records the deviation as planned |
| Blocker | Scene files cannot be visually verified until step 08's SVGs and step 11's boot exist | Low | High | Verification here is typecheck/test/audit level; visual verification happens at the phase-3 milestone (step 11 complete + step 08 complete) |
| Risk | Concurrent sibling (step 08) may land its SVGs mid-step — this step only references keys, never the files | Low | Med | Texture keys are the pinned contract; this step's OWN typecheck/test runs are authoritative; the full green gate lands at step 15 |

All geometry reads the constants from `projection.ts` and `designSurface.ts` — never re-declared literals (reuse rule).