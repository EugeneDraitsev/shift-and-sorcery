#!/usr/bin/env python3
import glob, os, sys
root = os.path.dirname(os.path.abspath(__file__))
parts = sorted(glob.glob(os.path.join(root, 'src', '[0-9][0-9]_*.js')))
js = "(()=>{'use strict';\n" + "\n".join(open(p, encoding='utf-8').read() for p in parts) + "\n})();"
tpl = open(os.path.join(root, 'src', 'template.html'), encoding='utf-8').read()
import base64
fonts = [('JetBrains Mono', 600, 'jetbrains-mono-latin-600-normal.woff2'), ('JetBrains Mono', 800, 'jetbrains-mono-latin-800-normal.woff2'), ('Noto Sans Runic', 400, 'noto-sans-runic-runic-400-normal.woff2')]
css = '/* JetBrains Mono, Noto Sans Runic: SIL Open Font License 1.1 */\n' + '\n'.join("@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (f, w, base64.b64encode(open(os.path.join(root, 'fonts', n), 'rb').read()).decode()) for f, w, n in fonts)
out = tpl.replace('/*__FONTS__*/', css).replace('/*__JS__*/', js)
dist = os.environ.get('OUT', 'dist')
os.makedirs(os.path.join(root, dist), exist_ok=True)
open(os.path.join(root, dist, 'index.html'), 'w', encoding='utf-8', newline='\n').write(out)
open(os.path.join(root, dist, 'bundle.js'), 'w', encoding='utf-8', newline='\n').write(js)
print('built', len(out)//1024, 'KB from', [os.path.basename(p) for p in parts])
