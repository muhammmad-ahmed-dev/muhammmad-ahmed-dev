"""Packs what elevate-film.mjs took into the files the Elevate UI card uses.

    python scripts/tools/elevate-pack.py <folder with the film>

Needs Pillow. Pictures are kept at about twice the size they have on the card.
"""
import json
import sys
from pathlib import Path

from PIL import Image

take = Path(sys.argv[1])
data = Path(__file__).resolve().parents[1] / "data"
film = json.loads((take / "film.json").read_text(encoding="utf8"))
WIDE = {"desktop": 880, "tablet": 280, "phone": 190}
QUALITY = {"desktop": 68, "tablet": 70, "phone": 66}


def load(name):
    return Image.open(take / f"{name}.png").convert("RGB")


def save(img, name, quality=None):
    path = data / f"elevate-{name}.webp"
    if quality is None:  # flat colours: a few shades without loss are smaller than any quality setting
        img.quantize(12, dither=Image.Dither.NONE).convert("RGB").save(path, "WEBP", lossless=True, method=6, quality=100)
    else:
        img.save(path, "WEBP", quality=quality, method=6)
    print(f"{path.name:28} {img.width}x{img.height} {path.stat().st_size / 1024:.1f} KB")


bad = load("bad")
save(bad.resize((1000, round(bad.height * 1000 / bad.width)), Image.LANCZOS), "bad", 86)

devices = []
for d in film["devices"]:
    name, w, h = d["name"], d["width"], d["height"]
    k = WIDE[name] / w
    # the ground, stitched from one picture per screen
    long = round(d["last"])
    page = Image.new("RGB", (w, long))
    for i, y in enumerate(d["tiles"]):
        page.paste(load(f"{name}-ground-{i}"), (0, y))
    save(page.resize((WIDE[name], round(long * k)), Image.LANCZOS), name, QUALITY[name])
    # the sign at every metre, one under the other
    x, _, sw, sh = d["signs"][31]
    size = (round(sw * k), round(sh * k))
    strip = Image.new("RGB", (size[0], size[1] * 63))
    for i in range(63):
        n = max(i, 2)  # the page shows no sign at the surface
        top = d["signs"][n][1]
        shot = load(f"{name}-sign-{n}").crop((round(x), round(top), round(x + sw), round(top) + round(sh)))
        strip.paste(shot.resize(size, Image.LANCZOS), (0, i * size[1]))
    save(strip, f"{name}-sign")
    keep = ("name", "width", "height", "line", "top", "end", "metre", "hole", "bit")
    devices.append({**{q: d[q] for q in keep}, "long": long, "sign": [round(v, 1) for v in (x, d["signs"][31][1], sw, sh)]})

devices.sort(key=lambda d: -d["width"])
out = {"score": film["score"], "good": film["good"], "issues": film["issues"], "devices": devices}
(data / "elevate.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8", newline="\n")
