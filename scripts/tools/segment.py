# Separates the person from the background with GrabCut. The seed boxes fit the current photo.
import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src)
h, w = img.shape[:2]
mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
# probable foreground: head + torso area
cv2.ellipse(mask, (232, 150), (78, 105), 0, 0, 360, cv2.GC_PR_FGD, -1)
cv2.rectangle(mask, (80, 215), (400, 460), cv2.GC_PR_FGD, -1)
# sure foreground: face, beard, shirt core
cv2.ellipse(mask, (228, 160), (38, 50), 0, 0, 360, cv2.GC_FGD, -1)
cv2.rectangle(mask, (150, 260), (330, 460), cv2.GC_FGD, -1)
cv2.ellipse(mask, (235, 85), (50, 22), 0, 0, 360, cv2.GC_FGD, -1)   # hair top
# sure background: corners, right/left of head above shoulders
cv2.rectangle(mask, (0, 0), (150, 200), cv2.GC_BGD, -1)
cv2.rectangle(mask, (320, 0), (460, 195), cv2.GC_BGD, -1)
cv2.rectangle(mask, (0, 0), (460, 38), cv2.GC_BGD, -1)
cv2.rectangle(mask, (0, 380), (70, 460), cv2.GC_BGD, -1)
cv2.rectangle(mask, (410, 390), (460, 460), cv2.GC_BGD, -1)
bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
# keep largest component
n, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
big = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
fg = np.where(lab == big, 255, 0).astype(np.uint8)
cv2.imwrite(out, fg)
vis = img.copy(); vis[fg == 0] = (vis[fg == 0] * 0.15).astype(np.uint8)
cv2.imwrite(out.replace('.png', '_vis.png'), vis)
print('fg ratio', (fg > 0).mean())
