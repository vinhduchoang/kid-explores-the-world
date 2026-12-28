extends Control

const SAVE_KEY := "s4-save-v1"
const USER_SAVE_PATH := "user://s4-save-v1.json"

var backend := "localstorage"
var injected_fault := ""
var counter := 0
var save_status := "new"
var save_detail := ""
var loaded_status := "new"
var app_ready := false
var button: Button
var count_label: Label
var status_label: Label
var backend_label: Label
var publish_accumulator := 0.0

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	backend = _js_call_string("window.__s4Bridge ? window.__s4Bridge.backend() : 'localstorage'", "localstorage")
	injected_fault = _js_call_string("window.__s4Bridge ? window.__s4Bridge.fault() : ''", "")
	_build_ui()
	_load_state()
	app_ready = true
	_publish()

func _build_ui() -> void:
	var background := ColorRect.new()
	background.color = Color("#2a2233")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(background)

	button = Button.new()
	button.name = "IncrementButton"
	button.set_anchors_preset(Control.PRESET_CENTER)
	button.offset_left = -260
	button.offset_top = -120
	button.offset_right = 260
	button.offset_bottom = 120
	button.add_theme_font_size_override("font_size", 54)
	add_child(button)
	button.pressed.connect(_on_increment)

	count_label = Label.new()
	count_label.name = "CounterLabel"
	count_label.position = Vector2(40, 40)
	count_label.add_theme_font_size_override("font_size", 34)
	add_child(count_label)

	status_label = Label.new()
	status_label.name = "SaveStatusLabel"
	status_label.position = Vector2(40, 100)
	status_label.add_theme_font_size_override("font_size", 26)
	add_child(status_label)

	backend_label = Label.new()
	backend_label.name = "BackendLabel"
	backend_label.position = Vector2(40, 150)
	backend_label.add_theme_font_size_override("font_size", 22)
	add_child(backend_label)

func _js_call_string(code: String, fallback: String) -> String:
	if not OS.has_feature("web"):
		return fallback
	var value: Variant = JavaScriptBridge.eval(code, true)
	return str(value) if value != null else fallback

func _json_result(raw: String) -> Dictionary:
	var parsed: Variant = JSON.parse_string(raw)
	if typeof(parsed) != TYPE_DICTIONARY:
		return {"ok": false, "value": null, "error": "invalid bridge response"}
	return parsed

func _load_state() -> void:
	var raw := ""
	if backend == "userfs":
		if FileAccess.file_exists(USER_SAVE_PATH):
			raw = FileAccess.get_file_as_string(USER_SAVE_PATH)
			loaded_status = "loaded_file" if raw != "" else "empty_file"
		else:
			loaded_status = "absent"
	else:
		var response := _json_result(_js_call_string("window.__s4Bridge.storageGet('%s')" % SAVE_KEY, '{"ok":false,"error":"not web"}'))
		if not response.ok:
			loaded_status = "storage_error"
			save_detail = str(response.get("error", "storage error"))
		elif response.value == null:
			loaded_status = "absent"
		else:
			raw = str(response.value)
			loaded_status = "loaded_storage"
	if raw == "":
		counter = 0
		save_status = "new"
		_update_text()
		return
	var parsed: Variant = JSON.parse_string(raw)
	if typeof(parsed) != TYPE_DICTIONARY or not (typeof(parsed.get("counter")) in [TYPE_INT, TYPE_FLOAT]):
		counter = 0
		save_status = "reset_invalid"
		save_detail = "saved payload was invalid; reset to zero"
	else:
		counter = int(parsed.counter)
		save_status = "saved_restored"
	_update_text()

func _on_increment() -> void:
	counter += 1
	save_status = "saving"
	_update_text()
	_publish()
	_save_state()

func _save_state() -> void:
	var payload := JSON.stringify({"version": 1, "counter": counter})
	if backend == "userfs":
		_save_userfs(payload)
	else:
		_save_localstorage(payload)
	_update_text()
	_publish()

func _save_localstorage(payload: String) -> void:
	var code := "window.__s4Bridge.storageSet('%s', %s)" % [SAVE_KEY, _js_string_literal(payload)]
	var response := _json_result(_js_call_string(code, '{"ok":false,"error":"not web"}'))
	if response.ok:
		save_status = "saved"
		save_detail = "localStorage setItem plus read-back"
	else:
		save_status = "not_saved"
		save_detail = str(response.get("error", "localStorage rejected write"))

func _js_string_literal(value: String) -> String:
	return JSON.stringify(value)

func _save_userfs(payload: String) -> void:
	if injected_fault == "deny-userfs-write":
		save_status = "not_saved"
		save_detail = "injected user:// write failure (spike-only fault path)"
		return
	var file := FileAccess.open(USER_SAVE_PATH, FileAccess.WRITE)
	if file == null:
		save_status = "not_saved"
		save_detail = "could not open user:// save file"
		return
	file.store_string(payload)
	file.flush()
	file.close()
	var readback := FileAccess.get_file_as_string(USER_SAVE_PATH)
	if readback == payload:
		save_status = "saved_pending_sync"
		save_detail = "user:// file closed and read back; browser storage sync is not confirmed until reload"
	else:
		save_status = "not_saved"
		save_detail = "user:// read-back mismatch"

func _update_text() -> void:
	if button == null:
		return
	button.text = "+1  (%d)" % counter
	count_label.text = "Bộ đếm: %d" % counter
	status_label.text = "Trạng thái lưu: %s" % save_status
	backend_label.text = "Backend: %s · %s" % [backend, save_detail]

func _state() -> Dictionary:
	return {
		"ready": app_ready,
		"backend": backend,
		"counter": counter,
		"save_status": save_status,
		"save_detail": save_detail,
		"loaded_status": loaded_status,
		"confirmation": "localStorage setItem + read-back" if backend == "localstorage" else "user:// file close + read-back",
		"button_rect": [button.get_global_rect().position.x, button.get_global_rect().position.y, button.get_global_rect().size.x, button.get_global_rect().size.y]
	}

func _publish() -> void:
	if not OS.has_feature("web"):
		return
	var payload := JSON.stringify(_state())
	var literal := JSON.stringify(payload)
	JavaScriptBridge.eval("window.__s4Update && window.__s4Update(%s); window.__s4Persist = window.__s4Bridge.persist;" % literal, true)

func _process(delta: float) -> void:
	publish_accumulator += delta
	if publish_accumulator >= 0.5 and app_ready:
		publish_accumulator = 0.0
		_publish()
