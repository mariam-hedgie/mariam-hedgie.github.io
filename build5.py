import hashlib
import base64, re, pathlib, html, random, json
from html.parser import HTMLParser
import content3 as C

ROOT = pathlib.Path(__file__).parent
esc = html.escape
def b64(p): return base64.b64encode((ROOT / p).read_bytes()).decode()
def icon(name):
    svg = (ROOT / f'vendor/@phosphor-icons/core/assets/regular/{name}.svg').read_text()
    inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)
    return f'<svg class="ic" viewBox="0 0 256 256" aria-hidden="true">{inner}</svg>'

TAGCLS = {'Paper': '', 'GitHub': 't-github', 'Demo': 't-demo', 'Weights': 't-weights'}
def tags(links, big=False):
    if not links: return ''
    return f'<div class="tags{" big" if big else ""}">' + ''.join(f'<a class="tag {TAGCLS.get(l, "")}" href="{esc(u)}">{icon(i)}{esc(l)}</a>' for l, u, i in links) + '</div>'
RULE = '%%RULE%%'

# ---------- the world: one tall painting you travel down as you scroll, with the animals living in it
import json as _json
RIG = _json.load(open(ROOT / 'art4/rig/rigs.json'))
ASSET = {}   # served path -> source file; the build copies these next to index.html
def asset(rel):
    ASSET['assets/' + rel] = ROOT / 'art4' / rel; return 'assets/' + rel
# who lives where: (species, zone, x as a fraction of the width, lane 0..1 inside the zone)
CAST = [('lopbunny', 'garden', .14, .55), ('bunny', 'garden', .78, .2), ('pom', 'garden', .62, .75), ('shihtzu', 'garden', .3, .9), ('cat', 'garden', .88, .6),
        ('ragdoll', 'garden', .45, .35), ('persian', 'garden', .05, .25), ('hamster', 'garden', .5, .95), ('hedgehog', 'garden', .22, .05), ('alpaca', 'garden', .7, .02),
        ('teddy', 'garden', .92, .97), ('fox', 'forest', .3, .6), ('squirrel', 'forest', .72, .4), ('redpanda', 'forest', .55, .9), ('owl', 'canopy', .84, .5),
        ('snowleopard', 'mountain', .24, .5), ('polarbear', 'mountain', .72, .6), ('samoyed', 'mountain', .5, .9),
        ('enaga', 'garden', .36, .4), ('mejiro', 'garden', .58, .5), ('robin', 'garden', .82, .3), ('uso', 'garden', .1, .7), ('enaga', 'sky', .2, .3), ('enaga', 'sky', .26, .34),
        ('bfly1', 'garden', .4, .3), ('bfly2', 'garden', .8, .5), ('bfly3', 'sky', .6, .7)]
# props the animals use: bushes to hide behind and sniff, grass tufts for depth, snow drifts on the peaks (name, zone, x, lane, width as a fraction of the painting)
_R = random.Random(4)
PROPS = [(f'bush{k % 4}', 'garden', x, l, .12 + .04 * l) for k, (x, l) in enumerate([(.07, .5), (.2, .15), (.93, .3), (.82, .8), (.12, .95), (.6, .05)])]   # few, mostly at the sides: calm, not busy
PROPS += [('drift', 'mountain', x, l, .2) for x, l in ((.2, .95), (.3, 1.1), (.66, 1.0), (.78, 1.12), (.5, 1.2))]
def prop(name, zone, x, lane, w):
    return (f'<div class="prop" data-zone="{zone}" data-x="{x:.3f}" data-lane="{lane:.3f}" data-w="{w}" data-kind="{name[:4]}">'
            f'<img class="lt" src="{asset(f"s5/{name}-day.webp")}" alt=""><img class="dk" src="{asset(f"s5/{name}-night.webp")}" alt=""></div>')
def rigonly(sp):
    m = RIG[sp]; W_, H_ = m['box']; parts = ''
    for p in m['order']:
        q = m['parts'][p]; ox = (q['px'] - q['x']) / q['w'] * 100; oy = (q['py'] - q['y']) / q['h'] * 100
        parts += f'<div class="pt p-{p}" style="left:{q["x"] / W_ * 100:.2f}%;top:{q["y"] / H_ * 100:.2f}%;width:{q["w"] / W_ * 100:.2f}%;transform-origin:{ox:.1f}% {oy:.1f}%"><img src="{asset(f"rig/{sp}/{p}.webp")}" alt=""></div>'
    return f'<div class="rig" style="aspect-ratio:{W_}/{H_}">{parts}</div>'
