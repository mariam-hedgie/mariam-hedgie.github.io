"""Painterly renderer (after Hertzmann 1998, 'Painterly rendering with curved brush strokes of multiple sizes').
A reference image (soft colour shapes) is painted with curved strokes, largest brush first. Each stroke takes its
colour from the reference, with small shifts in hue and value, and follows the contours (perpendicular to the gradient).
Output: RGBA numpy array. Used offline to make the site's backgrounds and animal sprites."""
import math, random
import numpy as np, cv2, skia

def blur(img, s):
    if s <= 0: return img
    k = int(s * 3) * 2 + 1
    return cv2.GaussianBlur(img, (k, k), s)

def hsv_jitter(c, rng, dh=.025, ds=.08, dv=.07):
    r, g, b = [float(x) for x in c]
    h, s, v = cv2.cvtColor(np.array([[[r, g, b]]], np.float32), cv2.COLOR_RGB2HSV)[0, 0]
    h = (h + rng.uniform(-dh, dh) * 360) % 360; s = min(1, max(0, s * (1 + rng.uniform(-ds, ds)))); v = min(1, max(0, v * (1 + rng.uniform(-dv, dv))))
    return cv2.cvtColor(np.array([[[h, s, v]]], np.float32), cv2.COLOR_HSV2RGB)[0, 0]

