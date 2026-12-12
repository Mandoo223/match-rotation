"""Build js/app.js from the source files in src/ (in name order).

The app's code lives in src/ split by topic; the browser loads one js/app.js
so every function is available everywhere, exactly like before the split.
  python tools/build.py          # write js/app.js
  python tools/build.py --check  # fail if js/app.js is out of date (used by CI)
"""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
parts = sorted((root / "src").glob("*.js"))
out = "".join("/* ===== " + p.name + " ===== */\n" + p.read_text(encoding="utf-8").rstrip("\n") + "\n" for p in parts)
dst = root / "js" / "app.js"
if "--check" in sys.argv:
    if not dst.exists() or dst.read_text(encoding="utf-8") != out:
        print("js/app.js is out of date: run python tools/build.py"); sys.exit(1)
    print("js/app.js up to date"); sys.exit(0)
dst.write_text(out, encoding="utf-8")
print("built js/app.js from", len(parts), "files")
