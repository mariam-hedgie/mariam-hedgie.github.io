"""World B, second try: sky, rounded lilac mountains, a fluffy forest, then the flower garden. Colours taken from her references."""
import sys, math, random
import numpy as np, cv2
from painter import Ref, paint, hexc, save, blur

P = {
 'day': dict(sky=['#7FB0E2', '#A9C8EC', '#E6D7EF', '#F7D6C8'], cloud=('#FFFFFF', '#F4D8E5', '#C9C3EA'),
             mtn=['#BDB6E6', '#A69CDA', '#9188CC'], mshade='#7F76BA', snow='#FFFFFF', snowwarm='#FBE3D8', snowsh='#E2DDF6', mist='#EEE7F7',
             tree=['#8DBA7A', '#7DAF86', '#6FA7A0', '#9CC27C'], treehi=['#BEDB86', '#D3E596'], treesh='#8E86C4', blossom=['#F4BCD0', '#F7CFDC'], trunk='#9C7F94', poplar='#6E9C88',
             grass=['#9CCB72', '#B4D57A', '#86BC7C', '#A7CF8A'], path='#F3D2C2', pathlit='#FFF0E6', pathsh='#C4B2E6',
             bou=['#E0418F', '#F06AAE', '#F48CC0'], rose=['#F27C9E', '#E8505A', '#F7B3C8'], lav=['#9A82DA', '#B7A2EC'], white='#FFF7EE', yellow='#F7D35A', fmn=['#A9C8F0', '#BFD6F6', '#94B6EA'], leaf='#6E9E64', arch='#FFF8F0',
             broken=['#F7C9B6', '#C9BEEB', '#F2B7CB', '#A9CDEB', '#F6E3A1', '#A8D49A'], moon=None),
 'night': dict(sky=['#121636', '#1F2150', '#3A3468', '#5A4A7E'], cloud=('#5A5488', '#4B4678', '#3A3666'),
             mtn=['#56528E', '#4A4682', '#3E3A74'], mshade='#33306A', snow='#E2DEF8', snowwarm='#CFC8F0', snowsh='#8A86C0', mist='#3E3A6C',
             tree=['#2E5250', '#355C54', '#264A4A', '#3A5E50'], treehi=['#4C7464', '#5A8270'], treesh='#2A2860', blossom=['#8E6A92', '#A07CA2'], trunk='#4A3E5E', poplar='#284A48',
             grass=['#2E4E48', '#3A5A4C', '#284640', '#345448'], path='#9C8DB2', pathlit='#B6A8CC', pathsh='#6A5F96',
             bou=['#A0457E', '#B45A92', '#C27AA6'], rose=['#A65A78', '#9A3F52', '#B88AA2'], lav=['#6E62A8', '#8478BC'], white='#CFC8E2', yellow='#B8A66E', fmn=['#5E70A8', '#6E80B8'], leaf='#2C4A44', arch='#A9A3C6',
             broken=['#5B5096', '#7A5E96', '#3F5E8A', '#8A7AB8', '#2F5A5A', '#9A86C8'], moon='#FFF6E4'),
}
def build(mode, W=1600, H=4800, seed=11):
    k_ = W / 1200
    C = P[mode]; h = hexc; R = random.Random(seed); r = Ref(W, H)
    sk = C['sky']; r.grad(0, H * .17, h(sk[0]), h(sk[1])); r.c.save(); r.c.translate(0, 0)
    import skia
    p = skia.Paint(Shader=skia.GradientShader.MakeLinear([(0, H * .14), (0, H * .3)], [skia.Color4f(*h(sk[1]), 1), skia.Color4f(*h(sk[2]), 1), skia.Color4f(*h(sk[3]), 1)]))
    r.c.drawRect(skia.Rect(0, H * .14, W, H * .34), p); r.c.restore()
    if C['moon']:
        r.ell(W * .74, H * .06, 160, 160, h('#FFE9C0'), soft=80, a=.18, mask=False); r.ell(W * .74, H * .06, 46, 46, h(C['moon']), soft=2, mask=False)
    # clouds: white tops, pink bellies, lavender shadow underneath
    for k in range(11):
        cx, cy, s = R.uniform(-50, W + 50), H * R.uniform(.02, .2), R.uniform(.7, 1.4) * k_
        top, belly, shade = (h(x) for x in C['cloud'])
        for j in range(5): r.ell(cx + R.uniform(-90, 90) * s, cy + 14 * s, R.uniform(60, 100) * s, R.uniform(16, 24) * s, shade, soft=14, a=.6, mask=False)
        for j in range(7): r.ell(cx + R.uniform(-100, 100) * s, cy + R.uniform(-4, 10) * s, R.uniform(50, 90) * s, R.uniform(22, 34) * s, belly, soft=12, a=.75, mask=False)
        for j in range(6): r.ell(cx + R.uniform(-80, 70) * s, cy - R.uniform(6, 22) * s, R.uniform(38, 70) * s, R.uniform(18, 30) * s, top, soft=10, a=.85, mask=False)
    # mountains: three rounded ranges, the far one palest; snow caps with a scalloped edge, warm light on the left, lilac shade on the right
    def ridge(base, amp, col, n, sd, snow):
        Rr = random.Random(sd); xs = np.linspace(-80, W + 80, 400); ys = np.full_like(xs, base); peaks = []
        for i in range(n):
            px = -60 + (W + 120) * (i + Rr.uniform(.2, .8)) / n; pa = Rr.uniform(.3, 1) * amp; pw = Rr.uniform(150, 240); peaks.append((px, pw, pa))
        hsum = sum(pa * np.exp(-((xs - px) / pw) ** 2) for px, pw, pa in peaks); hmax = np.max([pa * np.exp(-((xs - px) / pw) ** 2) for px, pw, pa in peaks], axis=0)
        ys = base - (hmax * .75 + np.minimum(hsum, amp) * .25) - 40
        peaks = [(px, pw) for px, pw, pa in peaks]
        pts = [(x, y) for x, y in zip(xs, ys)] + [(W + 80, H), (-80, H)]; r.poly(pts, h(col), mask=False)
        for px, pw in peaks:   # soft shade on the right flank of each peak
            i = int(np.argmin(np.abs(xs - px))); py = ys[i]
            for k2 in range(5): r.ell(px + pw * (.35 + .12 * k2), py + (base - py) * (.25 + .14 * k2), pw * .32, (base - py) * .22, h(C['mshade']), soft=26, a=.28, mask=False)
        if snow:
            Rn = np.random.RandomState(sd); nz = np.convolve(Rn.rand(len(xs)), np.ones(9) / 9, 'same')
            hgt = base - ys; thr = amp * .5; d = np.clip(hgt - thr, 0, None) * .55 * (.75 + .5 * nz)
            top_pts = list(zip(xs, ys)); bot_pts = list(zip(xs, ys + d))
            segs = []; cur = []
            for i in range(len(xs)):
                if d[i] > 2: cur.append(i)
                elif cur: segs.append(cur); cur = []
            if cur: segs.append(cur)
            slope = np.gradient(ys)
            for seg in segs:
                r.poly([top_pts[i] for i in seg] + [bot_pts[i] for i in seg[::-1]], h(C['snow']), soft=3, smooth=True, mask=False)
                sh = [i for i in seg if slope[i] > 0]
                if len(sh) > 2: r.poly([top_pts[i] for i in sh] + [(xs[i], ys[i] + d[i] * .9) for i in sh[::-1]], h(C['snowsh']), soft=10, a=.6, mask=False)
                wm = [i for i in seg if slope[i] < 0]
                if len(wm) > 2: r.poly([top_pts[i] for i in wm] + [(xs[i], ys[i] + d[i] * .6) for i in wm[::-1]], h(C['snowwarm']), soft=10, a=.55, mask=False)
        if False:
            for px, pw in peaks:
                i = int(np.argmin(np.abs(xs - px))); py = ys[i]
                if base - py < amp * .72: continue
                line = py + (base - py) * .24; top = [(x, y) for x, y in zip(xs, ys) if y < line and abs(x - px) < pw * .75]
                if len(top) < 4: continue
                edge = []; n2 = 9
                for j in range(n2 + 1):
                    x = top[-1][0] - (top[-1][0] - top[0][0]) * j / n2; edge.append((x, line + (10 if j % 2 else -6) + Rr.uniform(-4, 4)))
                r.poly(top + edge, h(C['snow']), soft=2, mask=False)
                r.poly([(x, y) for x, y in top if x < px] + [(px, line), (top[0][0], line)], h(C['snowwarm']), soft=8, a=.7, mask=False)
                r.poly([(x, y) for x, y in top if x > px] + [(top[-1][0], line), (px, line)], h(C['snowsh']), soft=8, a=.7, mask=False)
    ridge(H * .33, 520 * k_, C['mtn'][0], 6, 2, True); r.rect(0, H * .3, W, H * .36, h(C['mist']), soft=40, a=.35, mask=False)
    ridge(H * .38, 430 * k_, C['mtn'][1], 5, 5, True); r.rect(0, H * .35, W, H * .41, h(C['mist']), soft=40, a=.4, mask=False)
    ridge(H * .43, 300 * k_, C['mtn'][2], 6, 9, True)
    r.rect(0, H * .41, W, H * .47, h(C['mist']), soft=50, a=.55, mask=False)
    # the forest: rows of round, fluffy trees; back rows paler (into the mist), front rows richer
    r.rect(0, H * .5, W, H * .72, h(C['tree'][2]), mask=False); r.rect(0, H * .46, W, H * .52, h(C['tree'][2]), soft=40, a=.7, mask=False)
    rows = [(.46, .5, .55, .55), (.5, .55, .7, .4), (.54, .6, .85, .25), (.58, .65, 1.0, .12), (.62, .7, 1.15, 0)]
    for y0, y1, s, fade in rows:
        for k in range(int(28 / s)):
            x = R.uniform(-60, W + 60); y = H * R.uniform(y0, y1); kind = R.random(); s_ = s; s = s_ * k_
            mix = lambda c: tuple(np.array(h(c)) * (1 - fade) + np.array(h(C['mist'])) * fade)
            if kind < .14:   # poplar
                r.ell(x, y - 120 * s, 26 * s, 120 * s, mix(C['poplar']), soft=3, mask=False); s = s_; continue
            col = C['blossom'] if kind > .88 else C['tree']; cr = R.uniform(46, 70) * s
            r.rect(x - 5 * s, y - cr * .2, x + 5 * s, y + cr * .5, mix(C['trunk']), mask=False)
            for j in range(7):
                a = j / 7 * 6.283; r.ell(x + math.cos(a) * cr * .55, y - cr + math.sin(a) * cr * .45, cr * .55, cr * .5, mix(R.choice(col)), soft=3, mask=False)
            r.ell(x + cr * .35, y - cr * .7, cr * .5, cr * .45, mix(C['treesh']), soft=10, a=.35, mask=False)
            hi = C['blossom'][1] if kind > .88 else R.choice(C['treehi'])
            r.ell(x - cr * .3, y - cr * 1.25, cr * .42, cr * .32, mix(hi), soft=8, a=.75, mask=False); s = s_
        r.rect(0, H * y1 - 30, W, H * y1 + 30, h(C['mist']), soft=40, a=.18 + fade * .3, mask=False)
    # the garden floor
    r.rect(0, H * .69, W, H, h(C['grass'][0]), mask=False); r.rect(0, H * .67, W, H * .72, h(C['grass'][0]), soft=30, a=.8, mask=False)
    for k in range(120): r.ell(R.uniform(0, W), R.uniform(H * .7, H), R.uniform(60, 200), R.uniform(12, 30), h(R.choice(C['grass'])), soft=14, a=.55, mask=False)
    # a path that winds down toward you, peach in the light and lilac in the shade
    path = []; shade = []
    for j in range(60):
        t = j / 59; y = H * (.705 + .295 * t); cx = W * (.52 + .16 * math.sin(t * 3.4 + .4)); w = (14 + 380 * t ** 1.4) * k_
        path.append((cx - w, y)); shade.append((cx + w * .35, y))
    path_r = [(x + 2 * (x2 - x) * 0 + (2 * (14 + 380 * (j / 59) ** 1.4) * k_), y) for j, ((x, y), (x2, _)) in enumerate(zip(path, shade))]
    # no path: an open meadow. A sunlit glade of softer grass where the animals play, wildflowers everywhere else
    for k in range(90):
        t = R.random() ** .7; j = int(t * 59); x0, y0 = path[j]; x1 = path_r[j][0]
        r.ell(R.uniform(x0 - 80, x1 + 80), y0, R.uniform(60, 160) * (t + .3) * k_, R.uniform(10, 24) * (t + .3) * k_, h(R.choice([C['grass'][1], C['grass'][3], C['pathlit']])), soft=16, a=.35, mask=False)
    def bed(x, y, s, kind):
        r.ell(x, y, 60 * s, 34 * s, h(C['leaf']), soft=4, mask=False)
        if kind == 'lav':
            for i in range(int(26 * s)):
                bx = x + R.uniform(-56, 56) * s; by = y - R.uniform(0, 26) * s; r.ell(bx, by - 18 * s, 4 * s, 18 * s, h(R.choice(C['lav'])), soft=1.5, mask=False)
        else:
            if kind == 'fmn':
                for i in range(int(30 * s)):
                    a = R.uniform(0, 6.283); rr = R.uniform(0, 1) ** .6; r.ell(x + math.cos(a) * 56 * s * rr, y - 8 * s + math.sin(a) * 26 * s * rr, 4 * s, 4 * s, h(R.choice(C['fmn'])), soft=1, mask=False)
                return
            pal = C['bou'] if kind == 'bou' else C['rose']
            for i in range(int(40 * s)):
                a = R.uniform(0, 6.283); rr = R.uniform(0, 1) ** .6
                r.ell(x + math.cos(a) * 58 * s * rr, y - 10 * s + math.sin(a) * 30 * s * rr, R.uniform(5, 10) * s, R.uniform(4, 8) * s, h(R.choice(pal + [C['white']] * (kind == 'rose'))), soft=1.2, mask=False)
    for k in range(230):
        t = R.uniform(0, 1); y = H * (.72 + .28 * t); j = int(min(59, max(0, t * 59))); left, right = path[j][0], path_r[j][0]
        x = R.uniform(-40, W + 40); s = (.4 + 1.3 * t) * k_; inside = left - 20 < x < right + 20
        if inside and R.random() < .7: continue
        bed(x, y, s * (.7 if inside else 1), R.choice(['fmn', 'fmn', 'lav'] if inside else ['lav', 'lav', 'lav', 'rose', 'rose', 'bou', 'fmn']))
    # a boulevard: rose and bougainvillea arches over the path, receding into the distance
    def arch(t):
        j = int(t * 59); ay = path[j][1]; sc = .35 + 1.15 * t; cx_ = W * (.12 if t < .5 else .88); ax0, ax1 = cx_ - 120 * sc, cx_ + 120 * sc; top = ay - 420 * sc
        for x in (ax0, ax1): r.rect(x - 11 * sc, top + 70 * sc, x + 11 * sc, ay + 30 * sc, h(C['arch']), mask=False)
        r.poly([(ax0 - 14 * sc, top + 80 * sc), ((ax0 + ax1) / 2, top - 8 * sc), (ax1 + 14 * sc, top + 80 * sc), (ax1 - 8 * sc, top + 90 * sc), ((ax0 + ax1) / 2, top + 24 * sc), (ax0 + 8 * sc, top + 90 * sc)], h(C['arch']), smooth=True, mask=False)
        for k in range(int(200 * sc)):
            u = R.random(); along = R.random()
            if along < .55: x = ax0 + (ax1 - ax0) * u; y = top + 80 * sc - 80 * sc * math.sin(math.pi * u) + R.uniform(-34, 34) * sc
            else: x = R.choice([ax0, ax1]) + R.uniform(-38, 38) * sc; y = top + 80 * sc + u * (ay - top - 50 * sc)
            col = h(C['leaf']) if R.random() < .3 else h(R.choice(C['bou'] + C['rose'] + C['bou']))
            r.ell(x, y, R.uniform(8, 18) * sc, R.uniform(6, 15) * sc, col, soft=1.5, mask=False)
    def finish():
        flow = np.full((H, W), np.nan, np.float32); yy = np.arange(H)[:, None]
        noise = cv2.resize(np.random.RandomState(seed).rand(H // 40 + 1, W // 40 + 1).astype(np.float32), (W, H))
        m = np.broadcast_to(yy > H * .7, (H, W)); flow[m] = (-math.pi / 2 + (noise - .5) * 1.0)[m]
        return r.img(), flow, C['broken'], path, path_r
    for t in (.3, .62): arch(t)
    return_flow = True
    if return_flow:
        return finish()
    t = .62; j = int(t * 59); ay = path[j][1]; ax0, ax1 = path[j][0] - 70, path_r[j][0] + 70; top = ay - 520
    for x in (ax0, ax1): r.rect(x - 14, top + 80, x + 14, ay + 40, h(C['arch']), mask=False)
    r.poly([(ax0 - 18, top + 90), ((ax0 + ax1) / 2, top - 10), (ax1 + 18, top + 90), (ax1 - 10, top + 100), ((ax0 + ax1) / 2, top + 28), (ax0 + 10, top + 100)], h(C['arch']), smooth=True, mask=False)
    for k in range(260):
        u = R.random(); along = R.random()
        if along < .55: x = ax0 + (ax1 - ax0) * u; y = top + 90 - 90 * math.sin(math.pi * u) + R.uniform(-40, 40)
        else: x = R.choice([ax0, ax1]) + R.uniform(-46, 46); y = top + 90 + u * (ay - top - 60)
        col = h(C['leaf']) if R.random() < .3 else h(R.choice(C['bou'] + C['rose'] + C['bou']))
        r.ell(x, y, R.uniform(10, 22), R.uniform(8, 18), col, soft=1.5, mask=False)
    flow = np.full((H, W), np.nan, np.float32); yy = np.arange(H)[:, None]
    noise = cv2.resize(np.random.RandomState(seed).rand(H // 40 + 1, W // 40 + 1).astype(np.float32), (W, H))
    m = np.broadcast_to(yy > H * .7, (H, W)); flow[m] = (-math.pi / 2 + (noise - .5) * 1.0)[m]
    return r.img(), flow, C['broken']

if __name__ == '__main__':
    mode = sys.argv[1]; ref, flow, br, path, path_r = build(mode)
    out = paint(ref, radii=(32, 16, 8, 4), T=.05, maxlen=13, curv=.5, op=.84, jitter=1.5, seed=3, flow=flow, broken=[hexc(c) for c in br], broken_n=130000, broken_mix=.5)
    rgb = np.clip(out[..., :3], 0, 1)
    hsv = cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2HSV); hsv[..., 1] *= .74 if mode == 'day' else .8; hsv[..., 2] = hsv[..., 2] * .9 + .1 if mode == 'day' else hsv[..., 2]
    rgb = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB); rgb = blur(rgb, .45)
    np.save(f'/home/claude/paint/out/w-{mode}.npy', rgb.astype(np.float16)); import json; json.dump({'path': path, 'path_r': path_r}, open(f'/home/claude/paint/out/w-{mode}-path.json', 'w'))
    print(mode, 'painted')
