"""Side-view, jointed, fluffy animals. One generator, many species. Each part is painted on its own so the page can move it.
Coordinates: a 400 x 320 box, facing right, ground at y = 300. Output: out/rig/<species>/<part>.webp and out/rig/rigs.json"""
import sys, math, json, random, pathlib
import numpy as np, skia
from painter import Ref, paint, hexc, save, blur
OUT = pathlib.Path('/home/claude/paint/out/rig'); OUT.mkdir(parents=True, exist_ok=True)
CW, CH, GY = 400, 320, 300
BR = [hexc(c) for c in ('#F7C9B6', '#C9BEEB', '#F2B7CB', '#A9CDEB', '#F6E3A1')]
LAV = hexc('#DCD4EE')

def shade(c, k): return tuple(max(0, min(1, x * k)) for x in c)
def mixc(a, b, t): return tuple(x * (1 - t) + y * t for x, y in zip(a, b))
def cloud(r, cx, cy, rx, ry, col, n=14, bump=.2, rot=0, fluffy=True):
    r.ell(cx, cy, rx, ry, col, rot=rot)
    if fluffy:
        for i in range(n):
            a = i / n * 6.283; r.ell(cx + math.cos(a) * rx * .93, cy + math.sin(a) * ry * .93, rx * bump, ry * bump, col)

def face(arr, fs, closed=False):
    rgba = (np.clip(arr, 0, 1) * 255).astype(np.uint8).copy(); surf = skia.Surface(rgba, colorType=skia.kRGBA_8888_ColorType); c = surf.getCanvas()
    def p(col, a, b):
        q = skia.Paint(AntiAlias=True, Color=skia.Color4f(*hexc(col), a))
        if b: q.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, b))
        return q
    for f in fs:
        k, x, y, s = f[:4]; col = f[4] if len(f) > 4 else '#3B2F3F'
        if k == 'eye':
            if closed:
                q = p('#4A3A48', .8, .5); q.setStyle(skia.Paint.kStroke_Style); q.setStrokeWidth(s * .32); q.setStrokeCap(skia.Paint.kRound_Cap)
                path = skia.Path(); path.moveTo(x - s * .85, y + s * .25); path.quadTo(x, y - s * .85, x + s * .85, y + s * .25); c.drawPath(path, q)
            else:
                c.drawOval(skia.Rect(x - s * .78, y - s, x + s * .78, y + s), p(col, .9, s * .2))
                if col != '#3B2F3F': c.drawCircle(x + s * .1, y + s * .1, s * .45, p('#2E2638', .85, s * .12))
                c.drawCircle(x + s * .2, y - s * .38, s * .3, p('#FFFFFF', .85, s * .12)); c.drawCircle(x - s * .25, y + s * .35, s * .12, p('#FFFFFF', .45, s * .06))
        elif k == 'blush': c.drawOval(skia.Rect(x - s * 1.6, y - s * .95, x + s * 1.6, y + s * .95), p('#F48FAF', .62, s * .55))
        elif k == 'nose': c.drawOval(skia.Rect(x - s, y - s * .75, x + s, y + s * .75), p(col if col != '#3B2F3F' else '#4E3C48', .88, s * .3))
        elif k == 'mouth':
            q = p('#5A4450', .5, .5); q.setStyle(skia.Paint.kStroke_Style); q.setStrokeWidth(max(1.3, s * .26)); q.setStrokeCap(skia.Paint.kRound_Cap)
            path = skia.Path(); path.moveTo(x - s * 1.1, y - s * .35); path.quadTo(x - s * .2, y + s * .95, x + s * .6, y - s * .1); c.drawPath(path, q)
        elif k == 'whisk':
            q = p('#A69CB0' if len(f) <= 4 else col, .6, .3); q.setStyle(skia.Paint.kStroke_Style); q.setStrokeWidth(1.1)
            for dy_ in (-.6, 0, .6):
                path = skia.Path(); path.moveTo(x, y + dy_ * s * .3); path.quadTo(x + s * .9, y + dy_ * s * .55 - s * .08, x + s * 1.7, y + dy_ * s * .9); c.drawPath(path, q)
        elif k == 'smile':
            c.drawOval(skia.Rect(x - s * .9, y - s * .2, x + s * .9, y + s * 1.1), p('#6A4050', .85, .6)); c.drawOval(skia.Rect(x - s * .5, y + s * .35, x + s * .55, y + s * 1.05), p('#F48FAF', .95, .6))
        elif k == 'tear': c.drawOval(skia.Rect(x - s * .45, y - s * .2, x + s * .45, y + s * 1.6), p(col, .7, s * .25))
        elif k == 'ring': c.drawCircle(x, y, s * 1.25, p('#FFFFFF', .95, s * .15))
        elif k == 'spot': c.drawOval(skia.Rect(x - s, y - s * .75, x + s, y + s * .75), p(col, .5, s * .4))
        elif k == 'bow':
            for dx in (-1, 1): c.drawOval(skia.Rect(x + dx * s * 1.1 - s * .9, y - s * .6, x + dx * s * 1.1 + s * .9, y + s * .6), p('#F48FB1', .95, 1))
            c.drawCircle(x, y, s * .42, p('#E56F9A', 1, .8))
    return surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).astype(np.float32) / 255

