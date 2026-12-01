# Teach Cog — Test Cases

Maps to game rules: [business-rules.md](business-rules.md) and game use cases: [use-cases.md](use-cases.md). Platform-wide cases live in [the platform test cases](../../features/science-pups-platform/test-cases.md).

## End-to-end tests (Playwright)

| ID | Area | Scenario | Expected | Ref |
|----|------|----------|----------|-----|
| TC-GAM-02 | Teach Cog | Teach, wrong guess, correct, celebrate | Correction flow completes; no dead end | [UC Teach Cog](use-cases.md) |
| TC-GAM-04 | Teach Cog | Press a toy and the replay button off-centre (80% across, 50% down) | The toy drag records its example and the replay press restarts the round at the teach phase | [UC Teach Cog](use-cases.md) |

## Manual checks

No Teach Cog-only manual checks are defined; the platform manual checks apply.

## Related platform tests

Platform test cases that exercise Teach Cog as a fixture remain in the platform inventory: extension toggling, offline play, and kid usability.