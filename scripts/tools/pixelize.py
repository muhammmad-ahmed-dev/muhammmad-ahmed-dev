# Pixel grid for the hero portrait: crop, tone-map (eyes and beard get local contrast), quantize.
import sys, json, cv2, numpy as np
from PIL import Image, ImageDraw
src, maskp, out_json, out_png = sys.argv[1:5]
x0, y0, S, N, L = map(int, sys.argv[5:10]); sharp, clip = map(float, sys.argv[10:12])
img = cv2.imread(src); m = cv2.imread(maskp, 0)
img = img[y0:y0+S, x0:x0+S]; m = m[y0:y0+S, x0:x0+S]
g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
red = (((hsv[..., 0] < 8) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 140))
g = np.where(red, g * 0.62, g)
# local dodge on the eyes: lift the shadowed lids/skin, keep pupils dark
fx0, fy0, fx1, fy1 = 150 - x0, 92 - y0, 272 - x0, 168 - y0
roi = np.clip(g[fy0:fy1, fx0:fx1], 0, 255).astype(np.uint8)
loc = cv2.createCLAHE(clipLimit=3.5, tileGridSize=(4, 3)).apply(roi).astype(np.float32)
fm = np.zeros(g.shape, np.float32)
cv2.ellipse(fm, (210 - x0, 130 - y0), (40, 16), -4, 0, 360, 1, -1)
fm = cv2.GaussianBlur(fm, (0, 0), 5)
full = g.copy(); full[fy0:fy1, fx0:fx1] = loc
g = g * (1 - fm) + full * fm
# lower face: lift the beard/mustache so lips and cheeks keep their shape instead of going black
BEARD = float(sys.argv[12]) if len(sys.argv) > 12 else 0.55
lift = 255 * (np.clip(g, 0, 255) / 255) ** BEARD
lift = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(6, 6)).apply(lift.astype(np.uint8)).astype(np.float32)
bm = np.zeros(g.shape, np.float32)
cv2.ellipse(bm, (224 - x0, 186 - y0), (50, 36), 0, 0, 360, 1, -1)
bm = cv2.GaussianBlur(bm, (0, 0), 7)
g = g * (1 - bm) + lift * bm
g = cv2.createCLAHE(clipLimit=clip, tileGridSize=(8, 8)).apply(np.clip(g, 0, 255).astype(np.uint8)).astype(np.float32)
if sharp:
    g = np.clip(g + sharp * (g - cv2.GaussianBlur(g, (0, 0), 2.5)), 0, 255)
yy = np.mgrid[0:S, 0:S][0]
g = g * np.clip(1.3 - (yy / S) * 0.8, 0.45, 1)
small = cv2.resize(g, (N, N), interpolation=cv2.INTER_AREA)
cov = cv2.resize(m, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
inside = cov > 0.5
v = small[inside]; lo, hi = np.percentile(v, 2), np.percentile(v, 99.5)
t = np.clip((small - lo) / (hi - lo), 0, 1)
lev = np.where(inside, 1 + np.minimum(L - 1, (t * L).astype(int)), 0)
json.dump({"n": N, "levels": L, "rows": ["".join(str(c) for c in r) for r in lev]}, open(out_json, "w"))
ramp = ["#320b0f", "#4d1016", "#6e141c", "#931a24", "#bb202c", "#e02b37", "#ff4f59", "#ff8f94"][-L:]
cell = max(4, 480 // N)
im = Image.new("RGB", (N * cell, N * cell), "#0b0b0d"); d = ImageDraw.Draw(im)
for y in range(N):
    for x in range(N):
        if lev[y, x]:
            d.rectangle([x*cell, y*cell, x*cell+cell-2, y*cell+cell-2], fill=ramp[lev[y, x]-1])
im.save(out_png); print(out_png, "lit", int(inside.sum()))
