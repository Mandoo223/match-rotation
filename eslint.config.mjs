// Catches typos and missing names before they reach anyone's phone.
// The app is plain scripts sharing globals, so collect every top-level name
// (and window.X = ...) from all the files and let each file see them.
import globals from "globals";
import fs from "node:fs";
const FILES = ["js/boot.js", "js/rotation.js", "js/app.src.js", "js/welcome.js", "js/tour.js"];
const shared = {};
for (const f of FILES) {
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(/^(?:async\s+)?function\s+([\w$]+)/gm)) shared[m[1]] = "writable";
  for (const m of t.matchAll(/^(?:var|let|const)\s+([^;=(]+)/gm))
    for (const n of m[1].split(",")) { const k = n.trim().split(/\s/)[0]; if (/^[\w$]+$/.test(k)) shared[k] = "writable"; }
  for (const m of t.matchAll(/^\s{0,2}([\w$]+)\s*=\s*[^=]/gm)) if (/^[A-Z_][\w$]*$/.test(m[1])) shared[m[1]] = "writable";
  for (const m of t.matchAll(/window\.([\w$]+)\s*=[^=]/g)) shared[m[1]] = "writable";
}
export default [
  {
    files: FILES,
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: { ...globals.browser, ...shared, VER: "readonly", qrcode: "readonly", google: "readonly", Tesseract: "readonly" },
    },
    rules: {
      "no-undef": "error",
      "no-dupe-keys": "error",
      "no-func-assign": "error",
      "no-self-assign": "error",
      "no-dupe-else-if": "error",
      "no-unsafe-negation": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
    },
  },
];
