# photo + mask -> scripts/data/portrait.json: engraved lines whose thickness follows the light.
#   python engrave.py photo.jpg mask.png portrait.json
# The crop, head centre, neck and lip positions are tuned for the current 460px profile photo.
import json, os, sys
import cv2, numpy as np
CX, CY, CW, CH = 75, 40, 305, 225      # crop in the 460px photo
S = 2.0                                # photo px -> card units
PITCH = 3.0                             # distance between lines, card units
PHOTO, MASK, OUT = sys.argv[1:4]
img = cv2.imread(PHOTO); mask = cv2.imread(MASK, 0)
K = 4
big = cv2.resize(img, None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4)
big = cv2.bilateralFilter(big, 9, 18, 9)
m = cv2.GaussianBlur(cv2.resize(mask, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC), (0, 0), 5); m = np.clip((m.astype(float) - 105) / 60, 0, 1)
lab = cv2.cvtColor(big, cv2.COLOR_BGR2LAB); L = lab[..., 0]
cl = cv2.createCLAHE(1.7, (10, 10)).apply(L).astype(float) / 255
L = L.astype(float) / 255
b, g, r = [big[..., i].astype(float) / 255 for i in range(3)]
red = np.clip((r - g - .30) / .18, 0, 1) * np.clip((.42 - g) / .12, 0, 1)
yy, xx = np.mgrid[0:big.shape[0], 0:big.shape[1]] / K
red *= np.clip((yy - 205) / 6, 0, 1)                    # shirt only, never the lips
red = cv2.GaussianBlur(cv2.morphologyEx(red, cv2.MORPH_CLOSE, np.ones((13, 13))), (0, 0), 2.5)
gb = .62 * g + .38 * b
gc = cv2.createCLAHE(1.6, (8, 8)).apply((gb * 255).astype(np.uint8)).astype(float) / 255
base = .72 * gb + .28 * gc
bl = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
tone = base + .9 * (base - bl(base, 5)) + .55 * (base - bl(base, 16)) + .25 * (base - bl(base, 60))
def curve(v, pts): return np.interp(v, [p[0] for p in pts], [p[1] for p in pts])
skin = curve(tone, [(-.2, 0), (.02, .015), (.10, .07), (.22, .20), (.38, .36), (.52, .52), (.66, .72), (.80, .90), (.95, 1)])
# hair is drawn by strokes that follow it, not by rows
HAIR = np.array([(158, 92), (163, 82), (180, 64), (196, 55), (215, 48), (262, 48), (290, 62), (299, 82), (310, 110), (306, 140), (296, 172), (286, 178), (288, 162), (297, 146), (296, 132), (289, 126), (280, 128), (273, 140), (267, 146), (262, 134), (256, 116), (246, 105), (233, 95), (219, 91), (206, 97), (192, 107), (181, 117), (176, 108), (168, 99)], np.float32)
hm = np.zeros(L.shape, np.uint8); cv2.fillPoly(hm, [(HAIR * K).astype(np.int32)], 255)
pm = bl(hm.astype(float) / 255, 5); hm = pm * np.clip((.34 - L) / .12, 0, 1)
skin = skin * (1 - np.clip(pm * 1.8, 0, 1) * np.clip((.62 - L) / .10, 0, 1))
# which way the hair runs: the direction with the least change in brightness
gx, gy = cv2.Sobel(L, cv2.CV_64F, 1, 0, ksize=5), cv2.Sobel(L, cv2.CV_64F, 0, 1, ksize=5)
jw = hm + 1e-4
jx, jy, jj = (bl(v * jw, 13) for v in (gx * gx, gy * gy, gx * gy))
ang = .5 * np.arctan2(2 * jj, jx - jy) + np.pi / 2
shine = L - bl(L, 14); shine = np.clip(shine / np.percentile(shine[hm > .5], 97), 0, 1.25)
# lips are as bright as the skin in the photo: set them back a little and draw the line between them
ell = lambda cx, cy, rx, ry, rot=0: np.exp(-((((xx - cx) + rot * (yy - cy)) / rx) ** 4 + ((yy - cy - .02 * (xx - cx)) / ry) ** 4))
skin = skin * (1 - .42 * ell(204, 180.6, 16, 4.2)) * (1 - .30 * ell(202, 173.6, 12, 2.4))
skin = skin * (1 - .85 * ell(205, 176.6, 17, 1.15))
lum = .5 * r + .5 * L
shirt = curve(bl(lum, 2) + 2.2 * (bl(lum, 2) - bl(lum, 22)), [(0, .05), (.15, .10), (.35, .30), (.5, .52), (.62, .72), (.8, .95), (1, 1)])
def samp(a, x, y):
    return cv2.remap(a.astype(np.float32), (x * K).astype(np.float32), (y * K).astype(np.float32), cv2.INTER_LINEAR)[0]