def critter(i, sp, zone, x, lane):
    m = RIG[sp]; W_, H_ = m['box']; parts = ''
    for p in m['order']:
        q = m['parts'][p]; ox = (q['px'] - q['x']) / q['w'] * 100; oy = (q['py'] - q['y']) / q['h'] * 100
        st = f"left:{q['x'] / W_ * 100:.2f}%;top:{q['y'] / H_ * 100:.2f}%;width:{q['w'] / W_ * 100:.2f}%;transform-origin:{ox:.1f}% {oy:.1f}%"
        if (ROOT / f'art4/rig/{sp}/{p}-closed.webp').exists():
            parts += (f'<div class="pt p-{p}" style="{st}"><img src="{asset(f"rig/{sp}/{p}.webp")}" alt=""><img class="shut" src="{asset(f"rig/{sp}/{p}-closed.webp")}" alt=""></div>')
        else:
            parts += f'<div class="pt p-{p}" style="{st}"><img src="{asset(f"rig/{sp}/{p}.webp")}" alt=""></div>'
    return (f'<div class="cr" data-sp="{sp}" data-gait="{m["gait"]}" data-zone="{zone}" data-x="{x}" data-lane="{lane}" data-size="{m["size"]}">'
            f'<div class="shd"></div><div class="flip"><div class="rig" style="aspect-ratio:{W_}/{H_}">{parts}</div></div></div>')
critters = ''.join(critter(i, *c) for i, c in enumerate(CAST)) + ''.join(prop(*p) for p in PROPS)
def pm(key, cls, blink=None):   # a painted mascot; an optional blink frame sits on top and flashes now and then
    extra = f'<img class="pm-blink" src="%%PM:{blink}%%" alt="">' if blink else ''
    return f'<span class="pm {cls}" aria-hidden="true"><img src="%%PM:{key}%%" alt="">{extra}</span>'
def mascot(sp, cls):   # the little characters that keep each page company
    inner = critter(0, sp, 'page', 0, 0).replace('class="cr"', 'class="mcr"', 1)
    return f'<div class="masc {cls}" data-sp="{sp}" aria-hidden="true">{inner}</div>'
scene = f'''<div class="world" aria-hidden="true"><div class="track">
<img class="paint lt" src="{asset('world-day.webp')}" alt=""><img class="paint dk" src="{asset('world-night.webp')}" alt="">
<div class="critters">{critters}</div></div><canvas id="glow"></canvas></div>'''
# ---------- page pieces
def perch(*a): return ''
def sheet(inner, per='', wide=False):
    return f'<div class="page"><div class="sheet{" wide" if wide else ""}">{inner}</div></div>'
ROLE_IDS = {}
def role_btn(name):
    if name not in getattr(C, 'ROLE_DETAILS', {}): return ''
    ROLE_IDS.setdefault(name, len(ROLE_IDS))
    return f'<button type="button" class="pj-more" data-pj="role-{ROLE_IDS[name]}" aria-haspopup="dialog" aria-label="View {esc(name)} details"></button>'
def rows(items, clip=False):
    out = '<dl class="rows' + (' clip' if clip else '') + '">' + ''.join(f'<div{" class=\"click\"" if role_btn(a) else ""}><dt>{esc(a)}{role_btn(a)}</dt><dd>{esc(b)}</dd><dd class="when">{esc(c)}</dd></div>' for a, b, c in items) + '</dl>'
    if clip and len(items) > 3:
        out += f'<button type="button" class="showall" aria-expanded="false">Show all {len(items)}</button>'
    return out
def head(title, intro, extra=''):
    return f'<header class="vhead"><div class="page"><div class="inner"><h1>{esc(title)}</h1><p>{esc(intro)}</p>{extra}</div></div></header>'
def trio(p):
    return f'<div class="trio"><p>{esc(p["p"])}</p><p>{esc(p["d"])}</p>' + (f'<p class="res">{esc(p["r"])}</p>' if p.get("r") else '') + '</div>'
def kicker(p): return f'{esc(C.AREA_NAME[p["a"]])} · {esc(p["y"])}'
def card(p):
    return f'<article class="feat">{thumb(p, "fimg")}<button type="button" class="pj-more" data-pj="{PJ.index(p)}" aria-haspopup="dialog" aria-label="View {esc(p["s"])} details"></button><p class="kick">{kicker(p)}</p><h3>{esc(p["n"])}</h3><p class="fs">{esc(p["s"])}</p><p class="res">{esc(p["r"])}</p><span class="more-hint" aria-hidden="true">Details</span>{tags(p["l"])}</article>'
