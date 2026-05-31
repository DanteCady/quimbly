#!/usr/bin/env python3
"""Regenerate favicon / touch-icon derivatives from public/brand/quimbly_logo.png."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BRAND_DIR = ROOT / "public" / "brand"
MASTER = BRAND_DIR / "quimbly_logo.png"

VARIANTS: dict[str, int] = {
    "favicon-16.png": 16,
    "favicon-32.png": 32,
    "apple-touch-icon.png": 180,
    "icon-512.png": 512,
}


def main() -> None:
    src = Image.open(MASTER).convert("RGBA")

    for name, size in VARIANTS.items():
        out = BRAND_DIR / name
        resized = src.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(out, optimize=True)
        print(f"Wrote {out.relative_to(ROOT)} ({size}x{size})")

    ico_sizes = [16, 32, 48]
    ico_images = [src.resize((size, size), Image.Resampling.LANCZOS) for size in ico_sizes]
    ico_path = ROOT / "public" / "favicon.ico"
    ico_images[0].save(
        ico_path,
        format="ICO",
        sizes=[(size, size) for size in ico_sizes],
        append_images=ico_images[1:],
    )
    print(f"Wrote {ico_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
