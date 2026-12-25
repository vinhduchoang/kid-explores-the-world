extends GutTest

# This suite is intentionally failing and is excluded from the default test run.
# Run it only with `npm run test:deliberate-fail` to prove non-zero exit and
# JUnit evidence capture.


func test_deliberate_failure_proves_nonzero_exit() -> void:
	assert_eq(1, 2, "Deliberate failure for S0a bootstrap evidence")