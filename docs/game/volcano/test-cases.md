# Volcano Lab — Test Cases

Maps to game rules: [business-rules.md](business-rules.md) and game use cases: [use-cases.md](use-cases.md). Platform-wide cases live in [the platform test cases](../../features/science-pups-platform/test-cases.md).

## Unit and static tests (Vitest)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-GAM-03 | Motion audit | Scan the volcano scene sources and fixed motion tables | Display objects are pre-created in `art.ts`, there is no update loop, no game-code random source chooses motion, and every sampled path stays inside the design surface | [BR-VOL-7](business-rules.md) |

## End-to-end tests (Playwright)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-GAM-01 | Volcano Lab | Hold the magma pump to full pressure, let the automatic eruption play, then cool the lava | Pressure star, eruption star, and cool-down star awarded; the eruption needs no extra tap; game replayable | [UC Volcano Lab](use-cases.md) |

## Manual checks

| ID | Area | Check | Expected | Ref |
|----|------|-------|----------|-----|
| TC-MAN-03 | Tone | Volcano eruption | Fun rather than scary; comfortable volume | [BR-7](../../features/science-pups-platform/business-rules.md) |
| TC-MAN-05 | Science accuracy | Read the Science model in [the game design](design.md#science-model) | The pump → gas → pressure → automatic eruption chain matches the cited USGS, NPS, and Volcano World sources, and every simplification is listed | [BR-25](../../features/science-pups-platform/business-rules.md) |
| TC-MAN-06 | Reduced motion | Enable the OS reduced-motion setting, then play a full round | No flash, shake, ambient loops, embers, bombs, or flow; short fades still communicate eruption, steam, cooling, and flower | [BR-VOL-7](business-rules.md) |
| TC-MAN-07 | Motion and replay | Watch pressure, eruption, and cool-down with word cards open, then replay | Ambient magma keeps moving behind the cards; the first drop stops smoke and embers and the second stops the flow; replay repeats the fixed paths and leaves no stray effect visible | [BR-VOL-2](business-rules.md), [BR-VOL-3](business-rules.md), [BR-VOL-4](business-rules.md) |

## Related platform tests

Platform test cases that exercise Volcano Lab as a fixture remain in the platform inventory: extension toggling, star persistence, and kid usability.