# depth, for a small head turn: a soft dome for the head, a flatter one for the body
def depth(sx, sy):
    hx, hy = (sx - 236) / 80, (sy - 128) / 104
    head = np.clip(1 - hx ** 2 - hy ** 2, 0, None)
    head = 78 * head ** .9 + 15 * np.exp(-(((sx - 192) / 15) ** 2 + ((sy - 150) / 15) ** 2)) + 6 * np.exp(-(((sx - 205) / 16) ** 2 + ((sy - 196) / 16) ** 2))
    k = np.clip((226 - sy) / 26, 0, 1); k = k * k * (3 - 2 * k)
    body = 26 * np.clip(1 - ((sx - 232) / 150) ** 2, 0, None)
    return head * k + body * (1 - k)
A0, A1 = np.radians(-3.0), np.radians(9.5)
W, H = CW * S, CH * S
xs = np.arange(0, W + .1, 1.0)
def rdp(cols, tol):
    n = len(cols[0]); keep = {0, n - 1}; st = [(0, n - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        q = np.arange(a, b + 1); w = (q - a) / (b - a); e = 0
        for c, tl in zip(cols, tol): e = np.maximum(e, np.abs(c[a:b + 1] - (c[a] + (c[b] - c[a]) * w)) / tl)
        k = int(e.argmax())
        if e[k] > 1: keep.add(a + k); st += [(a, a + k), (a + k, b)]
    return sorted(keep)
QX, QY = 10, 20
def path(idx, x, y, t):
    P = [(x[q], y[q] - t[q] / 2) for q in idx] + [(x[q], y[q] + t[q] / 2) for q in idx[::-1]]
    I = [(round(a * QX), round(b * QY)) for a, b in P]; s = f'M{I[0][0]} {I[0][1]}l'; first = True
    for (a, b), (c, d) in zip(I, I[1:]):
        for v in (c - a, d - b): s += ('' if first or v < 0 else ' ') + str(v); first = False
    return s + 'z'
rows = []; y = 0; npts = 0
while y <= H + 3:
    sx = CX + xs / S
    u = np.clip(1 - ((sx - 230) / 84) ** 2, 0, None)
    lift = 7.0 * u * np.clip((196 - (CY + y / S)) / 60 + .3, -1, 1)
    yl = y - lift; sy = CY + yl / S
    sk, sh, rd, mk = (samp(a, sx[None], sy[None]) for a in (skin, shirt, red, m))
    z = depth(sx, sy); X = [xs + S * (z * np.sin(a) - (sx - 236) * (1 - np.cos(a)) * (z / 80)) for a in (A0, A1)]
    rec = {'y': round(float(y), 1)}
    for k, t in (('w', PITCH * .80 * sk * mk * (1 - rd)), ('r', PITCH * (.05 + .80 * sh) * mk * rd)):
        on = t > .13; A = B = ''; i = 0
        while i < len(xs):
            if not on[i]: i += 1; continue
            j = i
            while j + 1 < len(xs) and on[j + 1]: j += 1
            if j - i >= 2:
                idx = [i + q for q in rdp([t[i:j + 1], yl[i:j + 1], (X[1] - X[0])[i:j + 1]], [.17, .3, .5])]
                npts += len(idx) * 2; A += path(idx, X[0], yl, t); B += path(idx, X[1], yl, t)
            i = j + 1
        if A: rec[k] = [A, B]
    if len(rec) > 1: rows.append(rec)
    y += PITCH
# strokes along the hair, wide where it shines; they taper at both ends
rnd = np.random.default_rng(7)
at = lambda a, x, y: float(a[int(np.clip(y * K, 0, a.shape[0] - 1)), int(np.clip(x * K, 0, a.shape[1] - 1))])
taken = np.zeros((int(CH * S) + 80, int(CW * S) + 80), np.uint8)
seeds = [(x + rnd.uniform(-.7, .7), y + rnd.uniform(-.7, .7)) for y in np.arange(46, 180, 1.5) for x in np.arange(156, 312, 1.5)]
seeds = sorted((s for s in seeds if at(hm, *s) > .55), key=lambda s: -at(shine, *s))
hair_rows = []
for sx0, sy0 in seeds:
    cx0, cy0 = (sx0 - CX) * S, (sy0 - CY) * S
    if taken[int(cy0), int(cx0)]: continue
    line = [(sx0, sy0)]
    for sgn in (1, -1):
        x, y0, d = sx0, sy0, None; part = []
        for _ in range(int(rnd.integers(14, 30))):
            a = at(ang, x, y0); v = np.array([np.cos(a), np.sin(a)]) * sgn
            if d is not None and v @ d < 0: v = -v
            d = v; x, y0 = x + v[0] * 1.1, y0 + v[1] * 1.1
            if at(hm, x, y0) < .30 or taken[int(np.clip((y0 - CY) * S, 0, taken.shape[0] - 1)), int((x - CX) * S)]: break
            part.append((x, y0))
        line = line + part if sgn > 0 else part[::-1] + line
    if len(line) < 8: continue
    q = np.array(line); n = len(q); ker3 = np.array([1, 2, 3, 2, 1]) / 9
    q = np.stack([np.convolve(np.r_[[q[0, c]] * 2, q[:, c], [q[-1, c]] * 2], ker3, 'valid') for c in (0, 1)], 1)
    glow = np.convolve(np.r_[[0] * 3, [at(shine, *w) for w in q], [0] * 3], np.ones(7) / 7, 'valid')
    taper = np.sin(np.linspace(.12, np.pi - .12, n)) ** .7
    wd = (.42 + 2.1 * glow) * taper
    c2 = (q - [CX, CY]) * S
    for w in c2: cv2.circle(taken, (int(w[0]), int(w[1])), 2, 1, -1)
    g2 = np.gradient(c2, axis=0); nn = np.stack([-g2[:, 1], g2[:, 0]], 1); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-6
    zz = depth(q[:, 0], q[:, 1]); idx = rdp([c2[:, 0], c2[:, 1], wd], [.45, .45, .25]); two = []
    for a in (A0, A1):
        X2 = c2[:, 0] + S * (zz * np.sin(a) - (q[:, 0] - 236) * (1 - np.cos(a)) * (zz / 80))
        P = [(X2[i] + nn[i, 0] * wd[i] / 2, c2[i, 1] + nn[i, 1] * wd[i] / 2) for i in idx] + [(X2[i] - nn[i, 0] * wd[i] / 2, c2[i, 1] - nn[i, 1] * wd[i] / 2) for i in idx[::-1]]
        I = [(round(u * QX), round(v * QY)) for u, v in P]; s = f'M{I[0][0]} {I[0][1]}l'; first = True
        for (e, f0), (g0, h0) in zip(I, I[1:]):
            for v in (g0 - e, h0 - f0): s += ('' if first or v < 0 else ' ') + str(v); first = False
        two.append(s + 'z')
    hair_rows.append((c2[:, 1].min(), two)); npts += len(idx) * 2
hair_rows.sort(key=lambda r: r[0]); bands = {}
for y0, two in hair_rows: b = bands.setdefault(int(y0 // 12), ['', '']); b[0] += two[0]; b[1] += two[1]
hair = [{'y': k * 12, 'd': v} for k, v in sorted(bands.items())]
print(len(hair_rows), 'hair strokes')
# the outline that hides whatever stands behind the head
mm = (m > .35).astype(np.uint8) * 255
mm[hm > .25] = 255
mm[:92 * K] = cv2.morphologyEx(mm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (75, 75)))[:92 * K]   # a dip in the mask
c = max(cv2.findContours(mm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0, :].astype(float) / K
n = len(c); ker = np.hanning(41); ker /= ker.sum()
c = np.stack([np.convolve(np.r_[c[-20:, q], c[:, q], c[:20, q]], ker, 'valid') for q in (0, 1)], 1)
c = cv2.approxPolyDP(((c - [CX, CY]) * S).astype(np.float32)[:, None], .35, True)[:, 0]
sil = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in c) + 'Z'
json.dump({'w': W, 'h': H, 'pitch': PITCH, 'q': [1 / QX, 1 / QY], 'rows': rows, 'hair': hair, 'outline': sil}, open(OUT, 'w'), separators=(',', ':'))
print(len(rows), 'rows', npts, 'points', os.path.getsize(OUT) // 1024, 'KB', W, H)
