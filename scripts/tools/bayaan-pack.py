# Packs the film of bayaan-film.mjs for the card: the pictures in which something moves on one see-through sheet
# (data/bayaan-signer.webp), their times and the lines of the finger tips (data/bayaan.json).
#   python scripts/tools/bayaan-pack.py <film folder>
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC, DATA = Path(sys.argv[1]), Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).parents[1] / 'data')
CUT, DPR = 359, 1.1  # the counter hides everything below; pixels of the sheet per unit
EDGE = 256  # a line begins and ends where the hand passes the edge of the counter

film = json.loads((SRC / 'film.json').read_text())
parts, k = film['parts'], film['dpr']
with ThreadPoolExecutor(6) as ex:
    load = lambda f: Image.open(f).convert('RGBA')
    F = {p: list(ex.map(load, [SRC / f'{p}_{i:03d}.png' for i in range(parts[p]['n'])])) for p in parts}

# the box that holds every picture
seen = [m.crop((0, 0, m.width, round(CUT * k))).getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox() for p in F for m in F[p]]
X, Y = int(min(b[0] for b in seen) / k) - 2, int(min(b[1] for b in seen) / k) - 9
W, H = int(np.ceil(max(b[2] for b in seen) / k)) + 2 - X, CUT - Y


def choose(p, n):
    """n pictures, close together where a lot moves."""
    size = F[p][0].width // 5, int(CUT * k) // 5
    small = [np.asarray(m.crop((0, 0, m.width, round(CUT * k))).resize(size, Image.BILINEAR), 'f4') for m in F[p]]
    small = [a[..., :3] * (a[..., 3:] / 255) for a in small]
    d = np.array([0] + [np.sqrt(np.square(a - b).mean()) for a, b in zip(small[1:], small)])
    d = np.minimum(d, np.percentile(d, 92))
    c = np.cumsum(d + d.max() * 0.08)
    return sorted({int(np.argmin(abs(c / c[-1] - t))) for t in np.linspace(0, 1, n)})


pick = {'wave': choose('wave', 14), 'say': choose('say', 52)[1:], 'look': [4, 8, 11, 14, 17, 21, 26, 28, 29], 'rest': [3, 4]}
frames = [(p, i) for p in pick for i in pick[p]]
fw, fh, cols = round(W * DPR), round(H * DPR), 10
rows = -(-len(frames) // cols)
sheet = Image.new('RGBA', (cols * fw, rows * fh))
for n, (p, i) in enumerate(frames):
    x, y = round(X * k), round(Y * k)
    sheet.paste(F[p][i].crop((x, y, x + round(W * k), y + round(H * k))).resize((fw, fh), Image.LANCZOS), (n % cols * fw, n // cols * fh))

# the cloth of the jacket is fine noise that costs half of the bytes: it gets calm, face and hands stay sharp
a = np.asarray(sheet).astype('f4')
skin = np.clip((a[..., :3] @ np.array([0.3, 0.59, 0.11], 'f4') - 88) / 22, 0, 1)
skin = Image.fromarray((skin * 255).astype('u1')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))
skin = np.asarray(skin).astype('f4')[..., None] / 255
soft = np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1)
soft = np.stack([np.asarray(Image.fromarray(soft[..., c].astype('u1')).filter(ImageFilter.GaussianBlur(1.1))) for c in range(4)], -1).astype('f4')
soft[..., :3] /= np.maximum(soft[..., 3:] / 255, 0.02)
a[..., :3] = np.where(a[..., 3:] > 200, a[..., :3] * skin + soft[..., :3] * (1 - skin), a[..., :3])
a[..., 3] = np.round(a[..., 3] / 255 * 8) / 8 * 255  # eight steps are enough for the edges
a = np.clip(a, 0, 255).astype('u1')
a[a[..., 3] == 0] = 0
Image.fromarray(a).save(DATA / 'bayaan-signer.webp', 'WEBP', quality=43, alpha_quality=100, method=5)


def line(side, start, end):
    """The way of a finger tip while it is above the counter: its longest stretch."""
    t = [[i / 30, q[side][0] - X, q[side][1] - Y] for i, q in enumerate(parts['say']['pts']) if start <= i / 30 <= end]
    t = np.array(t)
    if np.ptp(t[:, 1:], 0).max() < 24:
        return None  # this hand rests
    w = np.array([1, 2, 3, 2, 1]) / 9
    for c in (1, 2):
        t[:, c] = np.convolve(np.pad(t[:, c], 2, mode='edge'), w, 'valid')
    runs = np.split(t, np.flatnonzero(np.diff(t[:, 2] <= EDGE)) + 1)
    best = max((r for r in runs if r[0, 2] <= EDGE), key=len)
    return [[round(float(q[0]), 2), round(float(q[1]), 1), round(float(q[2]), 1)] for q in best]


ink = []
for word, start, end in parts['say']['marks']:
    hands = {s: line(j, start, end) for j, s in enumerate('RL')}
    ink.append({'word': word, **{s: t for s, t in hands.items() if t}})

out = DATA / 'bayaan.json'
old = json.loads(out.read_text(encoding='utf-8')) if out.exists() else {}  # keeps the Urdu outlines
first = {p: frames.index((p, pick[p][0])) for p in pick}
times = {p: [round(i / 30, 2) for i in pick[p]] for p in pick}
new = {'box': [W, H], 'cols': cols, 'rows': rows, 'first': first, 'times': times, 'ink': ink, 'urdu': old.get('urdu')}
out.write_text(json.dumps(new, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(frames), 'pictures', (fw, fh), sheet.size, (DATA / 'bayaan-signer.webp').stat().st_size // 1024, 'KB')
