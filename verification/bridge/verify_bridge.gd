extends Node

# Debug-only, read-only semantic state bridge for the S0b pilot.
# Godot publishes a fixed-key JSON state string; JavaScript may request a
# refresh. It exposes no commands, free text, persistence, analytics, or
# network behavior.

const BridgePolicy := preload("res://verification/bridge/bridge_policy.gd")

var _provider: Callable
var _refresh_callback: Variant
var _handle: Variant
var _installed := false


func install(snapshot_provider: Callable) -> bool:
	if not BridgePolicy.enabled(OS.is_debug_build(), OS.has_feature("verify_bridge")):
		return false
	if not OS.has_feature("web"):
		return false
	if _installed:
		return true
	_provider = snapshot_provider
	_refresh_callback = JavaScriptBridge.create_callback(_on_refresh)
	var window: Variant = JavaScriptBridge.get_interface("window")
	_handle = JavaScriptBridge.create_object("Object")
	if window == null or _handle == null:
		return false
	_handle.version = 1
	_handle.state = JSON.stringify(_provider.call())
	_handle.refresh = _refresh_callback
	window.__lanternVerify = _handle
	_installed = true
	return true


func publish(payload: Dictionary) -> void:
	if _installed and _handle != null:
		_handle.state = JSON.stringify(payload)


func _on_refresh(_args: Array) -> void:
	if _provider.is_valid():
		publish(_provider.call())