def render(ref, centre, fine=False, feats_=None, closed=False):
    out = paint(ref.img(), alpha=ref.mask(), radii=(5, 2.5, 1.4), T=.02, maxlen=5, curv=.5, op=.9, jitter=.8, seed=4, fur=centre, under_blur=2.5, broken=BR, broken_n=260, broken_mix=.3)
    if feats_: out = face(out, feats_, closed)
    return out

def crop(arr):
    a = arr[..., 3]; ys, xs = np.where(a > .02)
    if not len(xs): return arr[:2, :2], 0, 0
    x0, x1, y0, y1 = max(0, xs.min() - 2), min(arr.shape[1], xs.max() + 3), max(0, ys.min() - 2), min(arr.shape[0], ys.max() + 3)
    return arr[y0:y1, x0:x1], int(x0), int(y0)

# -------------------------------------------------- the generic quadruped
def quad(sp):
    """sp: dict of species parameters. Returns {part: (Ref, centre, pivot, feats)}"""
    F = hexc(sp['fur']); B = hexc(sp.get('belly', sp['fur'])); A = hexc(sp.get('accent', sp['fur'])); FD = mixc(shade(F, .88), LAV, .25)
    fl = sp.get('fluffy', True); bw, bh = sp['bw'], sp['bh']; cx, cy = 200, sp.get('by', 214)
    legL, legT = sp['legL'], sp['legT']; parts = {}
    sh_x, hip_x = cx + bw * .58, cx - bw * .52; sh_y = hip_y = cy + bh * .25
    def leg(x, y, col, kind):
        r = Ref(CW, CH); fy = GY - 4
        if kind == 'hind_bunny':
            r.ell(x + 4, y + 2, bw * .4, bh * .52, col); r.ell(x + 16, fy - 2, legT * 1.9, legT * .75, col); r.ell(x + 8, (y + fy) / 2 + 4, legT * 1.3, (fy - y) / 2, col)
        else:
            r.ell(x, (y + fy) / 2, legT, (fy - y) / 2 + legT * .4, col); r.ell(x + legT * .35, fy, legT * 1.15, legT * .7, col)
            if sp.get('socks'): r.ell(x + legT * .35, fy - 2, legT * 1.1, legT * .9, hexc(sp['socks']), mask=False)
        return r
    hk = 'hind_bunny' if sp.get('gait') == 'hop' else 'leg'
    parts['legBF'] = (leg(hip_x + 14, hip_y, FD, hk), (hip_x + 14, hip_y + 20), (hip_x + 14, hip_y), None)
    parts['legFF'] = (leg(sh_x + 10, sh_y, FD, 'leg'), (sh_x + 10, sh_y + 20), (sh_x + 10, sh_y), None)
    # tail
    tr = Ref(CW, CH); tx, ty = cx - bw * .95, cy - bh * .25; tk = sp.get('tail', 'pom'); TC = hexc(sp.get('tailc', sp['fur']))
    if tk == 'pom': cloud(tr, tx - 6, ty + 6, 16, 15, TC, 10, .3)
    elif tk == 'plume': cloud(tr, tx - 30, ty - 30, 44, 22, TC, 12, .3, rot=-35); cloud(tr, tx - 4, ty - 6, 20, 14, TC, 8, .3)
    elif tk == 'curl': cloud(tr, tx + 10, ty - 40, 34, 26, TC, 12, .3, rot=-10)
    elif tk == 'long': tr.ell(tx - 44, ty + 14, 54, 15, TC, rot=-18); tr.ell(tx - 92, ty + 26, 14, 12, hexc(sp.get('tailtip', sp.get('tailc', sp['fur']))))
    elif tk == 'brush': cloud(tr, tx - 42, ty + 22, 56, 22, TC, 12, .26, rot=-14); tr.ell(tx - 92, ty + 34, 16, 13, hexc(sp.get('tailtip', '#FFF6EE')))
    elif tk == 'ringed':
        cloud(tr, tx - 40, ty + 20, 52, 20, TC, 12, .22, rot=-12)
        for k in range(3): tr.ell(tx - 22 - k * 24, ty + 14 + k * 5, 7, 19, hexc(sp['ring']), rot=-12, mask=False)
    elif tk == 'squirrel': cloud(tr, tx - 14, ty - 70, 46, 86, TC, 16, .22, rot=-12)
    elif tk == 'stub': tr.ell(tx, ty + 4, 8, 7, TC)
    elif tk == 'spotted':
        cloud(tr, tx - 60, ty + 24, 72, 20, TC, 12, .2, rot=-10)
    tr.ell(tx + 16, ty + 6, 18, 15, TC)   # root tucked under the body
    parts['tail'] = (tr, (tx, ty), (tx + 4, ty + 2), [('spot', tx - 30 - k * 26, ty + 20 + k * 4, 5, '#8A8496') for k in range(3)] if tk == 'spotted' else None)
    # body
    br = Ref(CW, CH)
    if sp.get('gait') == 'hop': cloud(br, cx - bw * .45, cy + bh * .15, bw * .6, bh * .85, F, 12, .14, fluffy=fl)
    cloud(br, cx, cy, bw, bh, F, 16, .16, fluffy=fl)
    if sp.get('skirt'):
        for i in range(9): br.ell(cx - bw * .9 + i * bw * .23, GY - 22, bw * .16, 24, F)
        br.rect(cx - bw * .95, cy, cx + bw * .95, GY - 20, F)
    br.ell(cx + bw * .25, cy + bh * .35, bw * .5, bh * .5, B, soft=6, mask=False)
    br.ell(cx - bw * .15, cy - bh * .55, bw * .62, bh * .3, mixc(F, (1, .98, .93), .55), soft=14, a=.7, mask=False)
    br.ell(cx - bw * .1, cy + bh * .7, bw * .8, bh * .3, LAV, soft=12, a=.45, mask=False)
    if sp.get('ruff'): cloud(br, cx + bw * .7, cy - bh * .3, bh * .75, bh * .8, B, 12, .26)
    if sp.get('hump'): br.ell(cx - bw * .2, cy - bh * .6, bw * .5, bh * .4, F)
    feats_b = [('spot', cx + dx * bw, cy + dy * bh, 7 + (i % 3) * 2, sp.get('spotc', '#8A8496')) for i, (dx, dy) in enumerate([(-.5, -.3), (-.1, -.45), (.3, -.2), (-.3, .1), (.1, .05), (-.7, 0)])] if sp.get('spots') else None
    parts['body'] = (br, (cx, cy), (cx, cy), feats_b)
    parts['legBN'] = (leg(hip_x, hip_y, F, hk), (hip_x, hip_y + 20), (hip_x, hip_y), None)
    parts['legFN'] = (leg(sh_x, sh_y, F, 'leg'), (sh_x, sh_y + 20), (sh_x, sh_y), None)
    # head (with neck), ears separate
    nx, ny = cx + bw * .72, cy - bh * .45; hx, hy = nx + sp.get('hdx', 34), ny + sp.get('hdy', -26); hr = sp['hr']
    hr_ = Ref(CW, CH)
    if sp.get('neck'): hr_.ell(nx + 6, ny - sp['neck'] * .45, 22, sp['neck'] * .62, F); hy -= sp['neck'] * .8
    hr_.ell((nx + hx) / 2 - 4, (ny + hy) / 2 + 8, hr * .62, hr * .7, F)   # neck: overlaps the body, so turning the head leaves no gap
    cloud(hr_, hx, hy, hr, hr * .9, F, 14, .14, fluffy=fl)
    if sp.get('topknot'): cloud(hr_, hx - hr * .05, hy - hr * .78, hr * .42, hr * .34, hexc(sp.get('earc', sp['fur'])), 9, .3)
    hr_.ell(hx - hr * .1, hy - hr * .45, hr * .55, hr * .28, mixc(F, (1, .98, .93), .6), soft=10, a=.6, mask=False)
    mz = sp.get('muzzle', .5); mx_, my_ = hx + hr * sp.get('mzx', .78), hy + hr * .28
    hr_.ell(mx_, my_, hr * mz, hr * mz * .7, hexc(sp.get('muzzlec', sp.get('belly', sp['fur']))))
    if sp.get('mask'): hr_.ell(hx + hr * .2, hy - hr * .05, hr * .5, hr * .42, hexc(sp['mask']), soft=10, a=.8, mask=False)
    if sp.get('cheek'): hr_.ell(hx + hr * .3, hy + hr * .45, hr * .55, hr * .42, hexc(sp['cheek']), soft=5, a=.9, mask=False)
    if sp.get('hair'): hr_.ell(hx - hr * .2, hy + hr * .5, hr * .55, hr * .9, hexc(sp['hair']), rot=12)
    hr_.ell(hx - hr * .2, hy + hr * .55, hr * .7, hr * .25, LAV, soft=10, a=.4, mask=False)
    ex, ey = hx + hr * .38, hy - hr * .12; es = sp.get('eye', 1) * hr * .17
    fe = [('blush', hx + hr * .4, hy + hr * .38, hr * .16), ('eye', ex, ey, es, sp.get('eyec', '#3B2F3F')), ('nose', mx_ + hr * mz * .8, my_ - hr * mz * .25, hr * .07 + 2, sp.get('nosec', '#3B2F3F')), ('mouth', mx_ + hr * mz * .45, my_ + hr * .12, hr * .07 + 1.5)]
    if sp.get('bow'): fe.append(('bow', hx - hr * .05, hy - hr * (1.08 if sp.get('topknot') else .82), hr * .16))
    if sp.get('whisk'): fe.append(('whisk', mx_ + hr * mz * .5, my_ + hr * .02, hr * .55))
    if sp.get('smile'): fe[-1] = ('smile', mx_ + hr * mz * .35, my_ + hr * .08, hr * .17)
    if sp.get('tear'): fe.append(('tear', ex - hr * .05, ey + es * 1.1, hr * .12, sp['tear']))
    if sp.get('ring'): fe.insert(1, ('ring', ex, ey, es))
    parts['head'] = (hr_, (hx, hy), (nx, ny), fe)
    er = Ref(CW, CH); ek = sp.get('ears', 'up'); EC = hexc(sp.get('earc', sp['fur'])); IC = hexc(sp.get('earin', '#F5C6D2'))
    if ek == 'lop':
        er.ell(hx - hr * .25, hy + hr * .35, hr * .32, hr * .95, EC, rot=12); er.ell(hx - hr * .2, hy + hr * .4, hr * .16, hr * .7, IC, rot=12, mask=False); ep = (hx - hr * .2, hy - hr * .45)
    elif ek == 'long':
        er.ell(hx - hr * .25, hy - hr * 1.35, hr * .28, hr * .95, EC, rot=-14); er.ell(hx - hr * .25, hy - hr * 1.3, hr * .13, hr * .7, IC, rot=-14, mask=False); ep = (hx - hr * .1, hy - hr * .55)
    elif ek == 'round':
        er.ell(hx - hr * .2, hy - hr * .82, hr * .34, hr * .32, EC); er.ell(hx - hr * .18, hy - hr * .8, hr * .17, hr * .16, IC, mask=False); ep = (hx - hr * .2, hy - hr * .6)
    elif ek == 'tuft':
        er.poly([(hx - hr * .5, hy - hr * .55), (hx - hr * .3, hy - hr * 1.6), (hx - hr * .2, hy - hr * 1.2), (hx + hr * .05, hy - hr * .65)], EC); ep = (hx, hy)
    elif ek == 'tiny':
        er.ell(hx - hr * .1, hy - hr * .85, hr * .2, hr * .18, EC); ep = (hx - hr * .1, hy - hr * .7)
    elif ek == 'floppy':
        cloud(er, hx - hr * .35, hy + hr * .3, hr * .38, hr * .75, EC, 10, .25, rot=10); ep = (hx - hr * .3, hy - hr * .35)
    else:   # pointed, up
        er.poly([(hx - hr * .55, hy - hr * .5), (hx - hr * .35, hy - hr * 1.45), (hx + hr * .05, hy - hr * .65)], EC)
        er.poly([(hx - hr * .45, hy - hr * .6), (hx - hr * .33, hy - hr * 1.2), (hx - hr * .08, hy - hr * .7)], IC, mask=False); ep = (hx - hr * .25, hy - hr * .7)
    parts['ears'] = (er, (hx, hy), (nx, ny), None)   # ears turn about the neck, with the head
    return parts

