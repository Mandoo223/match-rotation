# KoraLog

KoraLog is a web app for running casual two-team football matches. An organiser creates a match, imports both lineups from a Yalla Hagz screenshot, and the app plans fair substitution rotations so everyone gets similar minutes. During the match everyone on the link sees the same live timer, score and cards, and phones that turn on notifications get a push about a minute before each substitution, even with the app closed.

- **Live site:** served from the `main` branch on GitHub Pages.
- **Organisers:** other organisers ask for access inside the app; the owner approves each request.
- **Push notifications:** sent by the Cloudflare Worker in `push/`.

## Development
- App code lives in `src/` (split by topic). After editing run `python tools/build.py` (needs `npm ci` once) to rebuild `js/app.js` (minified, what phones load), `js/app.src.js` (readable) and `style.min.css`, then `python tools/bump.py`.
- `npm run lint` catches typos and missing names across files.
- Push to the `dev` branch: GitHub Actions runs every test (build check, lint, engine, smoke, tutorial, explore, iPhone-size visual) and only then releases to `main` (the live site).
