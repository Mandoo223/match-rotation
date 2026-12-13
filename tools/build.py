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
import subprocess
src = root / "js" / "app.src.js"   # readable, linted
dst = root / "js" / "app.js"       # minified, what phones download

def mini(text, loader):
    esb = root / "node_modules" / ".bin" / "esbuild"
    r = subprocess.run([str(esb), "--minify", "--loader=" + loader, "--target=es2017" if loader == "js" else "--target=safari13"],
                       input=text.encode("utf-8"), capture_output=True, check=True)
    return r.stdout.decode("utf-8")

css_src = (root / "style.css").read_text(encoding="utf-8")
if "--check" in sys.argv:
    ok = src.exists() and src.read_text(encoding="utf-8") == out and dst.exists() and dst.read_text(encoding="utf-8") == mini(out, "js") \
        and (root / "style.min.css").read_text(encoding="utf-8") == mini(css_src, "css")
    print("built files up to date" if ok else "built files are out of date: run python tools/build.py")
    sys.exit(0 if ok else 1)
src.write_text(out, encoding="utf-8")
dst.write_text(mini(out, "js"), encoding="utf-8")
(root / "style.min.css").write_text(mini(css_src, "css"), encoding="utf-8")
print("built js/app.js (%d KB, readable copy %d KB) and style.min.css (%d KB)" % (dst.stat().st_size // 1024, src.stat().st_size // 1024, (root / "style.min.css").stat().st_size // 1024))
