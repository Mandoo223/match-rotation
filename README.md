
## Development
- App code lives in `src/` (split by topic). After editing run `python tools/build.py` (needs `npm ci` once) to rebuild `js/app.js` (minified, what phones load), `js/app.src.js` (readable) and `style.min.css`, then `python tools/bump.py`.
- `npm run lint` catches typos and missing names across files.
- Push to the `dev` branch: GitHub Actions runs every test (build check, lint, engine, smoke, tutorial, explore, iPhone-size visual) and only then releases to `main` (the live site).
