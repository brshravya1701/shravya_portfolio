"""Turn each landscape picture into a clean grid of mosaic cells for the hero animation.

For every picture it writes, into landscapes/cells/:
  <name>.png      one pixel per cell (transparent where the sky was), cropped to the same band for every picture
  manifest.json   moving parts (clouds, balloons, koi, ducks, butterfly), flower clumps that shiver,
                  blossom/leaf cells that can fall, glow spots, stars, and the water area, all in cell units.

Run:  python3 prep_cells.py      (needs numpy, scipy, pillow)
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'cells')
os.makedirs(OUT, exist_ok=True)
COLS = 330     # cells across (about 4px each on a 1320px-wide band, like an LED wall)
BAND = 60      # every picture is shown as the same 330 x 60 band of cells
U = COLS / 220 # the sizes below were tuned at 220 cells across


def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    m = d > 1e-6
    dd = np.where(m, d, 1)
    rc, gc, bc = (mx - r) / dd, (mx - g) / dd, (mx - b) / dd
    h = np.where(mx == r, bc - gc, np.where(mx == g, 2 + rc - bc, 4 + gc - rc))
    return np.where(m, (h / 6.0) % 1.0 * 360, 0), s, mx


def to_hex(c):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in c)


# Moving parts and zones, in picture pixels (picture is 2172 x 724).
SCENES = {
    'girl': dict(src='girl', sky='pale', sky_bottom=False, sky_white=True, crop_y=405,
        nofade=[(150, 400, 420, 420)],          # keep the girl crisp where the top of the strip fades
        actors=[
        ('wave', 'skin', (450, 500, 95, 95), dict()),
        ('chimney', 'none', (1466, 486, 24, 20), dict()),
        ('girl', 'none', (150, 400, 420, 420), dict()),
    ], glows=[], water=(760, 625, 1014, 145),
        shiver=[((0, 590, 170, 200), 'flowers'), ((1520, 680, 254, 207), 'flowers'), ((600, 715, 520, 172), 'flowers'),
                ((0, 380, 270, 260), 'pines'), ((1600, 250, 174, 380), 'pines')],
        fall=[], fx='none'),
    'balloons': dict(sky='pale', sky_bottom=True, sky_white=True, actors=[
        ('balloon', 'balloon', (420, 225, 130, 200), dict(sp=.45, bob=1, bs=.9, ph=0)),
        ('balloon', 'balloon', (1080, 215, 95, 140), dict(sp=.35, bob=1, bs=1.1, ph=2)),
        ('balloon', 'balloon', (1558, 222, 155, 230), dict(sp=.5, bob=1, bs=.8, ph=4)),
        ('balloon', 'balloon', (1848, 214, 82, 100), dict(sp=.3, bob=1, bs=1.2, ph=1)),
        ('bird', 'sky', (845, 230, 48, 34), dict(sp=2.2, bob=1, bs=1.3, ph=0)),
        ('bird', 'sky', (1488, 276, 45, 30), dict(sp=1.8, bob=1, bs=1.1, ph=2.4)),
        ('cloud', 'sky', (5, 150, 330, 100), dict(sp=.5)), ('cloud', 'sky', (245, 255, 185, 50), dict(sp=.7)),
        ('cloud', 'sky', (540, 205, 260, 80), dict(sp=.6)), ('cloud', 'sky', (1365, 180, 235, 60), dict(sp=.8)),
        ('cloud', 'sky', (1935, 145, 210, 85), dict(sp=.5)),
    ], glows=[(1331, 291, 55)], water=None, shiver=[((0, 395, 2172, 175), 'trees')],
        fall=[((0, 395, 2172, 175), 'leaves')], fx='sparkle'),
    'lake': dict(sky='pale', sky_bottom=False, sky_white=True, crop_y=250, actors=[
        ('koi', 'koi', (598, 505, 105, 48), dict(A=7, sw=.35, ph=0)), ('koi', 'koi', (730, 536, 125, 45), dict(A=8, sw=.3, ph=2)),
        ('koi', 'koi', (590, 460, 62, 22), dict(A=5, sw=.4, ph=4)), ('koi', 'koi', (1820, 458, 90, 40), dict(A=6, sw=.33, ph=1)),
        ('cloud', 'sky', (715, 70, 335, 100), dict(sp=.6)), ('cloud', 'sky', (1210, 100, 290, 85), dict(sp=.8)),
        ('cloud', 'sky', (1820, 20, 350, 125), dict(sp=.5)), ('cloud', 'sky', (1700, 168, 120, 70), dict(sp=.9)),
    ], glows=[(1050, 296, 50)], water=(0, 410, 2172, 314), shiver=[((1380, 560, 792, 164), 'flowers'), ((60, 470, 520, 120), 'flowers')],
        fall=[((0, 0, 740, 270), 'blossom')], fx='petals'),
    'meadow': dict(sky='pale', sky_bottom=True, actors=[
        ('butterfly', 'butterfly', (1140, 372, 95, 84), dict(A=40, ph=0)),
        ('cloud', 'sky', (15, 165, 300, 90), dict(sp=.5)), ('cloud', 'sky', (630, 118, 335, 88), dict(sp=.7)),
        ('cloud', 'sky', (1228, 140, 235, 55), dict(sp=.9)), ('cloud', 'sky', (1535, 175, 335, 85), dict(sp=.6)),
        ('cloud', 'sky', (1878, 132, 285, 70), dict(sp=.5)),
    ], glows=[(1040, 284, 60)], water=None, shiver=[((0, 495, 2172, 140), 'flowers')],
        fall=[((0, 495, 2172, 140), 'pollen')], fx='sparkle'),
    'cherry': dict(sky='pale', sky_bottom=False, sky_white=True, actors=[],
        glows=[(1071, 458, 30), (2058, 474, 32)], water=(300, 485, 1650, 239),
        shiver=[((0, 525, 600, 199), 'flowers'), ((1540, 510, 632, 214), 'flowers')],
        fall=[((0, 230, 520, 330), 'blossom'), ((1720, 200, 452, 360), 'blossom'),
              ((560, 260, 560, 170), 'blossom'), ((1300, 280, 420, 150), 'blossom')], fx='petals'),
    'twilight': dict(sky='keep', sky_bottom=False, actors=[
        ('duck', 'duck', (990, 555, 135, 90), dict(A=12, sw=.18, ph=0)), ('duck', 'duck', (1125, 585, 90, 62), dict(A=12, sw=.18, ph=.6)),
    ], glows=[(1578, 98, 60), (358, 268, 70), (1083, 459, 30), (1261, 461, 30), (1474, 423, 34), (1664, 413, 30), (1717, 428, 34), (2008, 416, 60)],
        stars=[(1239, 55), (1785, 58), (1420, 159), (2029, 70), (900, 40), (1500, 30), (600, 100), (2100, 150), (1100, 90)],
        water=(391, 505, 1781, 219), shiver=[((270, 520, 740, 130), 'flowers'), ((1650, 560, 522, 164), 'flowers')],
        fall=[((0, 0, 700, 275), 'leaves')], fx='fireflies'),
}


def largest(mask, dil=1, structure=None):
    if not mask.any():
        return mask
    md = ndi.binary_dilation(mask, iterations=dil) if dil else mask
    lab, n = ndi.label(md, structure=structure)
    sizes = ndi.sum(md, lab, range(1, n + 1))
    return mask & (lab == (np.argmax(sizes) + 1))


manifest = {}
for name, cfg in SCENES.items():
    rgb = np.asarray(Image.open(os.path.join(HERE, cfg.get('src', name) + '.jpg')).convert('RGB')).astype(float)
    H, W, _ = rgb.shape
    pitch = W / COLS
    ROWS = int(round(H / pitch))
    xs = np.linspace(0, W, COLS + 1).astype(int)
    ys = np.linspace(0, H, ROWS + 1).astype(int)

    # 1. one colour per cell: median of the darker 70% (skips the light grid lines of the original mosaic)
    cell = np.zeros((ROWS, COLS, 3))
    for j in range(ROWS):
        for i in range(COLS):
            px = rgb[ys[j]:ys[j + 1], xs[i]:xs[i + 1]].reshape(-1, 3)
            lum = px.mean(1)
            cell[j, i] = np.median(px[lum <= np.percentile(lum, 70)], axis=0)
    h, s, v = hsv(cell / 255.0)
    alpha = np.ones((ROWS, COLS))

    # 2. sky: pale-blue cells connected to the top (and bottom) edge become transparent
    if cfg['sky'] == 'pale':
        cand = (v > .86) & (s >= .045) & (s < .26) & (h >= 199) & (h <= 245)
        if cfg.get('sky_white'):   # near-white haze in the sky goes too
            vmin, smax = cfg['sky_white'] if isinstance(cfg['sky_white'], tuple) else (.94, .07)
            cand |= (v > vmin) & (s < smax)
        lab, n = ndi.label(cand)
        seeds = set(lab[0].tolist()) | (set(lab[-1].tolist()) if cfg['sky_bottom'] else set())
        seeds.discard(0)
        sky = np.isin(lab, list(seeds))
        alpha[sky] = 0
    else:
        sky = np.zeros((ROWS, COLS), bool)

    # 3. every picture becomes the same COLS x BAND window (crop_y: top of the window, in picture pixels)
    if cfg.get('crop_y') is not None:
        r0 = int(round(cfg['crop_y'] / pitch))
    else:   # sit the picture's ground on the bottom edge of the band, like the others
        rows_with = np.where((alpha > 0).mean(1) > .5)[0]
        r0 = int(rows_with.max() + 1 - BAND) if len(rows_with) else (ROWS - BAND) // 2
    # a short picture may start above its top edge: those rows are just empty sky
    r0 = max(-BAND // 3, min(ROWS - BAND, r0))
    r1 = r0 + BAND

    def cbox(b):
        x, y, w, hh = b
        return int(x // pitch), int(y // pitch), int(np.ceil((x + w) / pitch)), int(np.ceil((y + hh) / pitch))

    # 4. moving parts, cut out cell by cell
    actors = []
    taken = np.zeros((ROWS, COLS), bool)
    for typ, rule, box, params in cfg['actors']:
        i0, j0, i1, j1 = cbox(box)
        hh, ss, vv = h[j0:j1, i0:i1], s[j0:j1, i0:i1], v[j0:j1, i0:i1]
        sub, sk = cell[j0:j1, i0:i1], sky[j0:j1, i0:i1]
        if rule == 'sky':
            m = (~sk) & (alpha[j0:j1, i0:i1] > 0)
        elif rule == 'balloon':
            mint = (hh > 95) & (hh < 185) & (ss > .12) & (ss < .5) & (vv > .5)
            m = largest((~sk) & (~mint), dil=1)
        elif rule == 'koi':
            m = ((ss > .35) & ((hh < 62) | (hh > 340)) & (vv > .5)) | ((vv > .94) & (ss < .09)) | ((hh > 205) & (hh < 245) & (ss > .5))
            lab, n = ndi.label(ndi.binary_dilation(m))
            keep = [k for k in range(1, n + 1) if (m & (lab == k)).sum() >= round(3 * U * U)]
            m = m & np.isin(lab, keep)
        elif rule == 'duck':
            m = largest((sub.min(-1) > 200) | ((ss > .35) & (hh > 15) & (hh < 55) & (vv > .55)), dil=1)
            m = ndi.binary_fill_holes(m)
        elif rule == 'skin':
            m = largest((hh > 8) & (hh < 45) & (ss > .1) & (ss < .55) & (vv > .72), dil=1)
        elif rule == 'yellow':
            m = (hh > 38) & (hh < 64) & (ss > .45) & (vv > .7)
        elif rule == 'smoke':
            m = (vv > .8) & (vv < .985) & (ss < .16)
        elif rule == 'none':
            m = np.zeros_like(hh, bool)
            actors.append(dict(type=typ, x=i0, y=j0 - r0, w=i1 - i0, h=j1 - j0, cells=[], **params))
            continue
        elif rule == 'butterfly':
            m = largest(((ss > .28) & (hh > 18) & (hh < 62) & (vv > .55)) | (vv < .45), dil=1)
        if not m.any():
            print('  empty', name, typ, box)
            continue
        jj, ii = np.nonzero(m)
        cells_ = [[int(a), int(b), to_hex(sub[b, a])] for a, b in zip(ii, jj)]
        taken[j0:j1, i0:i1] |= m
        actors.append(dict(type=typ, x=i0, y=j0 - r0, w=i1 - i0, h=j1 - j0, cells=cells_, **params))

    # fill the gaps the moving parts leave: sky stays empty, anything else borrows the nearest cell in the row
    def fill(mask):
        for j, i in zip(*np.nonzero(mask)):
            if cfg['sky'] == 'pale':
                row_sky = sky[j]
                l = next((k for k in range(i - 1, max(-1, i - int(14 * U)), -1) if not mask[j, k]), None)
                r = next((k for k in range(i + 1, min(COLS, i + int(14 * U))) if not mask[j, k]), None)
                if (l is None or row_sky[l] or alpha[j, l] == 0) and (r is None or row_sky[r] or alpha[j, r] == 0):
                    alpha[j, i] = 0
                    continue
            for d in range(1, int(40 * U)):
                for k in (i - d, i + d):
                    if 0 <= k < COLS and not mask[j, k] and alpha[j, k] > 0:
                        cell[j, i] = cell[j, k]
                        alpha[j, i] = 1
                        break
                else:
                    continue
                break
    fill(taken)

    # 5. flower clumps (or tree crowns) that shiver, cut out the same way
    blobs = []
    flowerish = np.zeros((ROWS, COLS), bool)
    for box, kind in cfg['shiver']:
        i0, j0, i1, j1 = cbox(box)
        hh, ss, vv = h[j0:j1, i0:i1], s[j0:j1, i0:i1], v[j0:j1, i0:i1]
        if kind == 'pines':
            m = (hh > 80) & (hh < 170) & (vv < .62) & (ss > .3)
        elif kind == 'trees':
            m = (hh > 150) & (hh < 195) & (vv < .62) & (ss > .3)
        else:
            m = ((ss > .26) & ~((hh > 62) & (hh < 175))) | ((vv > .93) & (ss < .12)) | ((hh > 235) & (hh < 300) & (ss > .14))
        m &= alpha[j0:j1, i0:i1] > 0
        m &= ~taken[j0:j1, i0:i1]
        lab, n = ndi.label(m, structure=np.ones((3, 3)))
        for k in range(1, n + 1):
            jj, ii = np.nonzero(lab == k)
            if len(jj) < round(2 * U) or len(jj) > 90 * U * U:
                continue
            blobs.append(dict(kind=kind, cx=float(ii.mean() + i0), cy=float(jj.mean() + j0 - r0),
                              cells=[[int(a + i0), int(b + j0 - r0), to_hex(cell[b + j0, a + i0])] for a, b in zip(ii, jj)]))
            flowerish[jj + j0, ii + i0] = True
    fill(flowerish)

    # 6. cells that can fall when touched (blossom, leaves, pollen)
    fall = []
    for box, kind in cfg['fall']:
        i0, j0, i1, j1 = cbox(box)
        hh, ss, vv = h[j0:j1, i0:i1], s[j0:j1, i0:i1], v[j0:j1, i0:i1]
        if kind == 'blossom':
            m = ((hh > 315) | (hh < 15)) & (ss > .1) & (vv > .75)
        elif kind == 'leaves':
            m = (hh > 50) & (hh < 190) & (ss > .25) & (vv > .3)
        else:
            m = (ss > .2) & ~((hh > 62) & (hh < 175))
        m &= alpha[j0:j1, i0:i1] > 0
        jj, ii = np.nonzero(m)
        pick = np.linspace(0, len(jj) - 1, min(len(jj), 900)).astype(int) if len(jj) else []
        fall.append(dict(kind=kind, rect=[i0, j0 - r0, i1 - i0, j1 - j0],
                         cells=[[int(ii[p] + i0), int(jj[p] + j0 - r0), to_hex(cell[jj[p] + j0, ii[p] + i0])] for p in pick]))

    # 7. write the cell picture (cropped) and the manifest entry
    out = np.zeros((r1 - r0, COLS, 4), np.uint8)
    s0 = max(0, r0)
    out[s0 - r0:, :, :3] = np.clip(cell[s0:r1], 0, 255).astype(np.uint8)
    out[s0 - r0:, :, 3] = (alpha[s0:r1] * 255).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(OUT, name + '.png'))
    wt = cfg['water']
    manifest[name] = dict(
        cols=COLS, rows=r1 - r0, fade=(cfg['sky'] == 'keep'), fx=cfg['fx'],
        nofade=[list(map(int, (x // pitch, y // pitch - r0, np.ceil(w / pitch), np.ceil(hh / pitch)))) for x, y, w, hh in cfg.get('nofade', [])],
        actors=actors, blobs=blobs, fall=fall,
        glows=[[x / pitch, y / pitch - r0, r / pitch] for x, y, r in cfg['glows']],
        stars=[[x / pitch, y / pitch - r0] for x, y in cfg.get('stars', [])],
        water=None if not wt else [int(wt[0] // pitch), int(wt[1] // pitch) - r0, int(np.ceil(wt[2] / pitch)), int(np.ceil(wt[3] / pitch))],
    )
    print('%-12s %dx%d cells (rows %d-%d of %d), %d moving parts, %d flower clumps, %d fall zones' % (name, COLS, r1 - r0, r0, r1, ROWS, len(actors), len(blobs), len(fall)))

with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
    json.dump(manifest, f, separators=(',', ':'), default=lambda o: o.item() if hasattr(o, 'item') else str(o))
print('done ->', OUT)
