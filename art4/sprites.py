"""Tiny painted marks for the menu: a rose, a bougainvillea sprig, a lavender sprig, a butterfly."""
import math, random
from painter import Ref, paint, hexc, save
S = 160
def rose():
    r = Ref(S, S); R = random.Random(2)
    r.ell(48, 110, 30, 12, hexc('#7FAE78'), rot=-30); r.ell(112, 110, 30, 12, hexc('#8DBB82'), rot=30)
    for i, (rad, col) in enumerate([(42, '#F27C9E'), (34, '#F49AB4'), (26, '#E8648C'), (18, '#F7B3C8'), (10, '#E2577F')]):
        for j in range(6):
            a = j / 6 * 6.283 + i; r.ell(80 + math.cos(a) * rad * .35, 80 + math.sin(a) * rad * .3, rad * .55, rad * .45, hexc(col))
    return r
def bougainvillea():
    r = Ref(S, S)
    r.ell(80, 120, 50, 9, hexc('#6E9E64'), rot=-12)
    for cx, cy, rot in [(56, 78, -20), (82, 62, 0), (108, 80, 22)]:
        for k in range(3):
            a = math.radians(rot + k * 120 - 90); r.ell(cx + math.cos(a) * 12, cy + math.sin(a) * 12, 15, 11, hexc(['#E0418F', '#F06AAE', '#EB5A9F'][k]), rot=math.degrees(a))
        r.ell(cx, cy, 4, 4, hexc('#FFF7E6'))
    return r
def lavender():
    r = Ref(S, S)
    r.poly([(20, 128), (140, 40), (142, 44), (22, 132)], hexc('#7FA36E'))
    for i in range(14):
        t = i / 13; x = 70 + t * 70; y = 92 - t * 52
        for s in (-1, 1): r.ell(x + s * 5, y + s * 3, 6 - t * 2, 9 - t * 3, hexc(['#9A82DA', '#B7A2EC', '#8C74D0'][i % 3]), rot=-38)
    return r
def butterfly():
    r = Ref(S, S)
    for s in (-1, 1):
        r.ell(80 + s * 34, 60, 34, 30, hexc('#F4B3CC'), rot=s * -20); r.ell(80 + s * 26, 104, 22, 20, hexc('#C9B6EE'), rot=s * 20)
        r.ell(80 + s * 40, 54, 12, 10, hexc('#FCE3EC'), mask=False)
    r.ell(80, 82, 6, 34, hexc('#7E6A8E'))
    return r
if __name__ == '__main__':
    for name, f in dict(rose=rose, bougainvillea=bougainvillea, lavender=lavender, butterfly=butterfly).items():
        r = f(); out = paint(r.img(), alpha=r.mask(), radii=(4, 2, 1.2), T=.02, maxlen=4, op=.9, jitter=.9, seed=5, under_blur=2)
        save(out, f'/home/claude/paint/out/m-{name}.webp', 92); print(name)
