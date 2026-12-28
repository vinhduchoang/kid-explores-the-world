extends Control

const PLACEHOLDER_TEXT := "Hội Đèn Lồng Nhí — bootstrap"
const VERIFY_FEATURE := "verify_bridge"
const VERIFY_PILOT_SCENE := "res://verification/pilot/pilot.tscn"

@onready var _title_label: Label = %TitleLabel


func _ready() -> void:
	_title_label.text = PLACEHOLDER_TEXT
	if OS.is_debug_build() and OS.has_feature("web") and OS.has_feature(VERIFY_FEATURE):
		var scene := load(VERIFY_PILOT_SCENE) as PackedScene
		if scene != null:
			add_child(scene.instantiate())
			$Background.hide()
			$Center.hide()