"""Cuts the V2 sprites and empty frames out of Yiso's mother paintings.

    python3 tools/v2-art.py <folder with the nine PNGs> <preview folder>

Needs numpy, scipy, pillow and opencv-python-headless. Coordinates are in a 760-wide space.
Letters are painted out of every frame: all text in the game is live text.
Writes art/v2/*.webp (used by the page) and src/v2/art.js (the battle sprites as one data URI,
because WebGL refuses pictures loaded from file:// and the game must open with a double click).
"""
import sys, os, glob, json, base64, io
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# by the start of each file's own name (a prefix may have been added to it when it was uploaded)
NAMES = dict(cracker='FD2D7368', talent='5CF8EB08', levelup='07FF7C78', horde='60FFD8F2', select='9616D675', fusion='C0C696CF', fire='4A873B9E', dragon='8AE79755', boss='5C4C127C')
K = 941 / 760
pic = {n: np.array(Image.open(glob.glob(f'{SRC}/*{v}*')[0]).convert('RGB')) for n, v in NAMES.items()}

def crop(n, x0, y0, x1, y1): return pic[n][int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)].copy()
def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def disk(r): y, x = np.ogrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r + .5

def cut(n, box, seed=None, dark=118, thin=0, keep=None, floor=None, edge=None):
    """The paper cut-out around seed: everything dark and bluish that reaches the border is ground."""
    a = crop(n, *box); f = a.astype(float); L = lum(f); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    bg = (L < dark) & (r < np.maximum(g, b) * .95 + 8)
    if floor is not None:   # standing on something red and gold instead
        y = int((floor - box[1]) * K); cream = (L > 195) & (b > 150); blue = (b > r + 10) & (b > 118) | (L < 45) & (b > r); bg[y:] = ~(cream | blue)[y:]
    if keep is not None: bg |= ~keep(a.shape, box)
    lab, _ = ndi.label(bg); rim = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = ~np.isin(lab, list(rim))
    if thin: m = ndi.binary_opening(m, disk(thin)) 
    lab, _ = ndi.label(m); s = seed or ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
    m = lab == lab[int((s[1] - box[1]) * K), int((s[0] - box[0]) * K)]; m = ndi.binary_fill_holes(m)
    if edge: m = ndi.binary_dilation(m, disk(1)) & ~bg | m
    core = ndi.binary_erosion(m, disk(2)); idx = ndi.distance_transform_edt(~core, return_indices=True)[1]
    rgb = np.where(core[..., None], a, a[idx[0], idx[1]])          # the rim takes its colour from just inside
    al = np.clip(cv2.GaussianBlur(ndi.binary_erosion(m, disk(1)).astype(np.float32), (0, 0), .8) * 1.25, 0, 1)
    if edge:                                                        # a cream edge where the painting had none
        big = ndi.binary_dilation(m, disk(edge)); al = np.clip(cv2.GaussianBlur(big.astype(np.float32), (0, 0), .8) * 1.1, 0, 1); rgb = np.where(m[..., None], rgb, np.array([255, 240, 212]))
    o = np.dstack([rgb, al * 255]).astype(np.uint8); ys, xs = np.where(al > .02); return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def poly(pts, inside=True):
    def f(shape, box):
        q = np.zeros(shape[:2], np.uint8); cv2.fillPoly(q, [np.array([[(x - box[0]) * K, (y - box[1]) * K] for x, y in pts], np.int32)], 1); return (q > 0) == inside
    return f