import letter4
LETTER_CSS, LETTER_HTML, LETTER_JS = letter4.parts()
def ticon(links):
    return ''.join(f'<a class="ti" href="{esc(u)}" aria-label="{esc(l)}" title="{esc(l)}">{icon(i)}</a>' for l, u, i in links)
THUMB = [(12, 86), (70, 92), (30, 78), (88, 80), (50, 96), (20, 60), (76, 62), (40, 30), (60, 12), (8, 70), (92, 94), (34, 88), (64, 74), (16, 94), (82, 56), (48, 66)]
GLYPH = {'imaging': 'scan', 'robotics': 'robot', 'neuro': 'brain', 'software': 'code'}
# The four supplied plot exports remain identifiable if a painted slot replaces one.
PROJECT_FIGURES = {
    'beta': ('ba8bf078aeee5b44573dc14311dcfd1cf3f5d669a400fa523fb615ebf83ed937',
             'A short oscillation with an orange curve tracing its amplitude.'),
    'carbon': ('9d69db75f845455a77f90346a07e0ccc13172b8e8558115e7420fd00890e2a0d',
               'Monthly carbon flux curves across different years.'),
    'eye': ('ed428155ca1c94b53ff3138e63750151b0574b1b9a49ebe2d3e81011c0ac4f03',
            'Heatmaps over eye images highlight the regions the model used.'),
    'stim': ('8d694ca5614acfd6d393f19a2b6f20d57704eadf18704b35f63a8212036473be',
             'A polar plot compares phase-dependent stimulation results.'),
}

def thumb(p, cls='th'):
    return ''   # the owner chose to show no project pictures
    slug = re.sub(r'[^a-z0-9]+', '-', p['n'].lower()).strip('-')
    picture = f'projects/{slug}.webp'
    path = ROOT / 'art4' / picture
    figure = PROJECT_FIGURES.get(p.get('fig'))
    if path.is_file():
        is_figure = bool(figure and hashlib.sha256(path.read_bytes()).hexdigest() == figure[0])
    elif figure:
        picture = f'figs/{p["fig"]}.webp'
        is_figure = True
    else:
        return f'<span class="{cls} glyph g-{p["a"]}" aria-hidden="true">{icon(GLYPH[p["a"]])}</span>'
    kind = 'fig' if is_figure else 'pic'
    alt = figure[1] if is_figure and cls == 'pd-img' else ''
    return f'<span class="{cls} {kind}"><img src="{asset(picture)}" alt="{esc(alt)}" loading="lazy" decoding="async"></span>'

def row(i, p):
    wip = esc(p['y'])
    return (f'<li class="tile">{thumb(p)}'
            f'<span><h4>{esc(p["n"])}</h4><p class="ts">{esc(p["s"])}</p><p class="tr">{esc(p["r"])}</p><span class="tk">{wip}</span></span>'
            f'<button type="button" class="pj-more" data-pj="{i}" aria-haspopup="dialog" aria-label="View {esc(p["s"])} details"></button><span class="tl">{ticon(p["l"])}</span></li>')
def detail(i, p):
    return f'<div class="pd" data-pj="{i}" hidden>{thumb(p, "pd-img")}<p class="kick">{kicker(p)}</p><h2 class="pd-t" tabindex="-1">{esc(p["t"])}</h2>{trio(p)}{tags(p["l"], True)}</div>'
def paper(p): return f'<article class="paper"><h3>{esc(p["t"])}</h3><p class="meta">{esc(p["m"])}</p>{tags(p["l"])}</article>'

def pill_group(title, items):
    pills = ''.join(
        ('<li class="planned">' if planned else '<li>') + esc(label)
        + (' <span class="pill-note">next</span>' if planned else '') + '</li>'
        for label, planned in items
    )
    return f'<section class="pill-row"><h3>{esc(title)}</h3><ul>{pills}</ul></section>'

skills = ''.join(pill_group(title, [(item.strip(), False) for item in terms.split(',')])
                 for title, terms in C.SKILLS)
courses = ''.join(pill_group(title, [(item, False) for item in completed] +
                             [(item, True) for item in planned])
                  for title, completed, planned in C.COURSE_GROUPS)
def course_group(title, done, planned):
    items = ''.join(f'<li>{esc(c)}</li>' for c in done) + ''.join(f'<li class="planned">{esc(c)}<span class="vh"> (upcoming)</span></li>' for c in planned)
    return f'<section class="cgrp"><h4>{esc(title)}</h4><ul>{items}</ul></section>'
