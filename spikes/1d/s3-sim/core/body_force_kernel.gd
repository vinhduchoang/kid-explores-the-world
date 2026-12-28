extends RefCounted

var count := 0
var px := PackedFloat64Array()
var py := PackedFloat64Array()
var vx := PackedFloat64Array()
var vy := PackedFloat64Array()

func _init(n: int, seed_value: int) -> void:
	count = n
	px.resize(n)
	py.resize(n)
	vx.resize(n)
	vy.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for index in range(n):
		px[index] = rng.randf_range(-1.0, 1.0)
		py[index] = rng.randf_range(0.5, 4.0)
		vx[index] = rng.randf_range(-0.5, 0.5)
		vy[index] = rng.randf_range(-0.2, 0.2)

func step(dt: float) -> void:
	for index in range(count):
		var x := px[index]
		var y := py[index]
		var speed_x := vx[index] * 0.999
		var speed_y := vy[index] + (-9.8 - vy[index] * 0.08) * dt
		x += speed_x * dt
		y += speed_y * dt
		if y < 0.0:
			y = 0.0
			speed_y = -speed_y * 0.55
		if x < -2.0:
			x = 2.0
		elif x > 2.0:
			x = -2.0
		px[index] = x
		py[index] = y
		vx[index] = speed_x
		vy[index] = speed_y

func checksum() -> float:
	var total := 0.0
	for index in range(count):
		total += px[index] * 0.31 + py[index] * 0.17 + vx[index] * 0.13 + vy[index] * 0.07
	return total

func all_finite() -> bool:
	for index in range(count):
		if not (is_finite(px[index]) and is_finite(py[index]) and is_finite(vx[index]) and is_finite(vy[index])):
			return false
	return true
