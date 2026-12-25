"""Share image for /rounds/ from the game's own art.  python3 scripts/art/og.py"""
import os, re
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(__file__), '..', '..'); A = R + '/img/fight/'
src = open(R + '/js/core/pixfont.js').read(); G = {a or b or c: g for a, b, c, g in re.findall(r"(?:([A-Z0-9])|'(.)'|\"(.)\"): '([01]{35})'", src)}
def text(im, cx, y, t, k, top=(255, 226, 122), bot=(255, 122, 26), edge=(20, 10, 26)):
    cells = []; x = 0
    for ch in t:
        if ch == ' ': x += 3; continue
        cells += [(x + i % 5, i // 5) for i, v in enumerate(G[ch]) if v == '1']; x += 6
    x0 = cx - (x - 1) * k // 2; d = ImageDraw.Draw(im); b = lambda a, c, col: d.rectangle([x0 + a * k, y + c * k, x0 + a * k + k - 1, y + c * k + k - 1], fill=col)
    for a, c in cells:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1, 2): b(a + dx, c + dy, edge)
    for a, c in cells: b(a, c, tuple(int(p + (q - p) * c / 6) for p, q in zip(top, bot)))
im = Image.open(A + 'stage-5.png').convert('RGB').crop((0, 0, 320, 200))
def put(who, col, row, x, y=76, flip=False):
    s = Image.open(A + f'f-{who}.png').convert('RGBA').crop((col * 128, row * 120, col * 128 + 128, row * 120 + 120))
    if flip: s = s.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    im.paste(s, (x, y), s)
put('cobalt', 1, 3, 172, flip=True); put('red', 3, 2, 62)
h = Image.open(A + 'hit.png').convert('RGBA').crop((64, 0, 128, 64)); im.paste(h, (158, 92), h)
im = im.resize((1280, 800), 0).crop((40, 126, 1240, 756))
text(im, 600, 36, 'MORTAL ROUNDS', 12); text(im, 600, 556, 'FIGHT OTHER DOCTORS WITH MCQS', 5, (255, 255, 255), (214, 224, 244))
im.save(R + '/media/mortal-rounds-og.jpg', quality=92, subsampling=0)