S = {   # species. bw/bh body radii, hr head radius, legL/legT legs; colours; gait; zone; size = height on screen relative to the default
 'lopbunny': dict(fur='#EBD6BE', belly='#FFF8F0', earc='#C9A27E', bw=72, bh=56, hr=44, legL=0, legT=13, by=234, gait='hop', ears='lop', tail='pom', tailc='#FFFFFF', muzzle=.42, nosec='#E98AA5', zone='garden', size=.9),
 'bunny': dict(fur='#FFFDFB', belly='#FFFFFF', earin='#F7B9CB', bw=64, bh=52, hr=40, legL=0, legT=12, by=238, gait='hop', ears='long', tail='pom', muzzle=.42, nosec='#E98AA5', eyec='#C25A78', zone='garden', size=.85),
 'pom': dict(fur='#FFFDFB', belly='#FFFFFF', bw=58, bh=54, hr=42, legL=26, legT=10, by=232, gait='trot', ears='up', tail='curl', ruff=True, muzzle=.26, mzx=.7, eye=1.15, zone='garden', size=.72),
 'shihtzu': dict(fur='#FFFDFB', belly='#FFFFFF', earc='#D9AE84', hair='#E8CFB2', bw=76, bh=48, hr=46, legL=22, legT=11, by=224, gait='trot', ears='floppy', tail='plume', tailc='#E8CFB2', muzzle=.3, mzx=.68, skirt=True, topknot=True, bow=True, eye=1.2, zone='garden', size=.9),
 'cat': dict(fur='#FFFDFB', belly='#FFFFFF', bw=88, bh=56, hr=42, legL=50, legT=12, by=210, gait='walk', ears='up', tail='long', muzzle=.26, nosec='#E98AA5', eyec='#8FC8A8', whisk=True, zone='garden', size=1.0),
 'ragdoll': dict(fur='#F6EADB', belly='#FFF8EE', earc='#7A5E52', tailc='#C8AE9E', tailtip='#9C7E6E', mask='#9C7A6A', socks='#FFFDF8', bw=84, bh=60, hr=46, legL=46, legT=13, by=212, gait='walk', ears='up', tail='long', muzzle=.3, eyec='#7FA9E6', nosec='#E98AA5', whisk=True, zone='garden', size=1.0),
 'persian': dict(fur='#F8E7D6', belly='#FFF6EE', bw=88, bh=66, hr=54, legL=30, legT=15, by=226, gait='walk', ears='tiny', tail='plume', tailc='#EFCFB2', ruff=True, muzzle=.2, mzx=.52, eye=1.35, eyec='#D59B48', nosec='#E98AA5', zone='garden', size=1.0),
 'hamster': dict(fur='#EDB77E', belly='#FFF6EA', cheek='#FFF6EA', bw=58, bh=50, hr=40, legL=10, legT=8, by=254, gait='bound', ears='round', tail='stub', muzzle=.3, mzx=.62, nosec='#E98AA5', whisk=True, zone='garden', size=.5),
 'alpaca': dict(fur='#FBF3EA', belly='#FFFFFF', bw=78, bh=58, hr=34, legL=80, legT=13, by=176, gait='walk', ears='up', tail='pom', neck=96, hdx=22, hdy=-8, topknot=True, muzzle=.46, zone='garden', size=1.5),
 'fox': dict(fur='#EE9F6E', belly='#FFF6EE', earc='#6E4A44', earin='#FFF1E4', socks='#6E4A44', bw=74, bh=42, hr=38, legL=52, legT=9, by=208, gait='trot', ears='up', tail='brush', tailc='#E8935F', ruff=True, muzzle=.62, mzx=.9, whisk=True, eyec='#C9853E', zone='forest', size=.95),
 'squirrel': dict(fur='#C98A62', belly='#F5E3D0', bw=50, bh=40, hr=34, legL=18, legT=9, by=248, gait='bound', ears='tuft', tail='squirrel', tailc='#B8784F', muzzle=.36, eye=1.2, ring=True, zone='forest', size=.7),
 'redpanda': dict(fur='#C9673F', belly='#C06A48', mask='#FFF1E4', earc='#C9673F', earin='#FFF1E4', socks='#4E302C', bw=70, bh=46, hr=44, legL=34, legT=12, by=226, gait='walk', ears='round', tail='ringed', tailc='#C9673F', ring='#8E4A34', muzzle=.34, muzzlec='#FFF1E4', tear='#8E4A34', zone='forest', size=.9),
 'hedgehog': dict(fur='#BC9A86', belly='#F5E6D6', muzzlec='#F5E6D6', bw=70, bh=50, hr=30, legL=10, legT=8, by=256, gait='shuffle', ears='tiny', tail='stub', muzzle=.5, mzx=.95, zone='garden', size=.6),
 'teddy': dict(fur='#D9AA7E', belly='#F2DDC3', earin='#F2DDC3', muzzlec='#F2DDC3', bw=74, bh=62, hr=50, legL=30, legT=18, by=220, gait='amble', ears='round', tail='stub', muzzle=.36, zone='garden', size=1.05),
 'polarbear': dict(fur='#FBF6EE', belly='#FFFDF8', fluffy=False, earin='#E7E0EA', bw=108, bh=66, hr=40, legL=48, legT=21, by=200, gait='amble', ears='round', tail='stub', neck=40, hdx=40, hdy=10, muzzle=.58, mzx=.9, nosec='#3B3440', zone='mountain', size=1.25),
 'snowleopard': dict(fur='#E9E6EE', belly='#FBFAFC', bw=88, bh=46, hr=38, legL=44, legT=13, by=218, gait='prowl', ears='round', tail='spotted', tailc='#E2DEE9', spots=True, spotc='#7E7790', muzzle=.34, eyec='#9FC4AE', nosec='#E98AA5', whisk=True, zone='mountain', size=1.05),
 'samoyed': dict(fur='#FFFDFB', belly='#FFFFFF', bw=86, bh=56, hr=46, legL=50, legT=13, by=206, gait='trot', ears='up', tail='curl', ruff=True, muzzle=.48, mzx=.84, smile=True, nosec='#2E2638', zone='mountain', size=1.15),
}

