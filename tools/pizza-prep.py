"""Turn the Codex pizza frames into page layers: clean alpha, cut toppings, export WebP and src/pizza/photo.mjs.

Run from the repo root (needs numpy, scipy, pillow):
  python tools/pizza-prep.py "<frames dir>" assets/pizza src/pizza/photo.mjs
The frames (01-ball.png ... 10-mozzarella-sheet.png) live outside Git, see docs/agents/pizza.md.
"""
import sys, json, os
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as ndi

SRC, OUT, MJS = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
U = 1000 / 1254  # frame px -> pizza box units

def load(name):
    return np.asarray(Image.open(f'{SRC}/{name}.png').convert('RGBA')).astype(np.float32)

def clean(im, grow=5):
    """Drop faint haze away from the subject and make the body fully opaque."""
    a = im[..., 3]
    body = a > 128
    lab, n = ndi.label(body)
    if n:
        sizes = ndi.sum(body, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > max(1500, sizes.max() * 0.01)])
    else:
        keep = body
    near = ndi.binary_dilation(keep, iterations=grow)
    a = np.where(near, a, 0)
    a = np.where(a >= 235, 255, a)
    out = im.copy(); out[..., 3] = a
    return out

def save(arr, name, q=82):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    p = f'{OUT}/{name}.webp'
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=90)
    return os.path.getsize(p)

sizes = {}
full = {'ball': '01-ball', 'pressed': '01b-ball-pressed', 'tilt60': '07-base-tilt-60', 'tilt30': '08-base-tilt-30',
        'base': '02-base', 'sauce': '03-sauce', 'cheese': '04-cheese', 'basil': '05-basil', 'baked': '06-baked'}
F = {}
for k, f in full.items():
    F[k] = clean(load(f))
    sizes[k] = save(F[k], k)

def cut(cur, prev, cond, minpx, pad=6, name='x', join=4):
    """Pieces present in cur but not in prev (cond decides on the per-channel change); box in pizza units."""
    m = cond(cur[..., :3] - prev[..., :3], cur) & (cur[..., 3] > 200)
    m = ndi.binary_opening(m, iterations=2)
    m = ndi.binary_closing(m, iterations=3)
    m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(ndi.binary_dilation(m, iterations=join))  # bits of one leaf or piece count as one
    out = []
    for i in range(1, n + 1):
        piece = ndi.binary_fill_holes(ndi.binary_closing(m & (lab == i), iterations=join)) & (lab == i)
        if piece.sum() < minpx: continue
        grown = ndi.binary_dilation(piece, iterations=1)
        alpha = ndi.gaussian_filter(grown.astype(np.float32), 0.9) * 255
        ys, xs = np.nonzero(grown)
        y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad + 1, max(xs.min() - pad, 0), xs.max() + pad + 1
        spr = cur[y0:y1, x0:x1].copy(); spr[..., 3] = np.minimum(alpha[y0:y1, x0:x1], cur[y0:y1, x0:x1, 3])
        out.append({'x0': x0, 'y0': y0, 'x1': x1, 'y1': y1, 'img': spr, 'cx': xs.mean(), 'cy': ys.mean()})
    out.sort(key=lambda s: np.arctan2(s['cy'] - 634, s['cx'] - 620))
    res = []
    for j, s in enumerate(out):
        nm = f'{name}-{j}'
        sizes[nm] = save(s['img'], nm, 85)
        res.append({'i': j, 'name': nm, 'x': round(s['x0'] * U, 1), 'y': round(s['y0'] * U, 1),
                    'w': round((s['x1'] - s['x0']) * U, 1), 'h': round((s['y1'] - s['y0']) * U, 1),
                    'cx': round(s['cx'] * U), 'cy': round(s['cy'] * U)})
    return res

# cheese on sauce: green and blue jump up a lot; basil on sauce: red drops a lot and the pixel turns greenish
white = lambda d, cur: (d[..., 1] > 55) & (d[..., 2] > 45)
green = lambda d, cur: (d[..., 0] < -45) & (cur[..., 1] > cur[..., 0] - 12)
cheese = cut(F['cheese'], F['sauce'], white, 900, name='mozz')
basil = cut(F['basil'], F['cheese'], green, 250, name='leaf', join=9)

