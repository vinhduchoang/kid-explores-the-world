extends GutTest

const Pilot := preload("res://verification/sim/sink_float_pilot.gd")
const BridgePolicy := preload("res://verification/bridge/bridge_policy.gd")

var _pilot: RefCounted
var _fixtures: Array


func before_each() -> void:
	_pilot = Pilot.new()
	_fixtures = _pilot.load_fixtures()


func _fixture(test_id: String) -> Dictionary:
	return _pilot.fixture_by_test(_fixtures, test_id)


func test_UT_HARNESS_SINK_001_placeholder_cork_floats() -> void:
	var fixture: Dictionary = _fixture("UT-SIM-001")
	var result: Dictionary = _pilot.evaluate(fixture)
	assert_eq(result.outcome, fixture.expected_outcome, "oracle must match the placeholder cork expectation")
	assert_almost_eq(float(result.water_level), 0.25, 0.0001)


func test_UT_HARNESS_SINK_002_placeholder_clay_ball_sinks() -> void:
	var fixture: Dictionary = _fixture("UT-SIM-002")
	var result: Dictionary = _pilot.evaluate(fixture)
	assert_eq(result.outcome, fixture.expected_outcome, "oracle must match the placeholder clay ball expectation")
	assert_almost_eq(float(result.water_level), 1.0, 0.0001)


func test_UT_HARNESS_SINK_003_placeholder_clay_boat_floats() -> void:
	var fixture: Dictionary = _fixture("UT-SIM-003")
	var result: Dictionary = _pilot.evaluate(fixture)
	assert_eq(result.outcome, fixture.expected_outcome, "oracle must match the placeholder clay boat expectation")
	assert_almost_eq(float(result.water_level), 0.6667, 0.001)


func test_UT_HARNESS_SINK_004_placeholder_cargo_threshold() -> void:
	var fixture: Dictionary = _fixture("UT-SIM-004")
	var at_capacity: Dictionary = _pilot.evaluate_boat(fixture, 60.0)
	var overloaded: Dictionary = _pilot.evaluate(fixture)
	assert_eq(at_capacity.outcome, "floats", "180 g total is within placeholder capacity")
	assert_eq(overloaded.outcome, fixture.expected_outcome, "oracle must match the placeholder overload expectation")


func test_UT_HARNESS_BRIDGE_001_policy_requires_debug_and_feature() -> void:
	assert_false(BridgePolicy.enabled(false, false))
	assert_false(BridgePolicy.enabled(true, false))
	assert_false(BridgePolicy.enabled(false, true))
	assert_true(BridgePolicy.enabled(true, true))