def teddy_parts():
    T, C = hexc('#D9AA7E'), hexc('#F2DDC3'); P = {}
    def R(): return Ref(CW, CH)
    lg = R(); lg.ell(160, 276, 30, 24, T); lg.ell(240, 276, 30, 24, T); lg.ell(160, 282, 15, 12, C, mask=False); lg.ell(240, 282, 15, 12, C, mask=False); P['legs'] = (lg, (200, 276), (200, 276), None)
    bd = R(); bd.ell(200, 220, 64, 66, T); bd.ell(200, 232, 36, 40, C, mask=False); bd.ell(200, 262, 60, 16, LAV, soft=10, a=.35, mask=False); P['body'] = (bd, (200, 220), (200, 270), None)
    for side, x in (('armL', 140), ('armR', 260)):
        a = R(); a.ell(x, 214, 18, 40, T, rot=20 if side == 'armL' else -20); P[side] = (a, (x, 214), (x + (12 if side == 'armL' else -12), 186), None)
    ea = R(); ea.ell(156, 98, 22, 22, T); ea.ell(244, 98, 22, 22, T); ea.ell(156, 100, 11, 11, C, mask=False); ea.ell(244, 100, 11, 11, C, mask=False); P['ears'] = (ea, (200, 100), (200, 180), None)
    hd = R(); hd.ell(200, 140, 56, 50, T); hd.ell(200, 158, 24, 18, C, mask=False); hd.ell(200, 184, 44, 10, LAV, soft=8, a=.3, mask=False)
    P['head'] = (hd, (200, 140), (200, 180), [('blush', 166, 158, 9), ('blush', 234, 158, 9), ('eye', 178, 136, 8), ('eye', 222, 136, 8), ('nose', 200, 152, 7), ('mouth', 202, 164, 5)])
    return P, ['legs', 'body', 'armL', 'armR', 'ears', 'head']