def blank(n, box, holes, tone=None, shape=None):
    """A frame with its lettering painted out. holes: boxes, filled from their own surroundings."""
    a = crop(n, *box); m = np.zeros(a.shape[:2], np.uint8)
    for x0, y0, x1, y1 in holes: m[int((y0 - box[1]) * K):int((y1 - box[1]) * K), int((x0 - box[0]) * K):int((x1 - box[0]) * K)] = 1
    m = ndi.binary_dilation(m, np.ones((5, 5))) if len(holes) else m; lab, c = ndi.label(m); out = a.astype(np.float32); rng = np.random.default_rng(4)
    for i in range(1, c + 1):
        h = lab == i; ring = ndi.binary_dilation(h, disk(5)) & ~h
        ys, xs = np.where(h); y0, y1, x0, x1 = ys.min() - 5, ys.max() + 6, xs.min() - 5, xs.max() + 6; y0 = max(0, y0); x0 = max(0, x0)
        if tone: out[h] = np.median(crop(n, *tone).reshape(-1, 3), 0) + rng.normal(0, 2.2, (h.sum(), 1)); w = np.clip(ndi.distance_transform_edt(h) / 6, 0, 1)[..., None]; out = np.where(h[..., None], out * w + a * (1 - w), out); continue
        yy, xx = np.where(ring); v = a[yy, xx].astype(np.float32); med = np.median(v, 0); good = np.abs(v - med).sum(1) < 60; yy, xx, v = yy[good], xx[good], v[good]
        A = np.c_[np.ones(len(xx)), xx, yy]; co = np.linalg.lstsq(A, v, rcond=None)[0]   # a plane through the clean rim
        out[ys, xs] = np.c_[np.ones(len(xs)), xs, ys] @ co + rng.normal(0, 1.6, (len(xs), 1))
        w = np.clip(ndi.distance_transform_edt(h) / 3, 0, 1)[..., None]; out = np.where(h[..., None], out * w + a * (1 - w), out)   # feathered inward
    al = np.full(a.shape[:2], 255, np.uint8)
    if shape is not None: al = (np.clip(cv2.GaussianBlur(shape(a.shape, box).astype(np.float32), (0, 0), .8), 0, 1) * 255).astype(np.uint8)
    return np.dstack([np.clip(out, 0, 255).astype(np.uint8), al])

def circle(cx, cy, r):
    def f(shape, box): y, x = np.ogrid[:shape[0], :shape[1]]; return (x - (cx - box[0]) * K) ** 2 + (y - (cy - box[1]) * K) ** 2 <= (r * K) ** 2
    return f

def frame(n, box, holes, thin=5):
    """As blank(), but the ground around the frame goes too."""
    a = blank(n, box, holes); f = a[..., :3].astype(float); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    gold = (r > 150) & (g > 100); shut = ndi.binary_closing(np.pad(gold, 6), disk(4))[6:-6, 6:-6]; m = ndi.binary_fill_holes(shut); lab, c = ndi.label(m)
    big = np.argmax(ndi.sum(m, lab, range(1, c + 1))) + 1; m = lab == big; m = ndi.binary_opening(m, disk(thin)); a[..., 3] = np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) * 1.1, 0, 1) * 255; return a

S, U = {}, {}
# ---- people and beasts
girl = poly([(265, 210), (438, 210), (438, 330), (428, 352), (421, 366), (416, 380), (413, 392), (427, 394), (431, 404), (425, 415), (540, 440), (540, 480), (265, 480)])
S['girl'] = cut('select', (270, 290, 445, 476), (372, 400), keep=girl, floor=443, edge=3, thin=6)
S['phoenix'] = cut('select', (398, 218, 540, 316), (462, 285))
for i, (x, y) in enumerate([(295, 770), (522, 828)]): S[f'nian{i}'] = cut('cracker', (x - 26, y - 25, x + 26, y + 27), (x, y))
S['elite0'] = cut('boss', (263, 1086, 346, 1174), (305, 1130), keep=circle(305, 1129, 41), thin=9); S['elite1'] = cut('dragon', (74, 304, 195, 408), (133, 360), keep=circle(134, 357, 53), thin=11)
# the quick ones are the same beast in green
q = S['nian0'].copy(); hsv = cv2.cvtColor(q[..., :3], cv2.COLOR_RGB2HSV).astype(int); pink = ((hsv[..., 0] > 150) | (hsv[..., 0] < 4)) & (hsv[..., 1] > 70); hsv[..., 0] = np.where(pink, 42, hsv[..., 0]); hsv[..., 2] = np.where(pink, np.clip(hsv[..., 2] * .92, 0, 255), hsv[..., 2]); q[..., :3] = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB); S['quick'] = q
for i, (x0, y0, x1, y1, sx, sy) in enumerate([(340, 434, 408, 540, 377, 495), (180, 534, 262, 640, 220, 590), (496, 534, 578, 640, 540, 590), (242, 684, 345, 780, 292, 735), (420, 684, 502, 780, 470, 735)]): S[f'fire{i}'] = cut('fire', (x0, y0, x1, y1), (sx, sy), thin=9)
# ---- weapons, from the choosing screen
for n, b, s in [('fire', (36, 628, 184, 789), (105, 720)), ('talisman', (218, 618, 366, 789), (290, 705)), ('cracker', (398, 622, 544, 789), (470, 700)), ('coin', (577, 628, 724, 789), (660, 675)), ('sword', (36, 878, 184, 1053), (120, 950)), ('lantern', (216, 876, 364, 1052), (290, 950)), ('dragon', (395, 878, 545, 1053), (515, 950)), ('fan', (577, 878, 724, 1053), (655, 940))]: S['w_' + n] = cut('select', b, s)
S['string'] = cut('cracker', (184, 440, 284, 530), (235, 490), dark=128, edge=2, thin=3, keep=poly([(192, 440), (283, 440), (283, 530), (192, 530)]))
S['lamp'] = cut('talent', (505, 156, 574, 238), (540, 185), dark=80, keep=poly([(533, 159), (547, 159), (547, 164), (573, 166), (573, 237), (506, 237), (506, 166), (533, 164)]))
# ---- the temple at the head of the yard
g = blank('talent', (250, 150, 508, 256), []); S['gate'] = g; S['wall'] = blank('talent', (588, 150, 656, 256), [])
for n in ('gate', 'wall'): a = S[n]; h = a.shape[0]; a[..., 3] = np.clip((h - np.arange(h)[:, None]) / 22, 0, 1) * 255 * np.ones(a.shape[:2])

