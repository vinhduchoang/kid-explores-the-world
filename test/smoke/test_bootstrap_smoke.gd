extends GutTest

const MainScene := preload("res://scenes/main.tscn")


func test_project_name_is_configured() -> void:
	assert_eq(ProjectSettings.get_setting("application/config/name"), "Hội Đèn Lồng Nhí")


func test_main_scene_loads_and_shows_placeholder() -> void:
	assert_eq(ProjectSettings.get_setting("application/run/main_scene"), "res://scenes/main.tscn")
	var scene := MainScene.instantiate()
	add_child_autofree(scene)

	var title := scene.get_node("%TitleLabel") as Label
	assert_not_null(title, "the bootstrap scene must expose TitleLabel")
	assert_eq(title.text, "Hội Đèn Lồng Nhí — bootstrap")