def owl_parts():
    M, M2, C, O = hexc('#C9A9B8'), hexc('#B08EA0'), hexc('#F7EADF'), hexc('#F1C29B'); P = {}
    def R(): return Ref(CW, CH)
    for side, x, rot in (('wingL', 148, 12), ('wingR', 252, -12)):
        w = R(); cloud(w, x, 196, 30, 66, M2, 10, .22, rot=rot); P[side] = (w, (x, 196), (x + (20 if side == 'wingL' else -20), 150), None)
    b = R(); cloud(b, 200, 200, 64, 78, M, 14, .16); b.ell(200, 226, 38, 44, C, mask=False); b.ell(182, 282, 12, 7, O); b.ell(218, 282, 12, 7, O); P['body'] = (b, (200, 200), (200, 270), None)
    h = R(); h.poly([(150, 98), (142, 50), (178, 86)], M2); h.poly([(250, 98), (258, 50), (222, 86)], M2); cloud(h, 200, 118, 62, 50, M, 14, .14)
    h.ell(178, 120, 24, 22, C, mask=False); h.ell(222, 120, 24, 22, C, mask=False); h.poly([(194, 134), (206, 134), (200, 146)], O, mask=False)
    P['head'] = (h, (200, 118), (200, 160), [('blush', 160, 142, 10), ('blush', 240, 142, 10), ('eye', 180, 120, 10), ('eye', 220, 120, 10)])
    return P, ['wingL', 'wingR', 'body', 'head']
