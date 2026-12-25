extends Control

const PLACEHOLDER_TEXT := "Hội Đèn Lồng Nhí — bootstrap"

@onready var _title_label: Label = %TitleLabel


func _ready() -> void:
	_title_label.text = PLACEHOLDER_TEXT