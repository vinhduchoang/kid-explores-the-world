extends RefCounted

# Harness-only deterministic oracle for the S0b walking skeleton.
# Values come from verification/fixtures/sink-float-placeholder.json and are
# placeholders pending MAN-SCI-001. This is not a production FEAT-001 model.

const FIXTURE_PATH := "res://verification/fixtures/sink-float-placeholder.json"


func load_fixtures(file_path: String = FIXTURE_PATH) -> Array:
	if not FileAccess.file_exists(file_path):
		return []
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(file_path))
	return parsed if parsed is Array else []


func fixture_by_test(fixtures: Array, test_id: String) -> Dictionary:
	for item: Variant in fixtures:
		if item is Dictionary and item.get("test_id", "") == test_id:
			return item
	return {}


func evaluate(fixture: Dictionary, cargo_mass_g: float = -1.0) -> Dictionary:
	if fixture.has("max_displaced_volume_cm3"):
		return evaluate_boat(fixture, cargo_mass_g)
	return evaluate_object(fixture)


func evaluate_object(fixture: Dictionary) -> Dictionary:
	var fluid_density: float = float(fixture.get("fluid_density_g_cm3", 1.0))
	var tolerance_density: float = float(fixture.get("tolerance_g_cm3", 0.0))
	var mass: float = float(fixture.get("mass_g", 0.0))
	var volume: float = float(fixture.get("volume_cm3", 0.0))
	if volume <= 0.0:
		return _outcome(false, 0.0, 0.0)
	var density: float = mass / volume
	var floats: bool = density <= fluid_density + tolerance_density
	var displaced: float = mass / fluid_density if floats else volume
	return _outcome(floats, displaced, clampf(displaced / volume, 0.0, 1.0))


func evaluate_boat(fixture: Dictionary, cargo_mass_g: float = -1.0) -> Dictionary:
	var fluid_density: float = float(fixture.get("fluid_density_g_cm3", 1.0))
	var tolerance_mass: float = float(fixture.get("tolerance_g", 0.0))
	var cargo: float = float(fixture.get("cargo_mass_g", 0.0)) if cargo_mass_g < 0.0 else cargo_mass_g
	var total_mass: float = float(fixture.get("mass_g", 0.0)) + cargo
	var max_displaced: float = float(fixture.get("max_displaced_volume_cm3", 0.0))
	if max_displaced <= 0.0:
		return _outcome(false, 0.0, 0.0)
	var capacity_mass: float = fluid_density * max_displaced
	var floats: bool = total_mass <= capacity_mass + tolerance_mass
	var displaced: float = total_mass / fluid_density if floats else max_displaced
	return _outcome(floats, displaced, clampf(displaced / max_displaced, 0.0, 1.0))


func _outcome(floats: bool, displaced: float, water_level: float) -> Dictionary:
	return {
		"outcome": "floats" if floats else "sinks",
		"displaced_volume_cm3": displaced,
		"water_level": water_level,
	}