# ---- the page
U['roof'] = blank('cracker', (0, 0, 760, 42), [])
U['hud'] = blank('cracker', (0, 41, 760, 151), [(19, 52, 208, 137), (226, 51, 506, 141), (518, 56, 743, 136)])
a = U['hud']; h = int(97 * K); a[h:, :int(230 * K)] = a[h:, -int(230 * K):][:, ::-1]
U['levelup'] = frame('levelup', (60, 136, 700, 350), [(270, 204, 494, 284)], thin=1)
U['scroll'] = blank('levelup', (50, 358, 710, 602), [(99, 420, 660, 544), (132, 382, 618, 586)], tone=(118, 398, 126, 412), shape=lambda sh, b: poly([(54, 361), (91, 361), (91, 371), (671, 371), (671, 361), (706, 361), (706, 599), (671, 599), (671, 596), (91, 596), (91, 599), (54, 599)])(sh, b))
U['btn'] = frame('select', (164, 1164, 594, 1302), [(284, 1182, 482, 1282)])
U['reroll'] = frame('levelup', (196, 1138, 562, 1260), [(278, 1160, 480, 1238)])
# the plum-blossom medallion, drawn afresh to the painting's measure
yy, xx = np.mgrid[:220, :250].astype(float); d = np.full((220, 250), 1e9)
for t in np.arange(8) / 8 * 2 * np.pi: d = np.minimum(d, np.hypot(xx - 125 - np.cos(t) * 66, yy - 110 - np.sin(t) * 54) - 48)
d = np.minimum(d, np.hypot((xx - 125) / 1.2, yy - 110) - 60); a = np.zeros((220, 250, 4), np.uint8); a[..., :3] = np.where((d > -6)[..., None], (226, 176, 74), np.where((d > -8)[..., None], (120, 84, 30), (5, 32, 56))); a[..., 3] = np.clip(.5 - d, 0, 1) * 255; U['medal'] = a
U['card'] = blank('select', (24, 868, 197, 1106), [(134, 879, 162, 894), (44, 891, 178, 1050), (70, 1058, 152, 1096)])
U['panel'] = blank('select', (4, 566, 756, 1154), [(20, 580, 742, 1140)])
for n, c, r, t in [('dash', (569, 1010), 61, (533, 1013, 606, 1048)), ('cannon', (461, 1111), 61, (425, 1114, 498, 1150)), ('vortex', (677, 1111), 61, (641, 1114, 714, 1150)), ('ult', (569, 1213), 71, (529, 1218, 611, 1259))]: U['b_' + n] = blank('cracker', (c[0] - r - 1, c[1] - r - 1, c[0] + r + 1, c[1] + r + 1), [t], shape=circle(*c, r))
U['stage'] = blank('select', (0, 0, 760, 566), [(182, 92, 584, 164)])
if 1:   # the empty stage: she, the phoenix and the talisman are painted out, wall and floor apart
    a = U['stage'][..., :3]
    y0, y1, x0, x1 = int(214 * K), int(450 * K), int(266 * K), int(548 * K)
    seg = a[y0:y1, x0:x1].astype(np.float32); col = a[int(300 * K):int(400 * K), int(250 * K):int(274 * K)].reshape(-1, 3); base = np.median(col, 0); seg[:] = base; h, w = seg.shape[:2]
    bh = int(29 * K)
    for j, yy in enumerate(range(0, h, bh)):
        seg[yy:yy + 2] = base * .82; seg[yy + 2:yy + 3] = base * 1.1
        for xx in range(-int((j % 2) * 38 * K), w, int(76 * K)):
            if xx > 0: seg[yy:yy + bh, xx:xx + 2] = base * .85
    fade = np.ones((h, w)); e = 14; fade *= np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / e, 0, 1)[None]; fade *= np.clip(np.arange(h) / e, 0, 1)[:, None]; a[y0:y1, x0:x1] = seg * fade[..., None] + a[y0:y1, x0:x1] * (1 - fade[..., None])
    # the platform's far edge and carpet, taken from the clear part to her left and mirrored
    fy0, fy1 = int(438 * K), int(478 * K); cx = 380 * K
    yy, xx = np.mgrid[fy0:fy1, int(300 * K):int(462 * K)]; rx, ry, cy = 214 * K, 40 * K, 481 * K
    for o, c in [(1.0, (240, 178, 60)), (.955, (120, 22, 22)), (.94, (240, 178, 60)), (.91, (181, 30, 30))]: d = ((xx - cx) / (rx * o)) ** 2 + ((yy - cy) / (ry * o)) ** 2 < 1; a[yy[d], xx[d]] = c
    U['stage'][..., :3] = a
