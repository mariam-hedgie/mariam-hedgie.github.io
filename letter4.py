"""The letter contact form, taken from letter_src.html (the standalone test) and namespaced for the site.
Every class and id gets an l- prefix so nothing clashes with the site's own .sheet, .note, .foot and so on."""
import re, pathlib
SRC = pathlib.Path(__file__).parent / 'letter_src.html'
CLS = ['sheet', 'letter', 'blank', 'cap', 'err', 'bad', 'note', 'ncap', 'foot', 'alt', 'seal', 'status', 'sr', 'back', 'front', 'flap', 'wax']
IDS = ['stat', 'status', 'send', 'sig', 'at-wrap', 'env']
def parts():
    s = SRC.read_text()
    css = re.search(r'<style>(.*?)</style>', s, re.S).group(1)
    css = '\n'.join(l for l in css.split('\n') if not l.startswith('@font-face') and not re.match(r'(html,body|body|body::before|main|h1|\.sub)\{', l) and not l.startswith('*{'))
    css = css.replace(':root{', '.lw{').replace('@media (max-width:600px){:root{', '@media (max-width:600px){.lw{')
    css = re.sub(r'\.(' + '|'.join(CLS) + r')\b(?![-\w])', r'.l-\1', css)
    css = re.sub(r'#(' + '|'.join(IDS) + r')\b(?![-\w])', r'#l-\1', css)
    css = css.replace('::placeholder{', '.lw ::placeholder{').replace('input:focus-visible,select:focus-visible,textarea:focus-visible{', '.lw input:focus-visible,.lw select:focus-visible,.lw textarea:focus-visible{')
    css = css.replace('z-index:5;perspective', 'z-index:40;perspective') + '\n.lw,.lw *{text-shadow:none}.l-sheet{color:var(--ink)}'
    html = re.search(r'(<form class="sheet".*?</div>\s*)</main>', s, re.S).group(1)
    env = re.search(r'<div id="env".*?</div></div>', s, re.S).group(0)
    def fix(h):
        h = re.sub(r'class="([^"]*)"', lambda m: 'class="' + ' '.join('l-' + c if c in CLS else c for c in m.group(1).split()) + '"', h)
        return re.sub(r'id="(' + '|'.join(IDS) + r')"', r'id="l-\1"', h)
    html = '<div class="lw">' + fix(html) + fix(env) + '</div>'
    js = re.search(r'<script>(.*?)</script>', s, re.S).group(1)
    for i in IDS: js = js.replace(f"$('{i}')", f"$('l-{i}')")
    for c in ['flap', 'wax', 'front']: js = js.replace(f"querySelector('.{c}')", f"querySelector('.l-{c}')")
    js = js.replace("closest('.blank,.note')", "closest('.l-blank,.l-note')").replace("classList.toggle('bad'", "classList.toggle('l-bad'")
    js = js.replace("var API='%%API%%';", "var API='%%API%%';if(!document.getElementById('lf'))return;")
    # the contact backend takes name, email and message: fold who, where and topic into the message
    js = js.replace("body:JSON.stringify(d)", "body:JSON.stringify({name:d.name,email:d.email,message:'('+d.who+(d.org?' at '+d.org:'')+', about '+d.topic+')\\n\\n'+d.message})")
    # "Pause motion" on the site also skips the envelope's flight
    js = js.replace("if(rm.matches||!document.body.animate)return Promise.resolve();", "if(rm.matches||document.documentElement.classList.contains('paused')||!document.body.animate)return Promise.resolve();")
    js = js.replace("if(!rm.matches&&f.animate)", "if(!rm.matches&&!document.documentElement.classList.contains('paused')&&f.animate)")
    js = js.replace("document.body.appendChild(mirror)", "f.parentNode.appendChild(mirror)").replace("document.body.appendChild(meas)", "f.parentNode.appendChild(meas)").replace("var root=document.documentElement.style", "var root=f.parentNode.style")
    # the boxes use backdrop-filter, which would trap a fixed element inside them, so the envelope lives on <body>
    js = js.replace("var API='%%API%%';", "var API='%%API%%';(function(){var e=document.getElementById('l-env');if(e&&e.parentNode!==document.body)document.body.appendChild(e);})();", 1)
    # the contact section is hidden until you open About, so measure again whenever a view opens
    js = js.replace("document.fonts.ready.then(layout);", "document.fonts.ready.then(layout);addEventListener('mh-view',function(){setTimeout(layout,40);});")
    for k in ['$(\'l-', 'l-bad', 'closest(\'.l-blank', 'API']: assert k in js, k
    return css, html, js
if __name__ == '__main__':
    c, h, j = parts(); print(len(c), len(h), len(j)); print(re.findall(r'class="[^"]*"', h)[:12])
