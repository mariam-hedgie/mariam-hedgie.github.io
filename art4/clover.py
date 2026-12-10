"""Painted four-leaf clovers and forget-me-not sprays, stamped onto the finished world so they stay crisp and easy to spot."""
import sys, math, random, json
import numpy as np, cv2
from painter import Ref, paint, hexc, save, blur
def clover(mode):
    r = Ref(120, 120); G = hexc('#8CC48A' if mode == 'day' else '#4E7A5C'); G2 = hexc('#A8D6A0' if mode == 'day' else '#5E8A68'); V = hexc('#6FA86E' if mode == 'day' else '#3E6A4C')
    r.poly([(60, 64), (64, 64), (70, 116), (66, 116)], V)
    for k in range(4):
        a = math.radians(45 + k * 90)
        for s in (-1, 1):
            b = a + s * .42; r.ell(60 + math.cos(b) * 20, 60 + math.sin(b) * 20, 15, 13, G, rot=math.degrees(b))
        r.ell(60 + math.cos(a) * 18, 60 + math.sin(a) * 18, 9, 6, G2, rot=math.degrees(a), mask=False)
    out = paint(r.img(), alpha=r.mask(), radii=(3, 1.6), T=.02, maxlen=4, op=.9, jitter=.8, seed=7, under_blur=1.5)
    return out
def stamp(base, spr, x, y, s, rot):
    h, w = spr.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, s); M[0, 2] += x - w / 2; M[1, 2] += y - h / 2
    warped = cv2.warpAffine(spr, M, (base.shape[1], base.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    a = warped[..., 3:4]; sh = cv2.GaussianBlur(a, (0, 0), 4)[..., None] if a.ndim == 3 else cv2.GaussianBlur(a, (0, 0), 4)
    sh = np.roll(np.roll(sh.reshape(a.shape), 4, 0), 3, 1)
    base[:] = base * (1 - sh * .18) ; base[:] = base * (1 - a) + warped[..., :3] * a
if __name__ == '__main__':
    mode = sys.argv[1]; R = random.Random(5)
    base = np.load(f'out/w-{mode}.npy').astype(np.float32); H, W = base.shape[:2]; P = json.load(open(f'out/w-{mode}-path.json'))
    spr = clover(mode)
    placed = 0
    while placed < 34:
        t = R.uniform(.35, 1) ** .6; y = H * (.72 + .28 * t); j = int(min(59, t * 59)); left, right = P['path'][j][0], P['path_r'][j][0]
        x = R.uniform(0, W)
        stamp(base, spr, x, y, .25 + .55 * t, R.uniform(-40, 40)); placed += 1
    save(np.clip(base, 0, 1), f'out/world-{mode}.webp', 84); print(mode, 'done')
