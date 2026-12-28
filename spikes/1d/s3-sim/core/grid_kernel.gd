extends RefCounted

var size := 0
var current := PackedFloat64Array()
var next := PackedFloat64Array()

func _init(n: int, seed_value: int) -> void:
	size = n
	current.resize(n * n)
	next.resize(n * n)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for index in range(n * n):
		current[index] = rng.randf()

func step(dt: float) -> void:
	var n := size
	var rate := dt * 0.25
	for y in range(n):
		var row_above: int = maxi(0, y - 1) * n
		var row: int = y * n
		var row_below: int = mini(n - 1, y + 1) * n
		for x in range(n):
			var left: int = maxi(0, x - 1)
			var right: int = mini(n - 1, x + 1)
			var center: float = current[row + x]
			var neighbours: float = current[row + left] + current[row + right] + current[row_above + x] + current[row_below + x]
			next[row + x] = center + (neighbours - 4.0 * center) * rate
	current = next

func checksum() -> float:
	var total := 0.0
	for index in range(current.size()):
		total += current[index] * (0.01 + float(index % 7) * 0.001)
	return total

func all_finite() -> bool:
	for index in range(current.size()):
		if not is_finite(current[index]):
			return false
	return true