def paint(ref, alpha=None, radii=(16, 8, 4, 2), T=.06, maxlen=10, curv=.55, op=.92, jitter=1.0, seed=1, under_blur=None,
          highlight=0.0, fur=None, base=None, flow=None, broken=None, broken_n=0, broken_mix=.45):
    """ref: HxWx3 float RGB in 0..1. alpha: HxW float mask (strokes only inside, final alpha = blurred mask).
    fur: optional (cx, cy) so small strokes point outward from a centre, for fluffy animals."""
    H, W = ref.shape[:2]; rng = random.Random(seed)
    surf = skia.Surface(W, H); cv = surf.getCanvas(); cv.clear(skia.ColorTRANSPARENT)
    if base is None:
        under = blur(ref, under_blur if under_blur else radii[0] * 1.2)
    else: under = base
    rgba = np.dstack([under, np.ones((H, W), np.float32) if alpha is None else blur(alpha, 2)]).astype(np.float32)
    cv.drawImage(skia.Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), colorType=skia.kRGBA_8888_ColorType), 0, 0)
    paint_ = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)
    lum_all = None
    for R in radii:
        refR = blur(ref, R * .7)
        lum = cv2.cvtColor((refR * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
        gx = cv2.Sobel(blur(lum, R * .5), cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(blur(lum, R * .5), cv2.CV_32F, 0, 1, ksize=3)
        cur = surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)[..., :3].astype(np.float32) / 255
        D = np.linalg.norm(cur - refR, axis=2)
        strokes = []; g = max(1, int(R))
        for y0 in range(0, H, g):
            for x0 in range(0, W, g):
                cell = D[y0:y0 + g, x0:x0 + g]
                if alpha is not None and alpha[min(H - 1, y0 + g // 2), min(W - 1, x0 + g // 2)] < .5: continue
                if cell.mean() < T * (1 + 3.0 / R) and (R < 8 or rng.random() > .08): continue
                iy, ix = np.unravel_index(np.argmax(cell), cell.shape); strokes.append((x0 + ix, y0 + iy))
        rng.shuffle(strokes)
        for sx, sy in strokes:
            col = refR[sy, sx]; col = hsv_jitter(col, rng, .02 * jitter, .1 * jitter, .08 * jitter) if jitter else col
            pts = [(sx, sy)]; x, y = float(sx), float(sy); dxp, dyp = 0, 0
            L = rng.randint(max(2, maxlen // 2), maxlen) if R > 2 else rng.randint(2, 4)
            for _ in range(L):
                ix, iy = int(min(W - 1, max(0, x))), int(min(H - 1, max(0, y)))
                if flow is not None and not math.isnan(flow[iy, ix]):
                    a0 = flow[iy, ix] + rng.uniform(-.35, .35); dx, dy = math.cos(a0), math.sin(a0)
                    if pts[1:]: dx, dy = .5 * dx + .5 * dxp, .5 * dy + .5 * dyp
                elif fur is not None and R <= 4:
                    dx, dy = x - fur[0], y - fur[1]; n = math.hypot(dx, dy) or 1; dx, dy = dx / n, dy / n
                else:
                    a, b = gx[iy, ix], gy[iy, ix]
                    if math.hypot(a, b) < 1e-4:
                        if not pts[1:]: dx, dy = 1, rng.uniform(-.15, .15)
                        else: dx, dy = dxp, dyp
                    else:
                        dx, dy = -b, a
                        if dxp * dx + dyp * dy < 0: dx, dy = -dx, -dy
                    if pts[1:]: dx, dy = curv * dx + (1 - curv) * dxp, curv * dy + (1 - curv) * dyp
                n = math.hypot(dx, dy) or 1; dx, dy = dx / n, dy / n
                x += dx * R; y += dy * R
                if not (0 <= x < W and 0 <= y < H): break
                if alpha is not None and alpha[int(y), int(x)] < .5: break
                if np.linalg.norm(refR[int(y), int(x)] - col) > T * 3.2 and len(pts) > 2: break
                pts.append((x, y)); dxp, dyp = dx, dy
            path = skia.Path(); path.moveTo(*pts[0])
            if len(pts) == 1: path.lineTo(pts[0][0] + .5, pts[0][1])
            for i in range(1, len(pts)):
                mx_, my_ = (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2
                path.quadTo(pts[i - 1][0], pts[i - 1][1], mx_, my_)
            path.lineTo(*pts[-1])
            w = R * rng.uniform(1.7, 2.4)
            paint_.setColor(skia.Color4f(float(col[0]), float(col[1]), float(col[2]), op * rng.uniform(.8, 1)))
            paint_.setStrokeWidth(w); cv.drawPath(path, paint_)
            if highlight and R >= 3:   # a thin lighter ridge along the stroke, like thick paint catching light
                hc = np.clip(col * .7 + .3, 0, 1)
                paint_.setColor(skia.Color4f(float(hc[0]), float(hc[1]), float(hc[2]), highlight * rng.uniform(.4, 1)))
                paint_.setStrokeWidth(max(1, w * .22)); cv.save(); cv.translate(-w * .18, -w * .18); cv.drawPath(path, paint_); cv.restore()
    if broken and broken_n:   # Monet's broken colour: short flecks whose hue leans toward a neighbouring or complementary colour
        refS = blur(ref, 3); lumS = cv2.cvtColor((refS * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
        gx = cv2.Sobel(blur(lumS, 4), cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(blur(lumS, 4), cv2.CV_32F, 0, 1, ksize=3)
        acc = [np.array(c, np.float32) for c in broken]
        for _ in range(broken_n):
            x, y = rng.uniform(0, W - 1), rng.uniform(0, H - 1)
            if alpha is not None and alpha[int(y), int(x)] < .5: continue
            base_c = refS[int(y), int(x)]; ac = acc[rng.randrange(len(acc))]
            lum_b = base_c.mean(); col = base_c * (1 - broken_mix) + ac * broken_mix; col = col + (lum_b - col.mean()) * .6   # keep the value, change the hue
            if flow is not None and not math.isnan(flow[int(y), int(x)]): a0 = flow[int(y), int(x)] + rng.uniform(-.4, .4)
            else: a0 = math.atan2(gx[int(y), int(x)], -gy[int(y), int(x)]) + rng.uniform(-.5, .5) if abs(gx[int(y), int(x)]) + abs(gy[int(y), int(x)]) > 1e-3 else rng.uniform(-.3, .3)
            L = rng.uniform(5, 13); bend = rng.uniform(-.5, .5)
            path = skia.Path(); path.moveTo(x, y); path.quadTo(x + math.cos(a0) * L / 2 - math.sin(a0) * bend * L * .4, y + math.sin(a0) * L / 2 + math.cos(a0) * bend * L * .4, x + math.cos(a0) * L, y + math.sin(a0) * L)
            col = np.clip(col, 0, 1); paint_.setColor(skia.Color4f(float(col[0]), float(col[1]), float(col[2]), rng.uniform(.35, .7)))
            paint_.setStrokeWidth(rng.uniform(2.2, 4.2)); cv.drawPath(path, paint_)
    out = surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).astype(np.float32) / 255
    if alpha is not None:
        a = blur(alpha.astype(np.float32), 1.2); out[..., 3] = np.minimum(out[..., 3], a)
    return out

# ---------- a tiny shape kit for building references with skia (soft-edged fills)
class Ref:
    def __init__(s, W, H, bg=(1, 1, 1)):
        s.W, s.H = W, H; s.surf = skia.Surface(W, H); s.c = s.surf.getCanvas(); s.c.clear(skia.Color4f(*bg, 1))
        s.msurf = skia.Surface(W, H); s.m = s.msurf.getCanvas(); s.m.clear(skia.ColorTRANSPARENT)
    def _p(s, col, soft=0, a=1):
        p = skia.Paint(AntiAlias=True, Color=skia.Color4f(*col, a))
        if soft: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, soft))
        return p
    def grad(s, y0, y1, c0, c1):
        p = skia.Paint(Shader=skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [skia.Color4f(*c0, 1), skia.Color4f(*c1, 1)]))
        s.c.drawRect(skia.Rect(0, 0, s.W, s.H), p)
    def ell(s, cx, cy, rx, ry, col, soft=0, a=1, mask=True, rot=0):
        s.c.save(); s.c.rotate(rot, cx, cy); s.c.drawOval(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), s._p(col, soft, a)); s.c.restore()
        if mask: s.m.save(); s.m.rotate(rot, cx, cy); s.m.drawOval(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry), s._p((1, 1, 1))); s.m.restore()
    def poly(s, pts, col, soft=0, a=1, mask=True, smooth=False):
        path = skia.Path(); path.moveTo(*pts[0])
        if smooth:
            for i in range(1, len(pts)):
                mx_, my_ = (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2; path.quadTo(*pts[i - 1], mx_, my_)
        else:
            for p in pts[1:]: path.lineTo(*p)
        path.close(); s.c.drawPath(path, s._p(col, soft, a))
        if mask: s.m.drawPath(path, s._p((1, 1, 1)))
    def rect(s, x0, y0, x1, y1, col, soft=0, a=1, mask=True):
        s.c.drawRect(skia.Rect(x0, y0, x1, y1), s._p(col, soft, a))
        if mask: s.m.drawRect(skia.Rect(x0, y0, x1, y1), s._p((1, 1, 1)))
    def img(s): return s.surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)[..., :3].astype(np.float32) / 255
    def mask(s): return s.msurf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)[..., 3].astype(np.float32) / 255

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def save(arr, path, q=84):
    from PIL import Image
    Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), 'RGBA' if arr.shape[2] == 4 else 'RGB').save(path, quality=q)
