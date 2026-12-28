extends RefCounted

# The test bridge is enabled only for a debug build that also carries the
# WebVerify export preset's custom feature. Release builds fail both checks.


static func enabled(is_debug_build: bool, has_verify_feature: bool) -> bool:
	return is_debug_build and has_verify_feature