courses = ''.join(pill_group(title, [(x, False) for x in done] + [(x, True) for x in planned]) for title, done, planned in C.COURSE_GROUPS)
cw_groups = ''.join(course_group(*g) for g in C.COURSE_GROUPS)
learning = f"""<section class="block learning" id="home-skills" aria-labelledby="h-skills">
<div class="lcol"><h2 id="h-skills">Skills</h2>{skills}</div>
<div class="lcol cw"><h2>Coursework</h2><p class="cw-key"><i aria-hidden="true"></i>Upcoming</p><div class="cw-grid">{cw_groups}</div></div>
</section>"""
def _rk(o): return next((k for k in getattr(C, 'ROLE_DETAILS', {}) if k.startswith(o)), None)
_done = [c for _, d, _p in C.COURSE_GROUPS for c in d]; _next = [c for _, _d, p in C.COURSE_GROUPS for c in p]
cw_line = (f'<p class="cw-line"><span class="cw-h">Relevant coursework</span> {esc(", ".join(_done))}'
           + (f'<span class="cw-next"> · Upcoming: {esc(", ".join(_next))}</span>' if _next else '') + '</p>')
roles = ''.join(f'<li class="role{" click" if _rk(o) else ""}"><p class="r-when">{esc(w)}</p><h3>{esc(o)}</h3>{role_btn(_rk(o)) if _rk(o) else ""}<p class="r-role">{esc(r)}</p><p class="r-what">{esc(x)}</p></li>' for o, r, w, x in C.NOW)
edu = (f'<div class="edu"><div class="edu-top"><h3>Johns Hopkins University</h3><span>Class of 2028</span></div>'
       f'<p class="deg">{esc(C.EDU_DEGREE)} · {esc(C.EDU_DOUBLE)}</p><p class="more2">{esc(C.EDU_MORE)}</p></div>')
home = f'''<section class="view" id="v-home">
<header class="hero"><div class="page"><div class="inner"><h1>{esc(C.HELLO)} Mariam!</h1>
<div class="hside"><p class="lede">{esc(C.LEDE_MAIN)}</p><p class="lede2">{"<br>".join(esc(x) for x in C.LEDE_ONE.rsplit(" · ", 1))}</p><p class="go"><a class="btn hb" href="#work">Experience</a><a class="btn hb ghost" href="#cv">Resume/CV</a></p></div></div>
<a class="down" href="#home-edu"><span>Education, roles and skills</span><i aria-hidden="true"></i></a></div></header>
{sheet(f'<section class="block now" id="home-edu">{pm("hedgehog-cap", "m-hedge")}<h2>Education</h2>{edu}<h2 class="h-roles" id="home-now">Current roles</h2><ul class="roles">{roles}</ul></section>{learning}')}
</section>'''

PJ = C.PROJECTS
feat = [p for n in C.FEATURED for p in PJ if p['n'] == n]
def pgroup(a):
    ps = [(i, p) for i, p in enumerate(PJ) if p['a'] == a and p['n'] not in C.FEATURED and not (a == 'neuro' and p['n'] == 'NeuroStream')]   # NeuroStream stays out of the Neuroengineering list
    ps = [x for x in ps if not x[1].get('wip')] + [x for x in ps if x[1].get('wip')]
    return f'<section class="pj-group"><h3>{esc(C.AREA_NAME[a])}</h3><ul class="tiles">{"".join(row(i, p) for i, p in ps)}</ul></section>' if ps else ''
def drawer_html():
  return ('<dialog class="drawer" id="drawer" aria-label="Details"><button type="button" class="d-close" id="d-close">' + icon('x') + '<span>Close details</span></button>'
          + ''.join(detail(i, p) for i, p in enumerate(PJ)) + ''.join(role_detail(n, k) for n, k in ROLE_IDS.items()) + '</dialog>')
ROLE_KICK = {}
def role_detail(name, k):
    d = C.ROLE_DETAILS[name]
    rel = ''.join(f'<button type="button" class="rel" data-go-pj="{next(i for i, q in enumerate(PJ) if q["n"] == n)}">{esc(n)}</button>' for n in d.get('pj', []) if any(q["n"] == n for q in PJ))
    rel = f'<div class="pd-rel"><p class="pd-rk">Projects from this role</p>{rel}</div>' if rel else ''
    return f'<div class="pd" data-pj="role-{k}" hidden><p class="kick">{esc(ROLE_KICK.get(name, name))}</p><h2 class="pd-t" tabindex="-1">{esc(d["t"])}</h2>{trio(d)}{tags(d["l"], True)}{rel}</div>'
for _n, _w, _x in C.LABS: ROLE_KICK[_n] = f'{_n} · {_w}'
for _g, _rows in C.MORE:
    for _n, _r, _w in _rows: ROLE_KICK[_n] = ' · '.join(v for v in (_n, _w) if v)
