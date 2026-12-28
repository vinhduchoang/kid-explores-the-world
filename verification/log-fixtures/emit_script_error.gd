extends SceneTree

# Standalone negative fixture for the log-scanner proof. It emits both a
# push_error diagnostic and a real GDScript runtime SCRIPT ERROR, while a
# pre-armed timer exits the process with code 0. The scanner must still block.


func _initialize() -> void:
	create_timer(0.2).timeout.connect(func() -> void: quit(0))
	push_error("S0B_LIVE_LOG_PROOF deliberate push_error")
	_trigger_script_error()


func _trigger_script_error() -> void:
	var missing: Node = null
	missing.get_name()