def sheet(fname, name, minpx, gain=None):
    im = clean(load(fname), grow=3)
    body = im[..., 3] > 128
    lab, n = ndi.label(ndi.binary_opening(body, iterations=2))
    objs = ndi.find_objects(lab)
    res = []
    items = []
    for i in range(n):
        if (lab[objs[i]] == i + 1).sum() < minpx: continue
        sl = objs[i]
        y0, y1 = max(sl[0].start - 8, 0), sl[0].stop + 8
        x0, x1 = max(sl[1].start - 8, 0), sl[1].stop + 8
        own = ndi.binary_dilation(lab == i + 1, iterations=4)
        spr = im[y0:y1, x0:x1].copy(); spr[..., 3] = np.where(own[y0:y1, x0:x1], spr[..., 3], 0)
        if gain is not None: spr[..., :3] = spr[..., :3] * gain
        items.append(((sl[0].start // 300, sl[1].start), spr))
    items.sort(key=lambda t: t[0])
    for j, (_, spr) in enumerate(items):
        nm = f'{name}-{j}'
        sizes[nm] = save(spr, nm, 85)
        res.append({'i': j, 'name': nm, 'w': spr.shape[1], 'h': spr.shape[0]})
    return res

# loose mozzarella from the sheet is a touch darker than on the pizza: lift it a little
fly_leaf = sheet('09-basil-sheet', 'fleaf', 3000)
fly_mozz = sheet('10-mozzarella-sheet', 'fmozz', 3000, gain=np.array([1.07, 1.08, 1.09], np.float32))

# soft shadow in the shape of the pizza (raw base and baked crust together), half size: it is blurred anyway
a = np.maximum(F['base'][..., 3], F['baked'][..., 3]) / 255.0
sh = np.zeros(a.shape + (4,), np.float32); sh[..., 3] = ndi.gaussian_filter(a, 34) * 255 * 0.5
Image.fromarray(sh.astype(np.uint8), 'RGBA').resize((627, 627), Image.LANCZOS).save(f'{OUT}/shadow.webp', 'WEBP', quality=80, alpha_quality=85, method=6)

# silhouette of each dough frame (share of the frame side) so the page can morph one into the next
dough = []
for k in ['ball', 'pressed', 'tilt60', 'tilt30', 'base']:
    a = F[k][..., 3] > 128
    ys, xs = np.nonzero(a); N = a.shape[1]
    ang = 0
    if k == 'tilt60':
        cx, cy = xs.mean(), ys.mean(); ev, evec = np.linalg.eigh(np.cov(np.vstack([xs - cx, ys - cy])))
        ang = float(np.degrees(np.arctan2(evec[1, 1], evec[0, 1])))
        ang = (ang + 90) % 180 - 90
    dough.append({'name': k, 'w': round((xs.max() - xs.min()) / N, 3), 'h': round((ys.max() - ys.min()) / N, 3),
                  'cy': round((ys.max() + ys.min()) / 2 / N, 3), 'ang': round(ang)})
# olive oil: thin bright streaks that appear in 05 on the sauce (not leaves)
d = F['basil'][..., :3] - F['cheese'][..., :3]
oil = (d[..., 0] > 18) & (d[..., 1] > 18) & (F['cheese'][..., 1] < 120)
oil = ndi.binary_opening(oil, iterations=1)
lab, n = ndi.label(ndi.binary_dilation(oil, iterations=6))
big = sorted(((ndi.sum(oil, lab, i), i) for i in range(1, n + 1)), reverse=True)[:4]
oil_pts = [[round(v * U) for v in ndi.center_of_mass(oil & (lab == i))[::-1]] + [int(sz)] for sz, i in big]

with open(MJS, 'w') as fh:
    fh.write(f'export const DOUGH = {json.dumps(dough)};\n')
    fh.write(f'export const OIL_AT = {json.dumps(oil_pts)};\n')
    fh.write('// Generated by tools/prep.py from the Codex frames. Boxes are in pizza units (1000 = frame side).\n')
    fh.write(f'export const MOZZ = {json.dumps(cheese)};\n')
    fh.write(f'export const LEAVES = {json.dumps(basil)};\n')
    fh.write(f'export const FLY_LEAF = {json.dumps(fly_leaf)};\n')
    fh.write(f'export const FLY_MOZZ = {json.dumps(fly_mozz)};\n')
print('dough', dough); print('oil', oil_pts)
print('mozz', len(cheese), [(c['cx'], c['cy'], c['w'], c['h']) for c in cheese])
print('leaves', len(basil), [(c['cx'], c['cy'], c['w'], c['h']) for c in basil])
print('fly leaves', len(fly_leaf), [(c['w'], c['h']) for c in fly_leaf])
print('fly mozz', len(fly_mozz), [(c['w'], c['h']) for c in fly_mozz])
tot = sum(sizes.values())
print('KB:', {k: v // 1024 for k, v in sizes.items() if not k[-1].isdigit()}, 'total', tot // 1024)