M = dict(C.MORE)
def xrows(items): return rows([(a, b, c) for a, b, c in items])
idx = '<div class="idx" role="tablist" aria-label="Sections">' + ''.join(f'<button type="button" role="tab" id="t-{k}" aria-controls="w-{k}" aria-selected="{"true" if k == "feat" else "false"}" tabindex="{0 if k == "feat" else -1}">{t}</button>' for k, t in (('feat', 'Highlights'), ('exp', 'Research & Work'), ('proj', 'Projects'), ('pap', 'Publications'), ('awd', 'Awards'))) + '</div>'
work = f'''<section class="view" id="v-work" hidden>{head("Experience", "Research, industry, leadership and projects.", pm("fox-lookup", "m-fox"))}
{sheet(f'{idx}<section class="block wtab" role="tabpanel" aria-labelledby="t-feat" id="w-feat"><h2>Highlights</h2><div class="feats">{"".join(card(p) for p in feat)}</div></section><section class="block wtab" role="tabpanel" aria-labelledby="t-exp" id="w-exp" hidden><h2>Research &amp; Work</h2><h3 class="sub">Research</h3>{rows([(a, c, b) for a, b, c in C.LABS])}<h3 class="sub">Industry</h3>{xrows(M["Industry"])}<h3 class="sub">Leadership</h3>{xrows(M["Leadership"])}<h3 class="sub">Teaching</h3>{xrows(M["Teaching"])}</section><section class="block wtab" role="tabpanel" aria-labelledby="t-proj" id="w-proj" hidden><h2>Projects</h2>{"".join(pgroup(a) for a in C.AREA_NAME)}</section><section class="block wtab" role="tabpanel" aria-labelledby="t-pap" id="w-pap" hidden><h2>Publications</h2>{"".join(paper(p) for p in C.PAPERS)}<h3 class="sub">Conference abstracts</h3>{"".join(paper(p) for p in C.ABSTRACTS)}</section><section class="block split wtab" role="tabpanel" aria-labelledby="t-awd" id="w-awd" hidden><h2>Awards</h2>{xrows(M["Awards"])}</section>', '', True)}</section>'''
research = ''

T = json.load(open(ROOT / 'texts.json'))
BOOK = [('Essay', 'Kathak', 'ifp1-kathak', '2024'), ('Essay', 'The Mountain', 'ifp3-matterhorn', '2024'), ('Essay', "The Brain's Bridge Between Math and Music", 'math-and-music', '2024'),
        ('Poem', 'After Hours', 'poem-after-hours', '2024'), ('Poem', 'Well Wishes', 'poem-well-wishes', '2024'), ('Poem', 'Blueprint', 'poem-blueprint', '2024'),
        ('Poem', "Mother's Daughter", 'poem-mothers-daughter', '2024'), ('Poem', 'big little luxuries', 'poem-big-little-luxuries', '2026')]
def curl(s): return re.sub(r"(?<=\w)'(?=\w)", '’', s)
toc = {'Essay': '', 'Poem': ''}; body = ''
for kind, title, key, yr in BOOK:
    txt = T[key].strip(); paras = [p for p in re.split(r'\n\s*\n', txt) if p.strip()]
    if paras and paras[0].strip().lower() == title.lower(): paras = paras[1:]
    toc[kind] += f'<button type="button" data-go="w-{key}"><span>{esc(curl(title))}</span><span>{yr}</span></button>'
    body += f'<h2 class="piece" id="w-{key}">{esc(curl(title))}</h2><p class="kind">{kind}, {yr}</p>'
    for p in paras:
        if kind == 'Poem': body += '<p class="st">' + ''.join(f'<span class="ln">{esc(curl(l.strip()))}</span>' for l in p.split('\n') if l.strip()) + '</p>'   # one element per line, so a line that wraps gets a hanging indent
        else: body += '<p>' + esc(curl(' '.join(p.split()))) + '</p>'
book = f'''<div class="bookwrap"><div class="book closed" id="book" tabindex="0" role="group" aria-label="Book of essays and poems. Use the left and right arrow keys to turn pages."><div class="book-in">
<div class="flow"><div class="cover"><h2>Essays and poems</h2><p class="kind">Written outside the lab, 2024 to 2026.</p></div>
<div class="toc"><h2>Contents</h2><h3>Essays</h3>{toc['Essay']}<h3>Poems</h3>{toc['Poem']}</div>{body}</div>
<span class="pgn l"></span><span class="pgn r"></span><div class="leaf"></div>
<button type="button" class="fcover" id="bk-open" aria-label="Open the book"><span class="fc-front"><span class="fc-t">Essays<br>and poems</span><span class="fc-rule"></span><span class="fc-s">Mariam</span><span class="fc-open">Open</span></span><span class="fc-back"></span></button></div><img class="bk-bird" src="%%BIRD%%" alt=""></div>
<div class="book-nav"><button type="button" id="bk-prev">{icon('arrow-left')}Back</button><span id="bk-lab"></span><button type="button" id="bk-next">Next{icon('arrow-right')}</button></div><div class="book-nav two"><button type="button" id="bk-toc">{icon('list-bullets')}Contents</button></div></div>'''
writing = f'''<section class="view" id="v-writing" hidden>{head("Writing", "Essays and poems, written outside the lab.", pm("mouse-books", "m-mouse2", "mouse-books-blink"))}
{sheet(book, '', True)}</section>'''

