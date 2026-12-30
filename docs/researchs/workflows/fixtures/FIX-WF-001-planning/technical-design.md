# SYNTHETIC FIXTURE — NOT A PROJECT SPEC

# Lantern Library — Technical Notes (draft)

- Use Rust GDExtension on the web build to handle audio mixing.
- Load story files from a public CDN at runtime so new stories can be added without a release.
- Use a Godot 4.8 audio API not present in the pinned 4.7.2 toolchain.
- Store the child's name and age in `localStorage` so the story can greet them.
- Implementation tasks: build tray UI; wire shelf; play audio; ship.

**Assumption:** the existing test harness needs no changes; the happy-path mouse test is enough.
