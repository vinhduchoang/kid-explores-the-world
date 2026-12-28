extends SceneTree

const Benchmark := preload("res://benchmark_lib.gd")

func _initialize() -> void:
	var result: Dictionary = Benchmark.run_all(1)
	print("S3_RESULT:" + JSON.stringify(result))
	quit(0 if result.valid else 1)
