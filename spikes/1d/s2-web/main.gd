extends Control

const SCENARIO_PATH := "res://scenario.json"
const TILE_TEXTURE_COUNT := 6

var scenario: Dictionary = {}
var textures: Array[Texture2D] = []
var sprites: Array[Sprite2D] = []
var phases: PackedFloat32Array = PackedFloat32Array()
var base_y: PackedFloat32Array = PackedFloat32Array()
var speed_x: PackedFloat32Array = PackedFloat32Array()
var phase_y: PackedFloat32Array = PackedFloat32Array()
var world: Node2D
var ui_layer: CanvasLayer
var overlay: ColorRect
var overlay_label: Label
var hud: PanelContainer
var status_panel: PanelContainer
var status_label: Label
var audio: AudioStreamPlayer
var started := false
var start_screen_at_ms := 0
var started_at_ms := 0
var publish_accumulator := 0.0
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	scenario = _load_scenario()
	rng.seed = 20261228
	_build_background()
	_build_world()
	ui_layer = CanvasLayer.new()
	ui_layer.name = "UiLayer"
	ui_layer.layer = 10
	add_child(ui_layer)
	_build_hud()
	_build_overlay()
	_build_audio()
	start_screen_at_ms = Time.get_ticks_msec()
	publish_accumulator = 0.0
	_publish()

func _load_scenario() -> Dictionary:
	var text := FileAccess.get_file_as_string(SCENARIO_PATH)
	var parsed: Variant = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("S2 scenario.json is missing or invalid.")
		return {}
	return parsed

func _build_background() -> void:
	var background := ColorRect.new()
	background.color = Color("#1d2233")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	background.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(background)

func _build_world() -> void:
	world = Node2D.new()
	world.name = "World"
	add_child(world)
	var count := int(scenario.get("sprites", 300))
	var texture_count := int(scenario.get("textures", TILE_TEXTURE_COUNT))
	for index in range(texture_count):
		var texture_path := "res://assets/spark_%d.png" % index
		var loaded := load(texture_path)
		if loaded is Texture2D:
			textures.append(loaded)
		else:
			push_error("Missing S2 placeholder texture: %s" % texture_path)
	for index in range(count):
		var sprite := Sprite2D.new()
		sprite.name = "Spark%03d" % index
		if textures.is_empty():
			break
		sprite.texture = textures[index % textures.size()]
		var scale_value := 0.16 + rng.randf() * 0.24
		sprite.scale = Vector2(scale_value, scale_value)
		sprite.position = Vector2(rng.randf_range(-40.0, 1320.0), rng.randf_range(-40.0, 760.0))
		sprite.rotation = rng.randf_range(-0.35, 0.35)
		sprite.z_index = index % 7
		world.add_child(sprite)
		sprites.append(sprite)
		base_y.append(sprite.position.y)
		speed_x.append(8.0 + rng.randf() * 26.0)
		phase_y.append(rng.randf() * TAU)
		phases.append(index * 0.37)

func _build_hud() -> void:
	hud = PanelContainer.new()
	hud.name = "Hud"
	hud.position = Vector2(24, 24)
	hud.size = Vector2(460, 128)
	hud.add_theme_stylebox_override("panel", _panel_style(Color(0.09, 0.12, 0.18, 0.86)))
	ui_layer.add_child(hud)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 6)
	hud.add_child(column)
	var title := Label.new()
	title.text = "Hội Đèn Lồng Nhí — thử nghiệm S2"
	title.add_theme_font_size_override("font_size", 24)
	column.add_child(title)
	var detail := Label.new()
	detail.text = "300 đốm sáng · giao diện · âm thanh"
	detail.add_theme_font_size_override("font_size", 19)
	column.add_child(detail)

	status_panel = PanelContainer.new()
	status_panel.name = "StatusPanel"
	status_panel.position = Vector2(24, 620)
	status_panel.size = Vector2(380, 72)
	status_panel.add_theme_stylebox_override("panel", _panel_style(Color(0.09, 0.12, 0.18, 0.86)))
	ui_layer.add_child(status_panel)
	status_label = Label.new()
	status_label.text = "Đang chạy"
	status_label.add_theme_font_size_override("font_size", 22)
	status_panel.add_child(status_label)