U['wheel'] = cut('levelup', (118, 660, 318, 822), (240, 745), dark=100); U['peach'] = cut('levelup', (122, 906, 312, 1070), (215, 970), dark=100); U['fortune'] = cut('fusion', (490, 398, 650, 590), (566, 480), dark=100, keep=poly([(490, 398), (650, 398), (650, 582), (490, 582)]))
U['lock'] = cut('talent', (356, 858, 402, 903), (378, 890), dark=100); U['tick'] = blank('select', (322, 745, 380, 803), [], shape=circle(350, 774, 27)); U['cash'] = blank('talent', (576, 84, 614, 122), [], shape=circle(595, 103, 18.5))
U['cloud'] = blank('select', (0, 1180, 760, 1350), [(160, 1180, 600, 1300)])

os.makedirs(f'{ROOT}/art/v2', exist_ok=True)
def save(a, path, q=86): Image.fromarray(a).save(path, 'WEBP', quality=q, method=6, alpha_quality=95)
for n, a in U.items(): save(a, f'{ROOT}/art/v2/{n}.webp')
for n in S:
    if n[:2] == 'w_' or n in ('girl', 'phoenix'): save(S[n], f'{ROOT}/art/v2/{n}.webp', 90)
# ---- battle sprites on one sheet
order = sorted((n for n in S if n[:2] != 'w_'), key=lambda n: -S[n].shape[0]); W = 1024; x = y = row = 2; row = 0; at = {}
for n in order:
    h, w = S[n].shape[:2]
    if x + w + 3 > W: x = 2; y += row + 3; row = 0
    at[n] = [x, y, w, h]; x += w + 3; row = max(row, h)
sheet = np.zeros((y + row + 2, W, 4), np.uint8)
for n, (x, y, w, h) in at.items(): sheet[y:y + h, x:x + w] = S[n]
b = io.BytesIO(); Image.fromarray(sheet).save(b, 'WEBP', quality=90, method=6, alpha_quality=95)
open(f'{ROOT}/src/v2/art.js', 'w').write("/* Made by tools/v2-art.py from the mother paintings. Do not edit by hand. */\n(globalThis.PN = globalThis.PN || {}).ART = " + json.dumps({'at': at, 'src': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}) + ';\n')
print('sheet', sheet.shape, len(b.getvalue()))
# ---- a look at everything
for name, D in (('sprites', S), ('ui', U)):
    x = y = row = 0; C = np.full((2400, 1500, 3), (200, 90, 200), np.uint8)
    for n, a in D.items():
        a = np.array(Image.fromarray(a).resize((max(1, int(a.shape[1] * (1 if name == 'sprites' else .5))), max(1, int(a.shape[0] * (1 if name == 'sprites' else .5)))), Image.LANCZOS)); h, w = a.shape[:2]
        if x + w > 1500: x = 0; y += row + 8; row = 0
        al = a[..., 3:] / 255; C[y:y + h, x:x + w] = a[..., :3] * al + C[y:y + h, x:x + w] * (1 - al); x += w + 8; row = max(row, h)
    Image.fromarray(C[:y + row]).save(f'{OUT}/{name}.jpg', quality=92)
