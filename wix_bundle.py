"""Zip site files for the Wix headless deploy, pointing local images at their Wix Media copies.

Wix hosts the site's photos in Wix Media, not under assets/, so index.html must
reference the wixstatic URLs listed in wix-media.json. Usage:
    python3 wix_bundle.py OUT.zip index.html styles.css letters.js ...
"""
import json
import pathlib
import sys
import zipfile

ROOT = pathlib.Path(__file__).parent
TEXT_SUFFIXES = {".html", ".css", ".js", ".json"}


def rewrite(text: str, media: dict[str, str]) -> str:
    for local, remote in media.items():
        text = text.replace(f'"{local}"', f'"{remote}"').replace(f"'{local}'", f"'{remote}'")
    return text


def main(out: str, paths: list[str]) -> None:
    media = json.loads((ROOT / "wix-media.json").read_text())
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as bundle:
        for rel in paths:
            path = ROOT / rel
            if path.suffix not in TEXT_SUFFIXES:
                raise SystemExit(f"Upload {rel} to Wix Media instead and add it to wix-media.json")
            text = rewrite(path.read_text(), media)
            leftover = [local for local in media if local in text]
            if leftover:
                raise SystemExit(f"{rel} still references {leftover}")
            bundle.writestr(rel, text)
    print(f"{out}: {len(paths)} files")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2:])
