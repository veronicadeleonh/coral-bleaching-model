"""Adds the effect sprites (nursery, larvae, debris) to sprites/atlas.png and js/sprites.js.

Each sprite is an ASCII map; one character = one pixel at the game's half resolution.
Run from the repo root: python3 tools/fx_sprites.py   (idempotent: replaces its own row)
"""
import json, re
from PIL import Image

ROW_Y = 170          # first free row under the coral sprites

ORANGE = {'k': (58, 20, 16), 'h': (255, 212, 154), 'm': (255, 158, 90), 's': (236, 111, 58), 'd': (184, 67, 42)}
BLEACH = {'k': (42, 54, 68), 'h': (255, 255, 255), 'm': (238, 242, 244), 's': (211, 219, 225), 'd': (154, 166, 176)}
BUOY = {'o': (46, 34, 12), 'w': (255, 240, 168), 'Y': (242, 193, 78), 'y': (201, 154, 60), 'r': (232, 69, 42), 'R': (160, 40, 30)}
PINK = {'w': (255, 244, 236), 'p': (255, 194, 204), 'P': (220, 90, 142), 'c': (255, 226, 214)}

SPRITES = {
    # a coral fragment tied to the nursery rope (rope passes through the bottom centre)
    'frag_0': (ORANGE, [
        '.k.....k.',
        'khk...khk',
        'kmk.k.kmk',
        'kmkkhkkmk',
        '.kmkmkmk.',
        '..kmsmk..',
        '...ksk...',
        '...kdk...',
        '....k....',
    ]),
    'frag_1': (ORANGE, [
        '...k.....',
        '..khk..k.',
        'k.kmk.khk',
        'hkkmkkmk.',
        'kmkmsmk..',
        '.kmsmk...',
        '..ksk....',
        '...kdk...',
        '....k....',
    ]),
    # the float at each end of the nursery frame
    'buoy': (BUOY, [
        '...ooooo...',
        '.ooYwwYYoo.',
        'oYwwYYYYYYo',
        'oYwYYYYYYyo',
        'orrrrrrrrRo',
        'oYYYYYYYyyo',
        '.ooyyyyyoo.',
        '...ooooo...',
    ]),
    # spawning: eggs rising, larvae settling
    'egg_0': (PINK, ['.p.', 'pwp', '.p.']),
    'egg_1': (PINK, ['.c.', 'cwc', '.c.']),
    'larva_0': (PINK, ['.pp..', 'pwppP', '.pp..']),
    'larva_1': (PINK, ['.pp.P', 'pwpp.', '.pp..']),
    # branches broken off by a cyclone
    'debris_0': (ORANGE, [
        'k.....k',
        'hk...kh',
        'mmk.kmk',
        '.kmmmk.',
        '..kdk..',
        '...k...',
    ]),
    'debris_1': (ORANGE, [
        '..kk...',
        '.khmk..',
        'kmmsmkk',
        '.kksdmk',
        '....kk.',
    ]),
}
for k in ('frag_0', 'frag_1', 'debris_0', 'debris_1'):
    SPRITES[k + '_b'] = (BLEACH, SPRITES[k][1])

def main():
    js = open('js/sprites.js', encoding='utf8').read()
    atlas = json.loads(re.search(r'const ATLAS = (\{.*?\});', js).group(1))
    atlas = {k: v for k, v in atlas.items() if k not in SPRITES}
    im = Image.open('sprites/atlas.png').convert('RGBA')
    h = max(len(rows) for _, rows in SPRITES.values())
    out = Image.new('RGBA', (im.width, ROW_Y + h + 1), (0, 0, 0, 0))
    out.paste(im.crop((0, 0, im.width, min(im.height, ROW_Y))), (0, 0))
    x = 0
    for key, (pal, rows) in SPRITES.items():
        w = len(rows[0]); assert all(len(r) == w for r in rows), key
        for yy, row in enumerate(rows):
            for xx, ch in enumerate(row):
                if ch != '.': out.putpixel((x + xx, ROW_Y + yy), pal[ch] + (255,))
        atlas[key] = [x, ROW_Y, w, len(rows)]
        x += w + 1
    assert x <= out.width
    out.save('sprites/atlas.png')
    js = re.sub(r'const ATLAS = \{.*?\};', 'const ATLAS = ' + json.dumps(atlas, separators=(',', ':')) + ';', js)
    open('js/sprites.js', 'w', encoding='utf8').write(js)
    print(f'{len(SPRITES)} sprites, row width {x}px')

main()