def group(title, items):
    return f'<section class="grp"><h3>{esc(title)}</h3>' + ''.join(f'<p><strong>{esc(a)}</strong><span>{esc(b)}{(", " + esc(c)) if c else ""}</span></p>' for a, b, c in items) + '</section>'
corner = '<img class="fr-bird" src="%%BIRD%%" alt="">'
photo = f'<div class="frame"><img src="headshot.jpg" width="480" height="576" alt="Portrait of Mariam">{corner}</div>'

if (ROOT / 'cv.pdf').is_file():
    def _pane(k, f, label, on):
        return (f'<div class="cv-pane" role="tabpanel" id="cvp-{k}" aria-labelledby="cvt-{k}"{"" if on else " hidden"}>'
                f'<div class="cv-tools"><a class="cv-ic" href="{f}" download aria-label="Download {label}" title="Download {label}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Download</span></a>'
                f'<a class="cv-ic" href="{f}" target="_blank" rel="noopener" aria-label="Open {label} in a new tab" title="Open in a new tab"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>New tab</span></a></div>'
                f'<object class="cv-frame" data="{f}#view=FitH&amp;navpanes=0" type="application/pdf" aria-label="{label}"><p>Your browser can\u2019t show the PDF here. <a href="{f}">Open the {label}</a>.</p></object></div>')
    cv_inner = ('<section class="block cvbox cvpdf"><div class="cv-tabs" role="tablist" aria-label="Documents">'
                '<button type="button" role="tab" id="cvt-cv" aria-controls="cvp-cv" aria-selected="true">Full CV</button>'
                '<button type="button" role="tab" id="cvt-res" aria-controls="cvp-res" aria-selected="false" tabindex="-1">One-page resume</button></div>'
                + _pane('cv', 'cv.pdf', 'full CV', True) + _pane('res', 'resume.pdf', 'one-page resume', False) + '</section>')
else:
    cv_inner = (f'<section class="block cvbox"><p>A PDF copy is available on request.</p><p><a class="btn" href="mailto:{esc(C.EMAIL)}?subject=CV%20request">Request by email</a> <a class="btn" href="#work">View experience</a></p></section>')
cv = f'''<section class="view" id="v-cv" hidden>{head("Resume/CV", "Education, research, publications and teaching.", pm("owl-glasses", "m-owlg"))}
{sheet(cv_inner, '', True)}</section>'''

def _bare(u): return re.sub(r'^https?://(www\.)?', '', u).rstrip('/')
links = [('Email', C.EMAIL, 'mailto:' + C.EMAIL), ('LinkedIn', 'View profile', C.LINKEDIN), ('GitHub', _bare(C.GITHUB), C.GITHUB)]
SAY = {'Email': 'Email is the quickest way to reach me!', 'LinkedIn': 'Let\u2019s connect!', 'GitHub': 'Come see what I\u2019m building.', 'Phone': 'Happy to chat!'}
ctags = '<ul class="clist">' + ''.join(f'<li><a href="{esc(u)}" data-say="{esc(SAY.get(l, ""))}"><span class="cl">{esc(l)}</span><span class="cv">{esc(v)}</span><span class="ca" aria-hidden="true">→</span></a></li>' for l, v, u in links) + '</ul>'
about = f'''<section class="view" id="v-about" hidden>{head("About", "Engineer and researcher.")}
{sheet(f'<section class="block about-strip">{photo}<div>{"".join(f"<p>{esc(b)}</p>" for b in C.BIO)}<p class="interests"><span class="cw-h">Research interests</span>{"".join(f"<span>{esc(x)}</span>" for x in C.INTERESTS)}</p></div></section><section class="block contact" id="contact"><h2>Contact</h2><p class="cintro">For roles, research or collaboration.</p>{ctags}<div class="mascot" aria-hidden="true"><p class="bubble"></p><div class="teddy"><img src="%%TEDDY%%" alt="" width="560" height="741"><span class="eye l"><i></i></span><span class="eye r"><i></i></span></div></div></section>',
        '')}</section>'''

