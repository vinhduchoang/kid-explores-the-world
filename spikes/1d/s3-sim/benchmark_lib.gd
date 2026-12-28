extends RefCounted

const BodyKernel := preload("res://core/body_force_kernel.gd")
const ObjectKernel := preload("res://core/body_object_kernel.gd")
const GridKernel := preload("res://core/grid_kernel.gd")

const SEED := 20261228
const DT := 1.0 / 60.0
const WARMUP_STEPS := 10
const SAMPLE_STEPS := {
	"body_typed_target": 10,
	"body_typed_stress": 10,
	"body_object_target": 10,
	"grid_target": 2,
	"grid_stress": 2,
}
const WORKLOADS := [
	{"id": "body_typed_target", "kind": "body", "count": 64, "samples": 25},
	{"id": "body_typed_stress", "kind": "body", "count": 512, "samples": 25},
	{"id": "body_object_target", "kind": "object", "count": 64, "samples": 25},
	{"id": "grid_target", "kind": "grid", "size": 32, "samples": 25},
	{"id": "grid_stress", "kind": "grid", "size": 96, "samples": 25},
]

static func _make(kind: String, units: int, seed_value: int) -> RefCounted:
	if kind == "body":
		return BodyKernel.new(units, seed_value)
	if kind == "object":
		return ObjectKernel.new(units, seed_value)
	return GridKernel.new(units, seed_value)

static func _units(workload: Dictionary) -> int:
	return int(workload.get("count", workload.get("size", 0)))

static func _stats(samples: Array) -> Dictionary:
	var sorted := samples.duplicate()
	sorted.sort()
	if sorted.is_empty():
		return {"count": 0, "min": null, "p50": null, "p95": null, "max": null, "mean": null}
	var at := func(q: float) -> float:
		return float(sorted[mini(sorted.size() - 1, int(floor(q * float(sorted.size() - 1))))])
	var total := 0.0
	for value in sorted:
		total += float(value)
	return {
		"count": sorted.size(),
		"min": float(sorted[0]),
		"p50": at.call(0.5),
		"p95": at.call(0.95),
		"max": float(sorted[sorted.size() - 1]),
		"mean": total / float(sorted.size()),
	}

static func _time_noop(sample_count: int, steps_per_sample: int) -> Dictionary:
	var samples: Array = []
	var accumulator := 0.123
	for _warm in range(10):
		for _step in range(steps_per_sample):
			accumulator = fmod(accumulator * 1.000001 + 0.123, 1000.0)
	for _sample in range(sample_count):
		var start := Time.get_ticks_usec()
		for _step in range(steps_per_sample):
			accumulator = fmod(accumulator * 1.000001 + 0.123, 1000.0)
		var elapsed := Time.get_ticks_usec() - start
		samples.append(float(elapsed) / float(steps_per_sample))
	return {"samplesUs": samples, "statsUs": _stats(samples), "sink": accumulator}

static func _run_workload(workload: Dictionary, batches: int, seed_base: int) -> Dictionary:
	var id: String = workload.id
	var steps_per_sample := int(SAMPLE_STEPS[id])
	var samples: Array = []
	var final_checksum := 0.0
	var batch_checksums: Array = []
	var finite := true
	for batch in range(batches):
		var kernel := _make(workload.kind, _units(workload), seed_base + batch * 7919)
		for _warm in range(WARMUP_STEPS):
			kernel.step(DT)
		for _sample in range(int(workload.samples)):
			var start := Time.get_ticks_usec()
			for _step in range(steps_per_sample):
				kernel.step(DT)
			var elapsed := Time.get_ticks_usec() - start
			samples.append(float(elapsed) / float(steps_per_sample))
		final_checksum += kernel.checksum()
		batch_checksums.append(kernel.checksum())
		finite = finite and kernel.all_finite()
	return {
		"id": id,
		"units": _units(workload),
		"dimension": "bodies" if workload.kind != "grid" else "cells_2d",
		"storage": "object" if workload.kind == "object" else "packed_float64",
		"samplesPerStepUs": samples,
		"statsUs": _stats(samples),
		"sampleCount": samples.size(),
		"stepsPerSample": steps_per_sample,
		"checksumSum": final_checksum,
		"batchChecksums": batch_checksums,
		"finite": finite,
	}

static func _verify_kernels() -> Dictionary:
	var details: Dictionary = {}
	var ok := true
	for kind in ["body", "object", "grid"]:
		var units := 64 if kind != "grid" else 16
		var first := _make(kind, units, SEED)
		var second := _make(kind, units, SEED)
		var other := _make(kind, units, SEED + 1)
		for _step in range(12):
			first.step(DT)
			second.step(DT)
			other.step(DT)
		var repeat_equal: bool = bool(first.checksum() == second.checksum())
		var seed_differs: bool = bool(first.checksum() != other.checksum())
		var finite: bool = bool(first.all_finite() and second.all_finite() and other.all_finite())
		details[kind] = {"repeatEqual": repeat_equal, "seedDiffers": seed_differs, "finite": finite}
		ok = ok and repeat_equal and seed_differs and finite
	return {"ok": ok, "kernels": details}

static func validate_result(result: Dictionary) -> bool:
	var invariant: Dictionary = result.get("invariants", {})
	if not bool(invariant.get("ok", false)):
		return false
	var noop: Dictionary = result.get("noopUs", {})
	if int(noop.get("sampleCount", 0)) <= 0:
		return false
	var workloads: Array = result.get("workloads", [])
	if workloads.is_empty():
		return false
	for item in workloads:
		if int(item.get("sampleCount", 0)) <= 0 or not bool(item.get("finite", false)):
			return false
		var stats: Dictionary = item.get("statsUs", {})
		var p95: Variant = stats.get("p95")
		var maximum: Variant = stats.get("max")
		if p95 == null or maximum == null or float(p95) <= 0.0 or float(maximum) <= 0.0:
			return false
	return true

static func run_all(batches: int = 1) -> Dictionary:
	var invariant := _verify_kernels()
	var results: Array = []
	for workload in WORKLOADS:
		results.append(_run_workload(workload, batches, SEED))
	var noop := _time_noop(25, 2)
	var result := {
		"benchmarkVersion": 1,
		"seed": SEED,
		"dt": DT,
		"batches": batches,
		"invariants": invariant,
		"noopUs": {"stats": noop.statsUs, "sampleCount": noop.statsUs.count},
		"workloads": results,
	}
	result["valid"] = validate_result(result)
	return result
