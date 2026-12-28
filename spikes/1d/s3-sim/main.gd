extends Control

const Benchmark := preload("res://benchmark_lib.gd")
var label: Label

func _ready() -> void:
	label = Label.new()
	label.text = "S3 synthetic benchmark — throwaway"
	label.position = Vector2(24, 24)
	add_child(label)
	await get_tree().process_frame
	await get_tree().process_frame
	var result: Dictionary = Benchmark.run_all(2)
	var payload := JSON.stringify(result)
	var js := "window.__s3Result = %s; window.__s3Done = true;" % payload
	JavaScriptBridge.eval(js, true)
	label.text = "S3 synthetic benchmark — done"

func _process(_delta: float) -> void:
	pass