def manatee_parts():
    G, G2, B = hexc('#BFC8DE'), hexc('#AAB4CE'), hexc('#DCE2F0'); P = {}
    def R(): return Ref(CW, CH)
    t = R(); t.ell(70, 170, 40, 26, G2, rot=10); P['tail'] = (t, (70, 170), (100, 170), None)
    b = R(); b.ell(190, 170, 110, 58, G); b.ell(290, 160, 44, 38, G); b.ell(318, 172, 24, 20, B, mask=False); b.ell(190, 196, 90, 24, B, soft=10, a=.6, mask=False)
    P['body'] = (b, (200, 170), (200, 170), [('blush', 294, 172, 9), ('eye', 300, 148, 6), ('nose', 330, 166, 3), ('mouth', 318, 182, 6)])
    f = R(); f.ell(246, 214, 12, 28, G2, rot=-30); P['flipper'] = (f, (246, 214), (240, 196), None)
    return P, ['tail', 'body', 'flipper']
def bfly_parts(c1, c2):
    P = {}
    def R(): return Ref(CW, CH)
    for side, sx in (('wingL', -1), ('wingR', 1)):
        w = R(); w.ell(200 + sx * 44, 140, 44, 38, hexc(c1), rot=sx * -20); w.ell(200 + sx * 32, 196, 30, 26, hexc(c2), rot=sx * 20); w.ell(200 + sx * 52, 132, 14, 12, hexc('#FFF4F8'), mask=False)
        P[side] = (w, (200 + sx * 40, 160), (200, 160), None)
    b = R(); b.ell(200, 168, 7, 40, hexc('#7E6A8E')); P['body'] = (b, (200, 168), (200, 168), None)
    return P, ['wingL', 'wingR', 'body']
