extends RefCounted

class Body:
	var x := 0.0
	var y := 0.0
	var vx := 0.0
	var vy := 0.0

var bodies: Array = []

func _init(n: int, seed_value: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for index in range(n):
		var body := Body.new()
		body.x = rng.randf_range(-1.0, 1.0)
		body.y = rng.randf_range(0.5, 4.0)
		body.vx = rng.randf_range(-0.5, 0.5)
		body.vy = rng.randf_range(-0.2, 0.2)
		bodies.append(body)

func step(dt: float) -> void:
	for index in range(bodies.size()):
		var body: Body = bodies[index]
		var speed_x := body.vx * 0.999
		var speed_y := body.vy + (-9.8 - body.vy * 0.08) * dt
		body.x += speed_x * dt
		body.y += speed_y * dt
		if body.y < 0.0:
			body.y = 0.0
			speed_y = -speed_y * 0.55
		if body.x < -2.0:
			body.x = 2.0
		elif body.x > 2.0:
			body.x = -2.0
		body.vx = speed_x
		body.vy = speed_y

func checksum() -> float:
	var total := 0.0
	for index in range(bodies.size()):
		var body: Body = bodies[index]
		total += body.x * 0.31 + body.y * 0.17 + body.vx * 0.13 + body.vy * 0.07
	return total

func all_finite() -> bool:
	for index in range(bodies.size()):
		var body: Body = bodies[index]
		if not (is_finite(body.x) and is_finite(body.y) and is_finite(body.vx) and is_finite(body.vy)):
			return false
	return true
