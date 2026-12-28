extends Control

# S0b harness-only pilot UI. Four large buttons exercise real pointer input and
# update semantic state. No production FEAT-001 UI, save, audio, l10n, or hints.

const Sim := preload("res://verification/sim/sink_float_pilot.gd")
const VerifyBridge := preload("res://verification/bridge/verify_bridge.gd")
const PILOT_MARKER := "S0B_HARNESS_PILOT"

@onready var _status_label: Label = %StatusLabel
@onready var _cork_button: Button = %CorkButton
@onready var _ball_button: Button = %BallButton
@onready var _boat_button: Button = %BoatButton
@onready var _reset_button: Button = %ResetButton

var _sim: RefCounted = Sim.new()
var _fixtures: Array = []
var _bridge: Node
var _last_error: Variant = null
var _state: Dictionary = {
	"float_state": "none",
	"water_level": 0.0,
	"clay_shape": "none",
	"step": 0,
}


func _ready() -> void:
	_fixtures = _sim.load_fixtures()
	if _fixtures.is_empty():
		_last_error = "FIXTURE_LOAD_FAILED"
	_cork_button.pressed.connect(_on_cork_pressed)
	_ball_button.pressed.connect(_on_ball_pressed)
	_boat_button.pressed.connect(_on_boat_pressed)
	_reset_button.pressed.connect(_on_reset_pressed)
	_bridge = VerifyBridge.new()
	_bridge.name = "VerifyBridge"
	add_child(_bridge)
	_bridge.install(Callable(self, "snapshot_dict"))
	_refresh_status()


func snapshot_dict() -> Dictionary:
	return {
		"schema_version": 1,
		"screen": "pilot",
		"module_id": "FEAT-001-HARNESS",
		"sim_state": {
			"float_state": _state.float_state,
			"water_level": _state.water_level,
			"clay_shape": _state.clay_shape,
			"step": _state.step,
		},
		"last_error": _last_error,
	}


func _on_cork_pressed() -> void:
	_place("UT-SIM-001", "none")


func _on_ball_pressed() -> void:
	_place("UT-SIM-002", "ball")


func _on_boat_pressed() -> void:
	_place("UT-SIM-003", "boat")


func _place(test_id: String, clay_shape: String) -> void:
	var fixture: Dictionary = _sim.fixture_by_test(_fixtures, test_id)
	if fixture.is_empty():
		_last_error = "FIXTURE_MISSING"
		_refresh_status()
		return
	var result: Dictionary = _sim.evaluate(fixture)
	_state.float_state = result.outcome
	_state.water_level = result.water_level
	_state.clay_shape = clay_shape
	_state.step = int(_state.step) + 1
	_last_error = null
	_refresh_status()


func _on_reset_pressed() -> void:
	_state = {
		"float_state": "none",
		"water_level": 0.0,
		"clay_shape": "none",
		"step": 0,
	}
	_last_error = null
	_refresh_status()


func _refresh_status() -> void:
	_status_label.text = (
		"float_state=%s  water_level=%.3f  clay_shape=%s  step=%d"
		% [_state.float_state, _state.water_level, _state.clay_shape, _state.step]
	)
	if _bridge != null:
		_bridge.publish(snapshot_dict())
