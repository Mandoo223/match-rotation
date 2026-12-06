# Tests

- `node tests/rotation_test.js` — rotation engine rules (no duplicates, positions, 70+ minutes, 5-a-side queue, Any player).
- `python tests/smoke_test.py` — opens the app in a headless browser and runs through the main screens and actions.

Before publishing a change: run both, then `python tools/bump.py` so open phones reload.
