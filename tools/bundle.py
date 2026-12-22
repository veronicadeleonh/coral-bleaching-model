"""Bundles the game into one self-contained HTML (CSS, JS and the sprite atlas inlined).
Used for the shareable preview. Run from the repo root: python3 tools/bundle.py [out.html]"""
import base64, re, sys
out = sys.argv[1] if len(sys.argv) > 1 else 'dist/reef-keeper.html'
html = open('index.html', encoding='utf8').read()
html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', lambda m: '<style>\n' + open(m.group(1), encoding='utf8').read() + '</style>', html)
atlas = 'data:image/png;base64,' + base64.b64encode(open('sprites/atlas.png', 'rb').read()).decode()
def js(m):
    src = open(m.group(1), encoding='utf8').read().replace("'sprites/atlas.png'", f"'{atlas}'")
    return '<script>\n' + src + '</script>'
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
import os; os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
open(out, 'w', encoding='utf8').write(html); print(out, len(html) // 1024, 'KB')
