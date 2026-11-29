#!/usr/bin/env python3
import glob, os, sys
root = os.path.dirname(os.path.abspath(__file__))
parts = sorted(glob.glob(os.path.join(root, 'src', '[0-9][0-9]_*.js')))
js = "(()=>{'use strict';\n" + "\n".join(open(p, encoding='utf-8').read() for p in parts) + "\n})();"
tpl = open(os.path.join(root, 'src', 'template.html'), encoding='utf-8').read()
import base64
fonts = [
    ('JetBrains Mono', 600, 'normal', 'jetbrains-mono-latin-600-normal.woff2'),
    ('JetBrains Mono', 800, 'normal', 'jetbrains-mono-latin-800-normal.woff2'),
    ('Noto Sans Runic', 400, 'normal', 'noto-sans-runic-runic-400-normal.woff2'),
    ('Blankenburg', 400, 'normal', 'blankenburg-latin-400-normal.woff2'),
    ('EB Garamond', 700, 'normal', 'eb-garamond-latin-700-normal.woff2'),
    ('EB Garamond', 400, 'italic', 'eb-garamond-latin-400-italic.woff2'),
]
# the licence asks that every copy of a font carries its copyright notice: the full texts are in fonts/OFL-*.txt
css = ('/* Fonts, each under the SIL Open Font License 1.1 (https://openfontlicense.org):'
       ' JetBrains Mono, Copyright 2020 The JetBrains Mono Project Authors; Noto Sans Runic, Copyright 2022 The Noto Project Authors;'
       ' Blankenburg, Copyright (c) 2009 Peter Wiegel; EB Garamond, Copyright (c) 2010-2013 Georg Duffner */\n') + '\n'.join("@font-face{font-family:'%s';font-weight:%d;font-style:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (f, w, st, base64.b64encode(open(os.path.join(root, 'fonts', n), 'rb').read()).decode()) for f, w, st, n in fonts)
out = tpl.replace('/*__FONTS__*/', css).replace('/*__JS__*/', js)
dist = os.environ.get('OUT', 'dist')
os.makedirs(os.path.join(root, dist), exist_ok=True)
open(os.path.join(root, dist, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
open(os.path.join(root, dist, 'bundle.js'), 'w', encoding='utf-8', newline='\n').write(js)
# the soundtrack: rendered tracks (music/audio/*.ogg) + OST player page (music/index.html) are served under /music/
import shutil
tracks = sorted(glob.glob(os.path.join(root, 'music', 'audio', '*.ogg')))
if tracks:
    os.makedirs(os.path.join(root, dist, 'music'), exist_ok=True)
    for t in tracks: shutil.copy2(t, os.path.join(root, dist, 'music'))
    ost_page = os.path.join(root, 'music', 'index.html')
    if os.path.exists(ost_page): shutil.copy2(ost_page, os.path.join(root, dist, 'music', 'index.html'))
print('built', len(out)//1024, 'KB from', [os.path.basename(p) for p in parts], '+', len(tracks), 'music tracks')
