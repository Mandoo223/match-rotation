# Tests

- `node tests/rotation_test.js` — rotation engine rules (no duplicates, positions, 70+ minutes, 5-a-side queue, Any player).
- `python tests/smoke_test.py` — opens the app in a headless browser and runs through the main screens and actions.
- `python tests/tour_test.py` — walks the whole tutorial and checks every step is on screen, not hidden, and not covered by its card.

Before publishing a change: run both, then `python tools/bump.py` so open phones reload.