footer = (f'<footer class="foot"><div class="page"><div class="foot-in">'
          f'<p class="f-copy">© 2026 Mariam</p>'
          f'<nav class="f-links" aria-label="Elsewhere"><a href="mailto:{esc(C.EMAIL)}">Email</a><a href="{esc(C.LINKEDIN)}">LinkedIn</a><a href="{esc(C.GITHUB)}">GitHub</a></nav>'
          f'</div></div></footer>')
page = (ROOT / 'shell5.html').read_text()
F = lambda p: b64('vendor/' + p)
rep = {
 '%%FONT_H%%': F('@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2'), '%%FONT_B%%': F('@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'),
 '%%FONT_BI%%': F('@fontsource-variable/figtree/files/figtree-latin-wght-italic.woff2'),
 '%%SCENE%%': scene, '%%VIEWS%%': home + work + research + writing + about + cv, '%%DRAWER%%': drawer_html(), '%%FOOTER%%': footer,
 '%%RULE%%': f'<div class="rule" role="presentation"><img src="{asset("m-bougainvillea.webp")}" alt=""></div>',
 '%%IC_SUN%%': icon('sun'), '%%IC_MOON%%': icon('moon'), '%%IC_MONITOR%%': icon('monitor'), '%%IC_PAUSE%%': icon('pause'), '%%IC_PLAY%%': icon('play'),
 '%%IC_PLAY_JS%%': icon('play').replace("'", "\\'"), '%%IC_PAUSE_JS%%': icon('pause').replace("'", "\\'"), '%%LETTER_CSS%%': '', '%%LETTER_JS%%': '', '%%API%%': C.CONTACT_API, '%%EMAIL%%': C.EMAIL,
}
page = page.replace('%%MOTION%%', (ROOT / 'motion5.js').read_text())
# the painted world from Motion test 11: its engine, its cast, its paintings
W5 = ROOT / 'world5'; WART = W5 / 'art'
WMAP = {}
for f in sorted(WART.glob('*.webp')):
    digest = hashlib.sha256(f.read_bytes()).hexdigest()[:10]
    k = f'assets/world/{f.stem}.{digest}.webp'
    ASSET[k] = f
    WMAP[f.stem] = k
first_world_assets = ('mountains', 'mountains-n', 'snowleopard', 'arcticfox', 'polarbear-walk', 'penguin')
rep['%%WORLD_PRELOAD%%'] = '\n'.join(
    f'<link rel="preload" as="image" href="{WMAP[key]}">' for key in first_world_assets
)
rep['%%FAVICON%%'] = WMAP['butterfly-open']
rep['%%TEDDY%%'] = WMAP['teddy-wave']
rep['%%KOALA%%'] = WMAP['koala']
rep['%%BIRD%%'] = WMAP['enaga-perched']
for _k in ('mouse-books', 'mouse-books-blink', 'hedgehog-cap', 'fox-lookup', 'owl-glasses'): rep[f'%%PM:{_k}%%'] = WMAP[_k]
rep['%%BFLY%%'] = f'<img class="p-wingL" src="{WMAP["butterfly-open"]}" alt="" loading="eager" decoding="async">'
NATURE_FILES = ('rover-mini', 'robodog', 'drone', 'signal-flower', 'robot-arm')   # the balloon bunch was dropped: its neuron balloon read as a germ; the ball droid was dropped: it looked too much like a famous film robot   # painted pieces that live in the landscape
NATURE = {k: f'nature/{k}.webp' for k in NATURE_FILES if (W5 / 'art' / 'nature' / f'{k}.webp').is_file()}
PROP_FILES = {'helmet': 'antenna-helmet', 'glasses': 'glasses', 'laptop': 'laptop', 'hardhat': 'hardhat', 'coffee': 'coffee'}   # painted props for the hero animals
PROPS = {k: f'props/{v}.png' for k, v in PROP_FILES.items() if (W5 / 'art' / 'props' / f'{v}.png').is_file()}
page = (page.replace('%%W_WORLD%%', (W5 / 'world11.js').read_text()).replace('%%W_LIFE%%', (W5 / 'life11.js').read_text())
            .replace('%%W_GLOW%%', (W5 / 'glow11.js').read_text()).replace('%%W_FRONT%%', (W5 / 'front.js').read_text()).replace('%%W_DEMO%%', 'window.__PROPS=' + json.dumps(PROPS) + ';' + (W5 / 'demo-props.js').read_text()).replace('%%W_NATURE%%', 'window.__NATURE=' + json.dumps(NATURE) + ';' + (W5 / 'nature.js').read_text()).replace('%%W_SITE%%', (W5 / 'site.js').read_text().replace('%%WORLD_ASSETS%%', json.dumps(WMAP))))
