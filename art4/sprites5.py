"""Scene props the animals use: bushes to hide behind, grass tufts in front of their feet, snow drifts on the peaks, and the skills tree."""
import math, random, json
from painter import Ref, paint, hexc, save
O = '/home/claude/paint/out/s5/'
import os; os.makedirs(O, exist_ok=True)
DAY = dict(leaf=['#7FAE78', '#8DBB82', '#6E9E64', '#A3C98A'], rose=['#F27C9E', '#F49AB4', '#F7B3C8', '#FFF4F0'], bou=['#E0418F', '#F06AAE', '#F48CC0'], lav=['#9A82DA', '#B7A2EC', '#8C74D0'],
           fmn=['#A9C8F0', '#BFD6F6'], grass=['#9CCB72', '#B4D57A', '#86BC7C'], snow=['#FFFFFF', '#F4F0FB', '#FBE8E0'], snowsh='#D8D2F0', trunk='#A88A9C', canopy=['#9CC48A', '#B4D58E', '#8DBA7A'], bloss=['#F4BCD0', '#F7CFDC', '#FFFFFF'])
NIGHT = dict(leaf=['#2E5250', '#355C54', '#264A4A', '#3E6458'], rose=['#A65A78', '#B87A94', '#C29AB0', '#CFC8E2'], bou=['#A0457E', '#B45A92', '#C27AA6'], lav=['#6E62A8', '#8478BC', '#5E52A0'],
           fmn=['#5E70A8', '#6E80B8'], grass=['#2E4E48', '#3A5A4C', '#284640'], snow=['#E2DEF8', '#D2CCF0', '#CFC8F0'], snowsh='#8A86C0', trunk='#5A4E6E', canopy=['#355C54', '#3E6458', '#2E5250'], bloss=['#8E6A92', '#A07CA2', '#CFC8E2'])
def go(r, name, rad=(5, 2.5, 1.3)):
    out = paint(r.img(), alpha=r.mask(), radii=rad, T=.02, maxlen=5, op=.9, jitter=.9, seed=5, under_blur=2); save(out, O + name + '.webp', 88)
def bush(C, kind, seed):
    R = random.Random(seed); r = Ref(320, 220)
    for i in range(16): r.ell(160 + R.uniform(-110, 110), 150 + R.uniform(-50, 40), R.uniform(30, 52), R.uniform(24, 40), hexc(R.choice(C['leaf'])))
    r.ell(160, 196, 140, 22, hexc(C['leaf'][2]))
    pal = C[kind]
    for i in range(70 if kind != 'lav' else 0):
        a = R.uniform(0, 6.283); rr = R.uniform(0, 1) ** .6; r.ell(160 + math.cos(a) * 120 * rr, 140 + math.sin(a) * 60 * rr - 10, R.uniform(7, 13), R.uniform(6, 11), hexc(R.choice(pal)), mask=False)
    if kind == 'lav':
        for i in range(60):
            x = 160 + R.uniform(-125, 125); y = 150 + R.uniform(-30, 30); r.ell(x, y - 50, 5, 26, hexc(R.choice(pal)), rot=(x - 160) * .15, mask=True)
    return r
def tuft(C, seed):
    R = random.Random(seed); r = Ref(240, 90)
    for i in range(46):
        x = R.uniform(20, 220); hgt = R.uniform(30, 70); r.poly([(x - 5, 88), (x + R.uniform(-14, 14), 88 - hgt), (x + 5, 88)], hexc(R.choice(C['grass'])))
    for i in range(7): r.ell(R.uniform(30, 210), R.uniform(50, 76), 6, 6, hexc(R.choice(C['fmn'] + C['rose'][:1])), mask=False)
    return r
def drift(C, seed):
    R = random.Random(seed); r = Ref(420, 160)
    for i in range(9): r.ell(210 + R.uniform(-150, 150), 120 + R.uniform(-30, 20), R.uniform(50, 90), R.uniform(26, 44), hexc(R.choice(C['snow'])))
    r.ell(260, 140, 150, 22, hexc(C['snowsh']), soft=10, a=.6, mask=False); r.ell(160, 96, 90, 16, hexc(C['snow'][2]), soft=10, a=.6, mask=False)
    return r
BR = [(-1, .30, '#ml'), (1, .30, ''), (-1, .52, ''), (1, .52, ''), (-1, .74, ''), (1, .74, '')]
def tree(C):   # six branches: three left, three right; returns the canopy centres for the page
    r = Ref(900, 760); R = random.Random(3); T = hexc(C['trunk']); cs = []
    def limb(x0, y0, x1, y1, w0, w1, bend):
        for k in range(40):
            t = k / 39; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t - math.sin(t * math.pi) * bend; w = w0 + (w1 - w0) * t; r.ell(x, y, w, w, T)
    limb(450, 770, 450, 170, 46, 16, 0); r.ell(450, 752, 80, 18, T)
    for i, (sd, t, _) in enumerate(BR):
        y0 = 720 - t * 620; x1 = 450 + sd * (330 - t * 70); y1 = y0 - 90
        limb(450, y0, x1, y1, 15, 6, 40); cs.append((x1, y1))
    for (x, y) in [(450, 150), (330, 200), (570, 200)] + cs:
        for j in range(11): r.ell(x + R.uniform(-80, 80), y + R.uniform(-50, 40), R.uniform(40, 62), R.uniform(32, 46), hexc(R.choice(C['canopy'])))
        for j in range(18): r.ell(x + R.uniform(-90, 90), y + R.uniform(-55, 40), 7, 6, hexc(R.choice(C['bloss'])), mask=False)
    return r, cs
if __name__ == '__main__':
    meta = {}
    for mode, C in (('day', DAY), ('night', NIGHT)):
        for k, kind in enumerate(('rose', 'bou', 'lav', 'rose')): go(bush(C, kind, k), f'bush{k}-{mode}')
        for k in range(2): go(tuft(C, k), f'tuft{k}-{mode}', (3, 1.6, 1))
        go(drift(C, 1), f'drift-{mode}'); r, cs = tree(C); go(r, f'tree-{mode}', (8, 4, 2)); meta['tree'] = [[round(x / 900, 3), round(y / 760, 3)] for x, y in cs]
        print(mode)
    json.dump(meta, open(O + 'meta.json', 'w'))