BIRDS = {   # kind: back, belly, accent, cap, tail length
 'enaga': dict(back='#FFFFFF', belly='#FFFFFF', wing='#4A4250', scap='#E3B7BE', cap=None, tail=120, tailc='#4A4250', beak='#3B3440', size=.36),
 'mejiro': dict(back='#B4C97A', belly='#F2EAD0', wing='#97B062', scap=None, cap=None, throat='#EEDD7C', ring=True, tail=46, tailc='#8FA65E', beak='#5A5060', size=.3),
 'robin': dict(back='#B9A48E', belly='#FBF2EA', wing='#A38E7A', scap=None, cap=None, throat='#F3A070', tail=50, tailc='#9C8674', beak='#4A4048', size=.32),
 'uso': dict(back='#AFAABF', belly='#EDE8F2', wing='#4A4652', scap='#F2F0F6', cap='#3B3644', throat='#F2A2AE', tail=54, tailc='#3B3644', beak='#3B3644', size=.34),
}
def bird_parts(k):
    b = BIRDS[k]; P = {}; cx, cy = 200, 230
    def R(): return Ref(CW, CH)
    wf = R(); wf.ell(cx - 6, cy - 34, 52, 22, shade(hexc(b['wing']), .9), rot=-8); P['wingF'] = (wf, (cx - 6, cy - 34), (cx + 18, cy - 30), None)
    t = R(); t.ell(cx - 50 - b['tail'] * .5, cy - 2, b['tail'] * .55, 9, hexc(b['tailc']), rot=-6); t.ell(cx - 44, cy - 6, 16, 10, hexc(b['tailc']))
    if k == 'enaga': t.ell(cx - 60 - b['tail'] * .5, cy + 2, b['tail'] * .5, 4, hexc('#FFFFFF'), rot=-6, mask=False)
    P['tail'] = (t, (cx - 50, cy), (cx - 38, cy - 4), None)
    bd = R(); cloud(bd, cx, cy - 30, 54, 44, hexc(b['back']), 14, .14); bd.ell(cx + 6, cy - 14, 44, 28, hexc(b['belly']), soft=8, mask=False)
    if b.get('throat'): bd.ell(cx + 30, cy - 30, 22, 20, hexc(b['throat']), soft=6, mask=False)
    if b.get('cap'): bd.ell(cx + 24, cy - 62, 26, 14, hexc(b['cap']), soft=3, mask=False)
    if k == 'enaga': bd.ell(cx - 10, cy - 56, 50, 9, hexc('#4A4250'), rot=-8, soft=4, a=.85, mask=False)
    bd.poly([(cx + 50, cy - 40), (cx + 66, cy - 36), (cx + 50, cy - 31)], hexc(b['beak']), mask=False)
    bd.ell(cx + 6, cy + 10, 6, 10, hexc('#C9A0A0')); bd.ell(cx + 20, cy + 10, 6, 10, hexc('#C9A0A0'))
    fe = [('blush', cx + 30, cy - 30, 6), ('eye', cx + 32, cy - 44, 5)]
    if b.get('ring'): fe.insert(1, ('ring', cx + 32, cy - 44, 5))
    P['body'] = (bd, (cx, cy - 30), (cx, cy - 20), fe)
    wn = R(); cloud(wn, cx - 8, cy - 30, 40, 22, hexc(b['wing']), 8, .2, rot=-10)
    if b.get('scap'): wn.ell(cx + 4, cy - 40, 22, 10, hexc(b['scap']), rot=-10, mask=False)
    P['wingN'] = (wn, (cx - 8, cy - 30), (cx + 18, cy - 40), None)
    return P, ['wingF', 'tail', 'body', 'wingN']
def mouse_parts():   # a little mouse sitting up, reading a book
    G, Pk, C, Bk = hexc('#CFC6D6'), hexc('#F5C6D2'), hexc('#F6F1F6'), hexc('#E7A6BC'); P = {}
    def R(): return Ref(CW, CH)
    t = R(); t.ell(118, 272, 60, 6, Pk, rot=-10); P['tail'] = (t, (130, 272), (170, 270), None)
    b = R(); cloud(b, 200, 228, 58, 66, G, 12, .14); b.ell(200, 246, 34, 42, C, mask=False); b.ell(176, 290, 18, 9, Pk); b.ell(224, 290, 18, 9, Pk); P['body'] = (b, (200, 228), (200, 280), None)
    e = R(); e.ell(150, 100, 34, 34, G); e.ell(250, 100, 34, 34, G); e.ell(150, 102, 20, 20, Pk, mask=False); e.ell(250, 102, 20, 20, Pk, mask=False); P['ears'] = (e, (200, 110), (200, 168), None)
    h = R(); h.ell(200, 140, 50, 44, G); h.ell(200, 160, 22, 16, C, mask=False)
    P['head'] = (h, (200, 140), (200, 168), [('blush', 170, 156, 8), ('blush', 230, 156, 8), ('eye', 182, 136, 7), ('eye', 218, 136, 7), ('nose', 200, 156, 5, '#E98AA5'), ('whisk', 214, 160, 26)])
    bk = R(); bk.poly([(146, 196), (200, 206), (200, 252), (146, 242)], Bk); bk.poly([(200, 206), (254, 196), (254, 242), (200, 252)], Bk)
    bk.poly([(152, 200), (198, 209), (198, 246), (152, 237)], hexc('#FFF8F0'), mask=False); bk.poly([(202, 209), (248, 200), (248, 237), (202, 246)], hexc('#FFF8F0'), mask=False)
    bk.ell(150, 238, 12, 10, G); bk.ell(250, 238, 12, 10, G); P['book'] = (bk, (200, 224), (200, 250), None)
    return P, ['tail', 'body', 'ears', 'head', 'book']