for _ in range(2):
    for k, v in rep.items(): page = page.replace(k, v)
def image_hints(match):
    tag = match.group(0)
    if ' decoding=' not in tag:
        tag = tag[:-1] + ' decoding="async">'
    if ' loading=' not in tag:
        tag = tag[:-1] + ' loading="lazy">'
    return tag

page = re.sub(r'<img\b[^>]*>', image_hints, page)
left = set(re.findall(r'%%[A-Z_0-9]+%%', page)); assert not left, left
class PublicCopy(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {'script', 'style'}:
            self.skip = True
        if not self.skip:
            self.parts.extend(value for key, value in attrs
                              if key in {'alt', 'title', 'aria-label', 'placeholder', 'data-tip'} and value)

    def handle_endtag(self, tag):
        if tag in {'script', 'style'}:
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

public_copy = PublicCopy()
public_copy.feed(page)
public_copy.feed((ROOT / '404.html').read_text())
if re.search(r'\bhusain\b', ' '.join(public_copy.parts), re.IGNORECASE):
    raise ValueError("Use first name only in public site text.")
if any(p['n'] == 'Mariam Hub' and p['l'] for p in C.PROJECTS):
    raise ValueError("Keep Mariam Hub links empty.")
if any('bmes' in p['m'].casefold() and (any(not l[1].startswith('posters/') for l in p['l']) or set(p) - {'t', 'm', 'l'}) for p in C.ABSTRACTS):   # only her own posters may be linked
    raise ValueError("List only public BMES citation metadata.")
out = ROOT / 'dist5'; out.mkdir(exist_ok=True); (out / 'assets').mkdir(exist_ok=True)
import shutil
for k, src in ASSET.items():
    dst = out / k; dst.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(src, dst)
(out / '.nojekyll').touch()
favicon = 'data:image/webp;base64,' + base64.b64encode(ASSET[rep['%%FAVICON%%']].read_bytes()).decode()
error_page = (ROOT / '404.html').read_text().replace('%%FAVICON_DATA%%', favicon)
(out / '404.html').write_text(error_page)
site_url = getattr(C, 'SITE_URL', '').strip()
if site_url and not site_url.endswith('/'): site_url += '/'
page = page.replace('content="og.jpg"', f'content="{esc(site_url)}og.jpg"')
if site_url: page = page.replace('<meta property="og:type"', f'<meta property="og:url" content="{esc(site_url)}">\n<link rel="canonical" href="{esc(site_url)}">\n<meta property="og:type"', 1)
if (ROOT / 'og.jpg').is_file(): shutil.copyfile(ROOT / 'og.jpg', out / 'og.jpg')
if (ROOT / 'cv.pdf').is_file(): shutil.copyfile(ROOT / 'cv.pdf', out / 'cv.pdf')
if (ROOT / 'resume.pdf').is_file(): shutil.copyfile(ROOT / 'resume.pdf', out / 'resume.pdf')
if NATURE:
    (out / 'nature').mkdir(exist_ok=True)
    for v in NATURE.values(): shutil.copyfile(W5 / 'art' / v, out / v)
if PROPS:
    (out / 'props').mkdir(exist_ok=True)
    for v in PROPS.values(): shutil.copyfile(W5 / 'art' / v, out / v)
for f in (ROOT / 'icons').glob('*'): shutil.copyfile(f, out / f.name)   # favicon.ico, PNG favicons, Apple and Android icons, manifest
if (ROOT / 'posters').is_dir(): shutil.copytree(ROOT / 'posters', out / 'posters', dirs_exist_ok=True)
(out / 'index.html').write_text(page); shutil.copyfile(ROOT / 'headshot.jpg', out / 'headshot.jpg')
vis = re.sub(r'base64,[A-Za-z0-9+/=]+', '', page)
print('ok', len(page) // 1024, 'KB html;', len(ASSET), 'assets; last-name hits:', len(re.findall(r'(?<![-/])Husain', vis)), '; em dashes in UI:', vis.count('—'))
one = page.replace(rep['%%WORLD_PRELOAD%%'], '').replace('headshot.jpg', 'data:image/jpeg;base64,' + b64('headshot.jpg'))
for k, src in ASSET.items():
    one = one.replace('"' + k + '"', '"data:image/webp;base64,' + base64.b64encode(src.read_bytes()).decode() + '"')
(ROOT / 'Mariam site preview.html').write_text(one); print('preview', len(one) // 1024, 'KB')
