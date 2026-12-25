"""Mortal Rounds arenas: five original pixel-art stages, 320x200, four frames each, drawn by code.
  python3 scripts/art/stages.py   -> img/fight/stage-1.png … stage-5.png (1280x200 strips)
1 night ward · 2 ambulance bay in the rain · 3 cath lab · 4 operating theatre · 5 rooftop helipad"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'fight')
W, H, N = 320, 200, 4
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
YY, XX = np.mgrid[:H, :W]; B = BAY[YY % 4, XX % 4]

class S:
    def __init__(s): s.im = Image.new('RGB', (W, H)); s.d = ImageDraw.Draw(s.im)
    def r(s, x0, y0, x1, y1, c): s.d.rectangle([x0, y0, x1, y1], fill=hx(c))
    def l(s, pts, c, w=1): s.d.line(pts, fill=hx(c), width=w)
    def p(s, pts, c): s.d.polygon(pts, fill=hx(c))
    def e(s, x, y, a, b, c): s.d.ellipse([x - a, y - b, x + a, y + b], fill=hx(c))
    def grad(s, y0, y1, cols, x0=0, x1=W - 1):
        """dithered vertical ramp through a few flat colours"""
        a = np.array(s.im); c = np.array([hx(k) for k in cols]); t = (YY - y0) / max(1, y1 - y0) * (len(c) - 1)
        i = np.clip(np.round(t + B * .9), 0, len(c) - 1).astype(int); m = (YY >= y0) & (YY <= y1) & (XX >= x0) & (XX <= x1)
        a[m] = c[i][m]; s.set(a)
    def set(s, a): s.im = Image.fromarray(a.astype(np.uint8)); s.d = ImageDraw.Draw(s.im)
    def glow(s, x, y, rx, ry, col, k=.5, steps=4, box=None):
        a = np.array(s.im).astype(float); q = np.clip(1 - np.hypot((XX - x) / rx, (YY - y) / ry), 0, 1)
        q = np.clip(np.round(q * steps + B * .9), 0, steps) / steps * k
        if box: q = q * ((XX >= box[0]) & (YY >= box[1]) & (XX <= box[2]) & (YY <= box[3]))
        s.set(np.clip(a + q[..., None] * np.array(hx(col)), 0, 255))
    def cone(s, x, y0, y1, w0, w1, col, k):
        a = np.array(s.im).astype(float); t = np.clip((YY - y0) / (y1 - y0), 0, 1); hw = w0 + (w1 - w0) * t
        q = ((np.abs(XX - x) < hw + B * 4) & (YY >= y0) & (YY <= y1)) * (1 - .55 * t) * k; q = np.round(q * 10 + B * .8) / 10
        s.set(np.clip(a + np.clip(q, 0, 1)[..., None] * np.array(hx(col)), 0, 255))
    def floor(s, y0, a, b, line, vx=160, n=26, rows=(4, 10, 19, 32)):
        s.grad(y0, H - 1, [a, b]); 
        for k in range(-n, n + 1): s.l([(vx + k * 13, y0), (vx + k * 44, H)], line)
        for r in rows: s.l([(0, y0 + r), (W, y0 + r)], line)
    def text(s, x, y, t, c, k=1):
        for ch in t:
            g = FONT.get(ch)
            if g:
                for i, v in enumerate(g):
                    if v == '1': s.r(x + (i % 3) * k, y + (i // 3) * k, x + (i % 3) * k + k - 1, y + (i // 3) * k + k - 1, c)
            x += 4 * k
FONT = {'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'E': '111100110100111', 'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'M': '101111111101101', 'N': '110101101101101',
        'O': '010101101101010', 'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010', 'U': '101101101101111', 'Y': '101101010010010', 'V': '101101101101010', 'D': '110101101101110', '1': '010110010010111', '2': '110001010100111', '7': '111001010010010', '9': '011101011001110', '8': '010101010101010', '4': '101101111001001', '6': '011100110101010'}

def ecg(s, x0, y, w, f, c, amp=8, per=26):
    pts = []; 
    for x in range(w):
        u = (x + 0) % per; v = {8: -1, 9: 2, 10: -amp, 11: -amp * .3, 12: amp * .45, 13: 0, 17: -2, 18: -3, 19: -2}.get(u, 0); pts.append((x0 + x, y + v))
    hd = int(w * (f + 1) / N); s.l(pts, c)
    s.r(x0 + max(0, hd - 7), y - amp - 2, x0 + hd - 1, y + amp, '08140f'); s.r(x0 + hd - 9, int(pts[max(0, hd - 9)][1]) - 1, x0 + hd - 7, int(pts[max(0, hd - 9)][1]) + 1, 'eafff0')
def monitor(s, x, y, w, h, f):
    s.r(x - 3, y - 3, x + w + 3, y + h + 3, '10141f'); s.r(x - 2, y - 2, x + w + 2, y - 2, '56627e'); s.r(x, y, x + w, y + h, '08140f')
    ecg(s, x + 1, y + int(h * .36), w - 2, f, '4cff8e', 6); s.l([(x + 1 + i, y + h * .66 + 2 * math.sin(i * .42 - f * 1.57)) for i in range(w - 16)], '4ac8ff')
    s.l([(x + 1 + i, y + h * .87 + 1.5 * math.sin(i * .2 - f * 1.57)) for i in range(w - 16)], 'ffd84a'); s.text(x + w - 12, y + int(h * .55), '98', '4ac8ff'); s.text(x + w - 12, y + h - 7, '16', 'ffd84a')
def city(s, y, seed, cols, lit, x0=0, x1=W, hmin=14, hmax=46, f=0):
    g = np.random.default_rng(seed)
    for c in cols:
        x = x0 - 4
        while x < x1:
            w = int(g.integers(10, 24)); h = int(g.integers(hmin, hmax)); xa, xb = max(x0, x), min(x1, x + w); 
            if xb > xa:
                s.r(xa, y - h, xb, y, c)
                for wy in range(y - h + 3, y - 2, 4):
                    for wx in range(x + 2, x + w - 1, 3):
                        z = g.random()
                        if z < .3 and xa < wx < xb and not (z < .012 and f % 2): s.r(wx, wy, wx, wy + 1, lit[int(z * 100) % len(lit)])
            x += w + int(g.integers(0, 3))
        hmin, hmax = int(hmin * .6), int(hmax * .7)

def ward(f):
    s = S(); s.grad(0, 146, ['131a34', '1b2747', '24365c', '2d4870'])
    s.r(0, 112, W, 146, '1c2c4c'); s.r(0, 111, W, 111, '4a6e9a'); s.r(0, 144, W, 147, '0e1730')
    for x in range(20, W, 40): s.l([(x, 113), (x, 143)], '17243f')
    # tall window with the moon
    s.r(96, 24, 224, 104, '0c1224'); 
    s.grad(28, 100, ['0a1030', '141c50', '2c2c74', '5a3c86'], 100, 220)
    g = np.random.default_rng(2)
    for _ in range(26):
        x, y = int(g.integers(102, 219)), int(g.integers(29, 66)); 
        if (x + f) % 5: s.r(x, y, x, y, 'dfe8ff')
    s.glow(196, 44, 26, 26, '8a94ff', .5, box=(100, 28, 220, 100)); s.e(196, 44, 9, 9, 'fff6d8'); s.e(199, 42, 2, 2, 'e4d2a8'); s.e(193, 47, 1, 1, 'e4d2a8')
    city(s, 100, 5, ['221f56', '14133a'], ['ffd36a', 'ffe9a8', '7ad0ff'], 100, 220, 16, 44, f)
    for x in (139, 180): s.r(x, 26, x + 2, 102, '0c1224'); s.r(x, 26, x, 102, '3c5680')
    s.r(98, 26, 222, 27, '5a7eae'); s.r(92, 103, 228, 107, '3c5680'); s.r(92, 103, 228, 103, '86aeda')
    monitor(s, 18, 44, 54, 34, f); s.r(42, 81, 46, 90, '10141f'); s.glow(45, 60, 60, 50, '1c6a44', .5)
    # bed and curtain, drip stand
    for x in range(246, 320, 7): s.r(x, 22, x + 6, 140, ['2f7f8c', '3a97a2', '49b0b6', '3a97a2'][(x // 7) % 4]); s.r(x, 22, x, 140, '1f5c6c')
    s.r(240, 18, 320, 21, 'aebcd4'); s.r(246, 138, 320, 140, '1f5c6c')
    s.r(8, 118, 70, 126, 'dfe7f6'); s.r(8, 126, 70, 131, '8a9abc'); s.r(6, 104, 9, 146, 'aebcd4'); s.r(68, 112, 71, 146, 'aebcd4'); s.r(10, 112, 26, 118, 'f6f9ff'); s.r(30, 116, 68, 124, '4a8ad0'); s.r(30, 116, 68, 117, '86bcf0')
    s.r(84, 40, 85, 146, 'c4d0e4'); s.r(79, 40, 90, 41, 'c4d0e4'); s.r(76, 43, 82, 57, 'bfe6f6'); s.r(76, 49, 82, 57, '6cc4ec'); s.l([(79, 58), (79, 78), (72, 100), (60, 116)], 'a8dcf0'); s.r(79, 60 + f * 4, 79, 61 + f * 4, 'ffffff')
    s.floor(147, '2c3e66', '101831', '22325a'); s.glow(160, 158, 90, 26, '5a6adf', .35); s.glow(196, 170, 26, 30, 'c8c8ff', .2)
    return s

def bay(f):
    s = S(); s.grad(0, 100, ['0a0a1e', '141238', '271c58', '47266c']); city(s, 104, 9, ['1c1746', '120f30'], ['ffb84a', 'ff6a9a', '6ad8ff'], 0, W, 34, 74, f)
    s.r(0, 105, W, 146, '14122e'); s.r(0, 124, W, 124, '3a3a72'); 
    for x in range(0, 178, 8): s.r(x, 125, x, 146, '2a2a58')
    # hospital wall with neon
    s.r(178, 30, 320, 146, '1a1c38'); s.r(178, 30, 320, 32, '4a4e86'); s.r(178, 30, 179, 146, '34386a')
    for y in range(38, 146, 9):
        s.l([(180, y), (319, y)], '14152c')
        for x in range(180 + (y // 9 % 2) * 9, 320, 18): s.l([(x, y), (x, y + 8)], '14152c')
    on = f != 2; c = 'ff4a5a' if on else '8a2438'; s.r(190, 40, 308, 60, '2a0c1c'); s.r(191, 41, 307, 59, '12081a'); s.text(214, 45, 'EMERGENCY', c, 2)
    s.p([(197, 45), (205, 50), (197, 55)], 'ffd45a'); s.p([(303, 45), (295, 50), (303, 55)], 'ffd45a')
    if on: s.glow(249, 50, 96, 42, 'c81e3c', .45)
    s.r(200, 76, 300, 146, '0c0e20'); s.r(204, 80, 296, 146, '9adcf0'); s.grad(80, 146, ['d6f6ff', '8ad0ea', '4a90b8'], 204, 296); s.r(248, 80, 251, 146, '0c0e20'); s.r(204, 108, 296, 110, 'e04a4a')
    s.e(228, 100, 5, 6, '2a5a7a'); s.p([(218, 146), (220, 110), (236, 110), (239, 146)], '2a5a7a'); s.r(194, 68, 308, 74, '5a5e9a'); s.r(194, 68, 308, 69, '9a9ede')
    s.glow(250, 130, 90, 60, '4a90c0', .3)
    # ambulance
    y = 0; s.p([(14, 92), (112, 92), (112, 138), (6, 138), (6, 118), (14, 100)], 'eef2fb') ; s.r(14, 92, 112, 93, 'ffffff'); s.p([(112, 98), (136, 98), (152, 118), (160, 121), (160, 138), (112, 138)], 'dfe6f4')
    s.p([(118, 102), (134, 102), (145, 118), (118, 118)], '2a4a7a'); s.p([(120, 104), (126, 104), (122, 117), (120, 117)], '7ab4e4'); s.r(6, 122, 160, 128, 'e0303e'); s.r(6, 122, 160, 122, 'ff7a7a'); s.r(6, 132, 160, 138, 'a8b4d0')
    s.r(58, 100, 64, 118, '2f7ade'); s.r(52, 106, 70, 112, '2f7ade'); s.r(22, 98, 42, 112, '2a4a7a'); s.l([(24, 110), (32, 99)], '7ab4e4', 2); s.r(154, 124, 160, 129, 'ffe9a8')
    for x in (34, 136): s.e(x, 138, 11, 11, '0a0c18'); s.e(x, 138, 5, 5, '8a94b0'); s.e(x, 138, 2, 2, '20243a')
    a = f % 2; s.r(72, 87, 82, 91, 'ff3a4a' if a else '6a1424'); s.r(84, 87, 94, 91, '1a3a8a' if a else '4a9aff'); s.glow(77 if a else 89, 88, 70, 46, 'ff2a3a' if a else '2a6aff', .7)
    s.grad(147, H - 1, ['20204a', '161636', '0c0c22']); 
    for x, c, w in ((77, 'ff3a4a' if a else '2a5ad0', 10), (249, 'c02a48' if on else '4a1430', 40), (250, '4a90b8', 30), (30, '6a6aa8', 20), (130, '5a5a98', 18)):
        for yy in range(149, H, 2):
            ww = int(w * (1 - (yy - 149) / 90) + 3 * math.sin(yy * 1.7 + f * 1.5)); s.l([(x - ww, yy), (x + ww, yy)], c) if (yy // 2 + f) % 3 else None
    s.glow(160, 200, 220, 40, '10102a', .4); g = np.random.default_rng(7)
    for _ in range(90):
        x, y0 = int(g.integers(0, W + 40)), int(g.integers(0, H)); y = (y0 + f * 50) % H; x -= int((y - y0) * .25); s.l([(x, y), (x - 2, y + 8)], '7a86c8' if g.random() < .6 else 'b4c0f4')
    for _ in range(18): x, y = int(g.integers(0, W)), int(g.integers(152, H)); s.l([(x - 2 - f, y), (x + 2 + f, y)], '6a76b8')
    return s

def cath(f):
    s = S(); s.grad(0, 146, ['081420', '0c2236', '10344c', '16485e']); 
    for x in range(0, W, 32): s.l([(x, 0), (x, 145)], '0a1c2c')
    s.r(0, 118, W, 120, '2ad0e0'); s.glow(160, 119, 260, 26, '1a90a0', .45); s.r(0, 142, W, 146, '061018')
    # screen boom: angiogram that fills with contrast
    s.r(150, 0, 154, 16, '56708a'); s.r(84, 14, 236, 86, '0a0f1a'); s.r(84, 14, 236, 15, '6a86a4'); s.r(88, 18, 160, 82, 'b8c4c8'); s.grad(18, 82, ['98a6ac', 'c4ced0', 'a8b4b8'], 88, 160)
    tree = [[(104, 24), (108, 32), (118, 38), (130, 46), (140, 58), (146, 74)], [(118, 38), (116, 50), (120, 62), (116, 76)], [(130, 46), (142, 46), (152, 52)], [(108, 32), (100, 42), (98, 56), (104, 70)], [(100, 42), (92, 48)], [(120, 62), (128, 72)], [(140, 58), (134, 68)]]
    for k, t in enumerate(tree):
        if k <= 1 + f * 2: s.l(t, '1c2a34', 3 if k == 0 else 2)
    s.r(127, 44, 130, 46, 'e04a3a' if f % 2 else 'ff9a6a'); s.l([(98, 18), (104, 24)], '3a4a54', 2)
    s.r(164, 18, 232, 48, '08140f'); ecg(s, 165, 32, 66, f, '4cff8e', 8); s.r(164, 52, 196, 82, '101c34'); s.r(200, 52, 232, 82, '101c34')
    for k in range(6): h = 5 + int(10 * abs(math.sin(k * 1.3 + f * .8))); s.r(168 + k * 4, 78 - h, 170 + k * 4, 78, '4ac8ff')
    s.e(216, 67, 11, 11, '1e3a6a'); s.e(216, 67, 6, 6, 'ff8a4a' if f % 2 else 'ffb46a'); s.e(216, 67, 2, 2, 'fff0c0'); s.glow(160, 50, 130, 70, '1c5a70', .4)
    # C-arm and table
    s.d.arc([232, 46, 318, 140], 60, 300, fill=hx('8fa6c0'), width=9); s.d.arc([234, 48, 316, 138], 60, 300, fill=hx('dfeaf6'), width=3); s.r(276, 40, 306, 54, 'dfeaf6'); s.r(276, 50, 306, 54, '8fa6c0'); s.r(280, 128, 304, 140, '56708a'); s.r(292, 40, 298, 44, 'ff5a4a' if f % 2 else '7a2a2a'); s.r(308, 60, 320, 146, '3a5268'); s.r(308, 60, 309, 146, '7a96b0')
    s.r(238, 96, 320, 101, 'cfdcec'); s.r(238, 101, 320, 103, '6a829c'); s.r(286, 92, 320, 96, '2f9ab0')
    s.r(8, 70, 58, 146, '24384e'); s.r(8, 70, 58, 72, '6a86a4'); 
    for y in range(80, 142, 14): s.r(12, y, 54, y + 10, '182838'); s.r(28, y + 3, 38, y + 4, '8fa6c0')
    s.r(14, 56, 26, 70, '3ac0a0'); s.r(30, 60, 36, 70, 'e8f0fa'); s.r(40, 52, 50, 70, 'f0b44a'); s.r(40, 52, 50, 55, 'fff0c0')
    s.floor(147, '1c4054', '081622', '143044'); s.glow(160, 152, 200, 40, '1a8a9a', .4); s.glow(160, 180, 60, 26, '6ad8e8', .15 + .03 * (f % 2)); return s

def theatre(f):
    s = S(); s.grad(0, 146, ['0a2a2c', '0f4040', '176056', '1f7a68'])
    for y in range(62, 146, 12):
        s.l([(0, y), (W, y)], '125046')
        for x in range(0, W, 16): s.l([(x, y), (x, y + 12)], '125046')
    # gallery with an audience
    s.r(0, 16, W, 58, '061416'); s.grad(18, 56, ['0c2a34', '143a44', '1a4850'], 0, W); g = np.random.default_rng(3)
    for k in range(17):
        x = 8 + k * 19 + int(g.integers(-3, 4)); b = (k + f) % 4 == 0; y = 40 - (2 if b else 0) + int(g.integers(0, 4)); c = ['0a1a20', '0e2229', '081418'][k % 3]
        s.e(x, y, 5, 6, c); s.p([(x - 10, 58), (x - 8, y + 9), (x - 3, y + 6), (x + 3, y + 6), (x + 8, y + 9), (x + 10, 58)], c)
        if b: s.l([(x + 7, y + 10), (x + 10, y - 6)], c, 3)
        s.r(x - 5, y - 1, x + 5, y, ['2a8a7a', '3a6ab0', 'b04a4a', '2a8a7a'][k % 4])
    s.r(0, 56, W, 61, '7ab4a8'); s.r(0, 56, W, 56, 'd0f4ea'); s.r(0, 60, W, 61, '2f6a60'); 
    for x in range(0, W, 80): s.r(x, 16, x + 2, 58, '7ab4a8')
    for k in range(3): s.l([(30 + k * 100, 54), (52 + k * 100, 18)], '2a6070', 1)
    # anaesthetic machine and trolley
    s.r(12, 92, 62, 142, 'cfe0e6'); s.r(12, 92, 62, 94, 'ffffff'); s.r(56, 94, 62, 142, '8aa4b0'); monitor(s, 16, 68, 42, 20, f)
    s.r(18, 98, 30, 114, '20404a'); s.r(20, 100 + (f in (1, 2)) * 5, 28, 113, '4ac0e0'); s.r(34, 98, 50, 102, '20404a'); s.e(38, 110, 3, 3, 'e04a4a'); s.e(47, 110, 3, 3, 'e8c04a'); s.r(18, 120, 50, 124, '8aa4b0'); s.r(18, 130, 50, 134, '8aa4b0'); s.l([(62, 104), (74, 112), (76, 130), (68, 140)], '6a90a0', 2)
    s.r(252, 104, 312, 107, 'e6f0f6'); s.r(252, 107, 312, 109, '7a98a8'); s.r(256, 109, 258, 146, 'a8c0cc'); s.r(306, 109, 308, 146, 'a8c0cc'); s.r(254, 128, 310, 130, 'a8c0cc'); s.r(260, 98, 280, 104, '2f8ad0'); s.r(284, 101, 306, 103, 'c0d0dc')
    for k in range(6): s.l([(285 + k * 4, 100), (285 + k * 4, 94 + k % 3)], 'f4faff')
    # lamps
    for x, y in ((112, 60), (212, 66)):
        s.l([(160, 0), (160, 8), (x, 26), (x, y - 8)], '9ac0c4', 3); s.e(x, y, 27, 9, '5a8088'); s.e(x, y - 1, 26, 8, 'e4f2f4'); s.e(x, y + 1, 22, 5, '3a5a62')
        for k in range(-2, 3): s.e(x + k * 9, y + 1, 3, 2, 'fffef0')
    s.floor(147, '2a7a6c', '0c302e', '206055')
    for x, y in ((112, 64), (212, 70)): s.cone(x, y, 199, 20, 58, 'e8ffe8', .17 + .015 * (f % 2))
    s.glow(112, 186, 70, 16, 'c8f0d8', .32); s.glow(212, 186, 70, 16, 'c8f0d8', .32); return s

def roof(f):
    s = S(); s.grad(0, 132, ['24103e', '4a1a5a', '8a2a62', 'd0485a', 'f4804a', 'ffc05a', 'ffe49a']); s.glow(160, 112, 120, 90, 'ff9a3a', .35)
    s.e(160, 112, 34, 34, 'fff0b0'); s.e(160, 112, 30, 30, 'fffbe0')
    for y, w in ((98, 1), (105, 2), (113, 3), (121, 4)): s.r(120, y, 200, y + w - 1, 'f8a050')
    for x, y, w, c in ((34, 58, 60, 'c84a68'), (52, 64, 80, 'e86a5e'), (250, 46, 70, 'b03a68'), (262, 52, 60, 'd8586a'), (196, 74, 50, 'f88a5a'), (90, 38, 44, '8a2a66')):
        x += f; s.e(x, y, w // 2, 3, c); s.e(x + 8, y - 3, w // 4, 3, c)
    city(s, 140, 12, ['a83a5c', '5c1f50', '2c1236'], ['ffd36a', 'ffb04a', 'fff0b0'], 0, W, 30, 58, f)
    # helicopter with a blurred rotor
    dy = [0, -1, -1, 0][f]; o = lambda pts: [(x + 4, y + dy + 4) for x, y in pts]
    s.p(o([(56, 54), (106, 60), (106, 65), (58, 70)]), 'c0283a'); s.p(o([(102, 48), (110, 48), (112, 66), (104, 66)]), '8a1a30'); s.p(o([(14, 58), (22, 48), (38, 44), (56, 46), (64, 56), (60, 70), (48, 76), (22, 76), (14, 68)]), 'e8344a'); s.p(o([(14, 66), (62, 66), (58, 71), (48, 76), (22, 76), (14, 70)]), 'f4f0f4')
    s.p(o([(16, 58), (24, 50), (32, 48), (32, 62), (15, 62)]), '20325a'); s.p(o([(20, 57), (25, 51), (28, 50), (24, 60)]), '8ac4f0'); s.p(o([(37, 48), (48, 48), (48, 61), (37, 61)]), '20325a'); s.r(52, 58 + dy, 53, 65 + dy, 'ffffff'); s.r(57, 58 + dy, 58, 65 + dy, 'ffffff'); s.r(52, 61 + dy, 58, 62 + dy, 'ffffff')
    s.l(o([(18, 82), (56, 82)]), '2c1236', 2); s.l(o([(26, 76), (24, 82)]), '2c1236', 2); s.l(o([(46, 76), (48, 82)]), '2c1236', 2); s.r(40, 42 + dy, 43, 48 + dy, '2c1236')
    a, b = [(-40, 46), (-20, 26), (-46, 38), (-30, 14)][f]; s.l([(42 + a, 42 + dy), (42 + b, 42 + dy)], 'f8d8d0', 2); s.l([(0, 41 + dy), (86, 41 + dy)], 'c86a70'); r = 7; t = f * .8; s.l([(111 - r * math.cos(t), 54 + dy - r * math.sin(t)), (111 + r * math.cos(t), 54 + dy + r * math.sin(t))], 'f8d8d0', 2)
    s.r(38, 78 + dy, 40, 80 + dy, 'ff5a5a' if f % 2 else '6a1a2a')
    # wind sock, rail and deck
    s.r(288, 78, 290, 146, '2c1236'); s.p([(290, 79), (312, 82 + f % 2), (312, 88 + f % 2), (290, 92)], 'ff7a3a'); s.p([(297, 80), (303, 81), (303, 90), (297, 91)], 'fff0e0')
    s.r(0, 140, W, 149, '2c1236'); s.r(0, 137, W, 138, 'ffb46a'); s.r(0, 139, W, 139, '3a1840'); 
    for x in range(6, W, 22): s.r(x, 137, x + 1, 150, '3a1840')
    s.grad(149, H - 1, ['7a3a5c', '54284e', '34183c', '1e0e2a']); s.r(0, 149, W, 149, 'ffc07a')
    s.d.ellipse([72, 153, 248, 197], outline=hx('ffd45a'), width=3); s.d.ellipse([86, 158, 234, 192], outline=hx('c88a5a'), width=1)
    s.p([(132, 163), (142, 163), (138, 188), (125, 188)], 'fff0d8'); s.p([(178, 163), (188, 163), (195, 188), (182, 188)], 'fff0d8'); s.r(138, 173, 184, 178, 'fff0d8'); s.glow(160, 160, 130, 26, 'ff8a3a', .35)
    for k, x in enumerate((24, 70, 250, 296)): on = (k + f) % 2; s.r(x, 158, x + 3, 160, 'fff4b0' if on else '8a5a4a'); s.glow(x + 1, 159, 13, 8, 'ffc04a', .8 * on)
    return s

ALL = [ward, bay, cath, theatre, roof]
if __name__ == '__main__':
    for k, fn in enumerate(ALL, 1):
        im = Image.new('RGB', (W * N, H)); [im.paste(fn(f).im, (f * W, 0)) for f in range(N)]
        im.quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'{OUT}/stage-{k}.png', optimize=True)
