extends SceneTree

const Benchmark := preload("res://benchmark_lib.gd")

func _initialize() -> void:
	var zero := {
		"invariants": {"ok": true},
		"noopUs": {"sampleCount": 25},
		"workloads": [{"sampleCount": 25, "finite": true, "statsUs": {"p95": 0.0, "max": 0.0}}],
	}
	var positive := zero.duplicate(true)
	positive.workloads[0].statsUs = {"p95": 1.5, "max": 2.0}
	var invalid_rejected := not Benchmark.validate_result(zero)
	var valid_accepted := Benchmark.validate_result(positive)
	var ok := invalid_rejected and valid_accepted
	print("S3_SELFTEST:" + JSON.stringify({"ok": ok, "zeroRejected": invalid_rejected, "positiveAccepted": valid_accepted}))
	quit(0 if ok else 1)
