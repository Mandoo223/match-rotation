"""Bump the app version so every open phone reloads the new code.

Usage:  python tools/bump.py
Updates VER and the ?v= cache-busting numbers in index.html.
"""
import pathlib
import re

page = pathlib.Path(__file__).resolve().parent.parent / "index.html"
html = page.read_text(encoding="utf-8")
old = int(re.search(r'var VER="(\d+)"', html).group(1))
new = old + 1
html = html.replace(f'var VER="{old}"', f'var VER="{new}"')
html = re.sub(r"\?v=\d+", f"?v={new}", html)
page.write_text(html, encoding="utf-8")
print(f"version {old} -> {new}")