CUSTOM = {'mouse': (mouse_parts, 'read', 'page', .6),
          **{k: ((lambda k=k: bird_parts(k)), 'bird', 'garden', v['size']) for k, v in BIRDS.items()},'owl': (owl_parts, 'perch', 'forest', .95), 'manatee': (manatee_parts, 'float', 'sky', 1.6),
          'bfly1': (lambda: bfly_parts('#F4B3CC', '#C9B6EE'), 'flutter', 'garden', .32), 'bfly2': (lambda: bfly_parts('#C9B6EE', '#A9CDEB'), 'flutter', 'garden', .3), 'bfly3': (lambda: bfly_parts('#F7E3A8', '#F4B3CC'), 'flutter', 'sky', .3)}

def build_species(name):
    if name in CUSTOM:
        fn, gait, zone, size = CUSTOM[name]; parts, order = fn(); meta = {'parts': {}, 'gait': gait, 'zone': zone, 'size': size, 'box': [CW, CH], 'ground': GY}
        d = OUT / name; d.mkdir(exist_ok=True)
        for part in order:
            r, centre, pivot, fe = parts[part]; arr = render(r, centre, feats_=fe); img, x0, y0 = crop(arr); save(img, d / f'{part}.webp', 88)
            meta['parts'][part] = {'x': x0, 'y': y0, 'w': img.shape[1], 'h': img.shape[0], 'px': pivot[0], 'py': pivot[1]}
            if part == 'head' or (part == 'body' and name in BIRDS) or (name == 'manatee' and part == 'body'):
                img2, _, _ = crop(render(r, centre, feats_=fe, closed=True)); save(img2, d / f'{part}-closed.webp', 88)
        meta['order'] = order; return meta
    if name == 'teddy':
        parts, order = teddy_parts(); meta = {'parts': {}, 'gait': 'sit', 'zone': 'garden', 'size': 1.0, 'box': [CW, CH], 'ground': GY, 'front': True}
        d = OUT / name; d.mkdir(exist_ok=True)
        for part in order:
            r, centre, pivot, fe = parts[part]; arr = render(r, centre, feats_=fe); img, x0, y0 = crop(arr); save(img, d / f'{part}.webp', 88)
            meta['parts'][part] = {'x': x0, 'y': y0, 'w': img.shape[1], 'h': img.shape[0], 'px': pivot[0], 'py': pivot[1]}
            if part == 'head':
                img2, _, _ = crop(render(r, centre, feats_=fe, closed=True)); save(img2, d / 'head-closed.webp', 88)
        meta['order'] = order; return meta
    sp = S[name]; parts = quad(sp); meta = {'parts': {}, 'gait': sp['gait'], 'zone': sp['zone'], 'size': sp['size'], 'box': [CW, CH], 'ground': GY}
    d = OUT / name; d.mkdir(exist_ok=True)
    order = ['legBF', 'legFF', 'tail', 'body', 'legBN', 'legFN', 'head', 'ears']
    if sp.get('ears') in ('lop', 'floppy'): order = ['legBF', 'legFF', 'tail', 'body', 'legBN', 'legFN', 'head', 'ears']
    else: order = ['legBF', 'legFF', 'tail', 'ears', 'body', 'legBN', 'legFN', 'head']
    if sp.get('skirt'): order = ['legBF', 'legFF', 'legBN', 'legFN', 'tail', 'body', 'head', 'ears']
    if name == 'hedgehog':   # spines over the back, then the face
        r, c, p, f = parts['body']
        for i in range(80):
            a = math.radians(176 - i * 2.1); rr = 56 + (i % 3) * 6
            r.ell(196 + math.cos(a) * rr * 1.18, 262 - math.sin(a) * rr * .9, 7, 16, hexc(['#A3826F', '#B08E7A', '#977664'][i % 3]), rot=-math.degrees(a) + 90, mask=True)
    for part in order:
        r, centre, pivot, fe = parts[part]
        arr = render(r, centre, feats_=fe)
        img, x0, y0 = crop(arr); save(img, d / f'{part}.webp', 88)
        meta['parts'][part] = {'x': x0, 'y': y0, 'w': img.shape[1], 'h': img.shape[0], 'px': pivot[0], 'py': pivot[1]}
        if part == 'head':
            arr2 = render(r, centre, feats_=fe, closed=True); img2, _, _ = crop(arr2); save(img2, d / 'head-closed.webp', 88)
    meta['order'] = order
    return meta

if __name__ == '__main__':
    names = sys.argv[1:] or (list(S) + list(CUSTOM))
    allm = json.load(open(OUT / 'rigs.json')) if (OUT / 'rigs.json').exists() else {}
    for n in names: allm[n] = build_species(n); print(n)
    json.dump(allm, open(OUT / 'rigs.json', 'w'), indent=1)
