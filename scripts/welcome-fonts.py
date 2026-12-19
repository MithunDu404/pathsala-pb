"""Cuts the landing page's fonts (authoring/welcome-fonts) down to what public/welcome uses. Run again after adding new
letters, or new text to the wobbling title word or the book names; rename the files (V) because browsers keep them for a year.
    py -3.12 scripts/welcome-fonts.py
"""
import json
import re
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

V = 2
SRC, WEB = Path('authoring/welcome-fonts'), Path('public/welcome')
OUT = WEB / 'fonts'
read = lambda *names: ''.join((WEB / n).read_text(encoding='utf8') for n in names)
page = read('index.html', 'lang.js', 'data.js', 'page.js', 'scene.js', 'characters.js')
wobble = ''.join(re.findall(r'class="wiggle">([^<]*)<', page))
books = ''.join(b['t'] + b['en'] for b in json.loads(read('data.js').split('BOOKS=')[1].strip().rstrip(';')))
assert wobble and books
ASCII = {chr(c) for c in range(32, 127)}


def cut(src, name, text, axes=None):
    bengali = 'bengali' in src
    chars = {c for c in text if (0x980 <= ord(c) <= 0x9FF or c in '।॥\u200c\u200d\u25cc') == bengali and c.isprintable() | (c in '\u200c\u200d')}
    f = TTFont(SRC / f'{src}.woff2')
    o = subset.Options()
    o.hinting = False
    if bengali:
        o.layout_features = ['*']
    s = subset.Subsetter(o)
    s.populate(unicodes=[ord(c) for c in chars])
    s.subset(f)
    if axes:
        f = instancer.instantiateVariableFont(f, axes)
    f.flavor = 'woff2'
    out = OUT / f'{name}-{V}.woff2'
    f.save(out)
    print(f'{out.name:28} {out.stat().st_size / 1024:6.1f} KB')


OUT.mkdir(exist_ok=True)
for script in ('bengali', 'latin'):
    every = page + (''.join(ASCII) if script == 'latin' else '')
    cut(f'anek-bangla-{script}', f'text-{script}', every, {'wght': (450, 800), 'wdth': 100})
    cut(f'anek-bangla-{script}', f'title-{script}', every, {'wght': 800, 'wdth': 88})
    cut(f'anek-bangla-{script}', f'book-{script}', books, {'wght': 800, 'wdth': 75})
    cut(f'anek-bangla-{script}', f'wobble-{script}', wobble, {'wght': (500, 800), 'wdth': (75, 122)})
    cut(f'atma-{script}', f'hand-{script}', every)
