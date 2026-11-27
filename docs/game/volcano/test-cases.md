# Volcano Lab — Test Cases

Maps to game rules: [business-rules.md](business-rules.md) and game use cases: [use-cases.md](use-cases.md). Platform-wide cases live in [the platform test cases](../../features/science-pups-platform/test-cases.md).

## End-to-end tests (Playwright)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-GAM-01 | Volcano Lab | Complete heat, eruption, cool-down | Three stars awarded; game replayable | [UC Volcano Lab](use-cases.md) |

## Manual checks

| ID | Area | Check | Expected | Ref |
|----|------|-------|----------|-----|
| TC-MAN-03 | Tone | Volcano eruption | Fun rather than scary; comfortable volume | [BR-7](../../features/science-pups-platform/business-rules.md) |

## Related platform tests

Platform test cases that exercise Volcano Lab as a fixture remain in the platform inventory: extension toggling, star persistence, and kid usability.