"""Bungkus src/lumina-ui dan font menjadi public/downloads/lumina-ui-kit.zip."""

import pathlib
import zipfile

root = pathlib.Path(__file__).resolve().parent.parent
kit = root / "src" / "lumina-ui"
font = root / "public" / "fonts" / "HYWenHei-85W.woff2"
out = root / "public" / "downloads" / "lumina-ui-kit.zip"
out.parent.mkdir(parents=True, exist_ok=True)

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(kit.rglob("*")):
        if f.is_file():
            z.write(f, pathlib.Path("lumina-ui-kit") / "src" / "lumina-ui" / f.relative_to(kit))
    z.write(kit / "README.md", "lumina-ui-kit/README.md")
    z.write(font, "lumina-ui-kit/public/fonts/HYWenHei-85W.woff2")

print(f"{out.relative_to(root)} ({out.stat().st_size // 1024} KB)")