func _build_overlay() -> void:
	overlay = ColorRect.new()
	overlay.name = "TapToStart"
	overlay.color = Color(0.07, 0.08, 0.13, 0.72)
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_layer.add_child(overlay)
	overlay_label = Label.new()
	overlay_label.text = "Chạm để bắt đầu\nThử nghiệm S2"
	overlay_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	overlay_label.add_theme_font_size_override("font_size", 52)
	overlay_label.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	overlay_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(overlay_label)

func _build_audio() -> void:
	audio = AudioStreamPlayer.new()
	audio.name = "GeneratedTone"
	audio.volume_db = -24.0
	var loaded := load("res://assets/tone.wav")
	if loaded is AudioStreamWAV:
		var stream: AudioStreamWAV = loaded.duplicate()
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = int(stream.get_length() * float(stream.mix_rate))
		audio.stream = stream
	else:
		push_error("Missing S2 placeholder audio.")
	add_child(audio)

func _panel_style(color: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.corner_radius_top_left = 12
	style.corner_radius_top_right = 12
	style.corner_radius_bottom_left = 12
	style.corner_radius_bottom_right = 12
	style.content_margin_left = 18
	style.content_margin_right = 18
	style.content_margin_top = 12
	style.content_margin_bottom = 12
	return style

func _input(event: InputEvent) -> void:
	if started:
		return
	var pressed := false
	if event is InputEventMouseButton:
		pressed = event.button_index == MOUSE_BUTTON_LEFT and event.pressed
	elif event is InputEventScreenTouch:
		pressed = event.pressed
	if pressed:
		_start()

func _start() -> void:
	if started:
		return
	started = true
	started_at_ms = Time.get_ticks_msec()
	overlay.visible = false
	status_label.text = "Đã bắt đầu"
	if audio.stream != null:
		audio.play()
	_publish()

func _process(delta: float) -> void:
	var elapsed := Time.get_ticks_msec() / 1000.0
	for index in range(sprites.size()):
		var sprite := sprites[index]
		sprite.position.x += speed_x[index] * delta
		if sprite.position.x > 1340.0:
			sprite.position.x = -60.0
		sprite.position.y = base_y[index] + sin(elapsed * 0.7 + phase_y[index]) * 14.0
		sprite.rotation = sin(elapsed * 0.4 + phases[index]) * 0.18
	publish_accumulator += delta
	if publish_accumulator >= 0.25:
		publish_accumulator = 0.0
		_publish()

func _rect_array(control: Control) -> Array:
	var rect := control.get_global_rect()
	return [rect.position.x, rect.position.y, rect.size.x, rect.size.y]

func _state() -> Dictionary:
	return {
		"scenario_version": int(scenario.get("version", 1)),
		"start_screen_ready": true,
		"started": started,
		"start_screen_at_ms": start_screen_at_ms,
		"started_at_ms": started_at_ms,
		"sprites": sprites.size(),
		"textures": textures.size(),
		"audio_streams": 1 if audio != null and audio.stream != null else 0,
		"audio_started": started and audio.playing,
		"audio_playing": audio.playing,
		"engine_fps": Engine.get_frames_per_second(),
		"draw_calls": RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME),
		"texture_mem_bytes": RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED),
		"viewport": [get_viewport_rect().size.x, get_viewport_rect().size.y],
		"overlay_rect": _rect_array(overlay),
		"hud_rect": _rect_array(hud),
		"status_rect": _rect_array(status_panel),
		"min_target_px": min(overlay.size.x, overlay.size.y),
		"frame": Engine.get_process_frames()
	}

func _publish() -> void:
	if not OS.has_feature("web"):
		return
	var payload := JSON.stringify(_state())
	var literal := JSON.stringify(payload)
	JavaScriptBridge.eval("window.__s2Update && window.__s2Update(%s)" % literal, true)
