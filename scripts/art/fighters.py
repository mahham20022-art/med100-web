"""Mortal Rounds fighters: original 16-bit style sprites, drawn by code (no AI images, no borrowed art).
A small articulated rig is posed, shaded in flat tones and written as one sheet per fighter.
  python3 scripts/art/fighters.py        -> img/fight/f-*.png, p-*.png, hit.png
Sheet: 8 columns x 6 rows of 128x120. Rows: idle, punch, kick, hit, ko, win.
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'fight')
W, H, SS, GY = 128, 120, 4, 113
COLS = 8
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
R = lambda *a: [hx(x) for x in a]          # outline, shadow, mid, light, highlight
COAT = R('2b3350', '8792b8', 'c3cce4', 'eef2fb', 'ffffff')
SKIN = {'a': R('4a2018', '9a5238', 'cf8558', 'eeb080', 'ffd3a6'), 'b': R('34160f', '6e3a26', '9c5a3a', 'c47e54', 'e2a478'),
        'c': R('220f0c', '4c281c', '74412c', '9a5c3e', 'be7f58')}
GLOVE = R('12304a', '1f6a9a', '3aa0d0', '74d0f0', 'd0f6ff')
SHOE = R('0c0e18', '20243a', '3a4060', '6a7298', 'aab4d4')
SCR = {'red': R('3a0a14', '8a1a24', 'c8303a', 'ee5a4c', 'ff9a78'), 'blue': R('0c1a4a', '1c3c96', '2f64d6', '5a96f4', 'a4d0ff'),
       'green': R('062e2a', '0e6a58', '1c9c7c', '46cc9c', 'a2f2c8'), 'violet': R('26104a', '562a92', '8446cc', 'b076ee', 'dcb4ff')}
METAL = R('161a2a', '4a546c', '8290a8', 'bcc8da', 'f4faff')
DARK = R('0a0c16', '1c2236', '30384e', '4c566e', '78849c')
GOLD = R('4a2406', 'a8600e', 'e89a20', 'ffcc4a', 'fff0a4')
HAIR = {'black': R('08080e', '14141f', '262636', '40405a', '66668a'), 'brown': R('1a0c08', '36190f', '5a2e1a', '84492a', 'b06c40'), 'grey': R('24262e', '565a68', '8a90a0', 'bcc2d0', 'e8ecf4')}
LIGHT = np.array([0.38, -0.66, 0.65]); LIGHT /= np.linalg.norm(LIGHT)

class Cv:
    def __init__(s, w=W, h=H): s.w, s.h = w, h; s.px = np.zeros((h, w, 4), np.uint8)
    def mask(s, draw):
        im = Image.new('L', (s.w * SS, s.h * SS)); draw(ImageDraw.Draw(im))
        return np.asarray(im.resize((s.w, s.h), Image.BOX)) >= 118
    def paint(s, m, col): s.px[m] = (*col, 255)
    def part(s, m, ramp, bulge=6, line=True, bias=0.0):
        if not m.any(): return m
        if line: s.paint(nd.binary_dilation(m) & ~m, ramp[0])
        d = nd.distance_transform_edt(np.pad(m, 2))[2:-2, 2:-2]
        t = np.clip(d / bulge, 0, 1); z = nd.gaussian_filter(np.sqrt(1 - (1 - t) ** 2) * bulge, 1.6)
        gy, gx = np.gradient(z); n = np.stack([-gx, -gy, np.ones_like(z) * .9], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        l = n @ LIGHT + bias
        for lo, k in ((-9, 1), (.44, 2), (.70, 3), (.93, 4)): s.paint(m & (l >= lo), ramp[k])
        return m
    def poly(s, pts): return s.mask(lambda d: d.polygon([(x * SS, y * SS) for x, y in pts], fill=255))
    def limb(s, a, b, ra, rb):
        def f(d):
            n = 26
            for i in range(n + 1):
                t = i / n; x = (a[0] + (b[0] - a[0]) * t) * SS; y = (a[1] + (b[1] - a[1]) * t) * SS; r = (ra + (rb - ra) * t) * SS
                d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        return s.mask(f)
    def line(s, pts, w, col, clip=None):
        m = s.mask(lambda d: d.line([(x * SS, y * SS) for x, y in pts], fill=255, width=int(w * SS), joint='curve'))
        if clip is not None: m &= clip
        s.paint(m, col); return m

def local(o, ang, k=1.0):
    """local axes: u up the body, v forward. ang 0 = upright, + leans forward (right)."""
    c, sn = math.cos(ang), math.sin(ang)
    return lambda v, u: (o[0] + (v * c + u * sn) * k, o[1] + (v * sn - u * c) * k)

def ik(a, b, l1, l2, side):
    dx, dy = b[0] - a[0], b[1] - a[1]; d = max(1e-3, math.hypot(dx, dy)); m = l1 + l2 - .2
    if d > m: b = (a[0] + dx * m / d, a[1] + dy * m / d); dx, dy = b[0] - a[0], b[1] - a[1]; d = m
    x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - x * x)) * side
    return (a[0] + dx * x / d - dy * h / d, a[1] + dy * x / d + dx * h / d), b

# ---------------------------------------------------------------- heads
def head(c, o, ang, F, mood, tail, k=1.0):
    P = local(o, ang, k); sk = SKIN[F.get('skin', 'a')]; q = lambda *p: c.poly([P(*a) for a in p])
    if F['kind'] == 'bot': return bot_head(c, P, q, F, mood, k)
    hat = SCR[F['col']]; hr = HAIR[F.get('hair', 'brown')]
    if F['top'] in ('cap', 'band'):     # the knot's tails stream behind
        for dy, ln in ((0, 1), (-3, .78)):
            pts = [P(-8, 13 + dy)] + [P(-8 - j * 4.2 * ln, 13 + dy + math.sin(tail + j * .9) * 1.6 - j * .9 + (3 - j) * 0) for j in range(1, 5)]
            up = [(x, y - 1.5 * k) for x, y in pts]; dn = [(x, y + 1.5 * k) for x, y in reversed(pts)]
            c.part(c.poly(up + dn), hat, 2 * k)
    if F['top'] == 'pony':
        pts = [P(-7, 14), P(-13, 14 + math.sin(tail)), P(-18, 8 + 2 * math.sin(tail)), P(-20, 0 + 3 * math.sin(tail - .6)), P(-15, 4), P(-11, 8), P(-7, 9)]
        c.part(c.poly(pts), hr, 4 * k)
    c.part(q((-5, 4), (4, 4), (4, -4), (-6, -4)), sk, 4 * k, bias=-.25)
    # skull and jaw
    fc = c.part(q((-8, 16), (-8.4, 8), (-6, 3), (-1, -.6), (4.6, -1), (7.6, 1.6), (8, 5.4), (9.6, 7), (8.4, 10), (8.2, 16), (4, 20), (-4, 20)), sk, 7 * k)
    if F.get('beard'): c.part(q((-6, 8), (-6, 2.6), (-1, -1.4), (5, -1.8), (8, 1.4), (7.8, 5), (3.6, 5.8), (1, 5), (-2, 9)) , hr, 4 * k, line=False)
    c.part(q((-3.8, 10.6), (-1.4, 10.8), (-1.2, 6.4), (-3, 6)), sk, 2 * k, line=False); c.line([P(-3.8, 10.4), P(-3.8, 6.6), P(-2, 5.8)], .9 * k, sk[1])
    # top
    if F['top'] == 'cap':
        if F.get('hair'): c.part(q((-8.4, 13), (-4, 13), (-4.6, 7), (-8, 6)), hr, 3 * k, line=False)
        c.part(q((-9, 12.5), (-9.6, 17), (-7, 21.5), (-1, 23.4), (5, 22.4), (8.8, 18.4), (9, 14), (2, 12.6)), hat, 7 * k)
        c.line([P(-9, 14.4), P(1, 14.4), P(9, 15.8)], 1 * k, hat[1])
    else:
        c.part(q((-8.8, 7), (-9.8, 14), (-8, 20.6), (-2, 23.6), (4.4, 23), (9, 18.6), (8.4, 14.6), (4, 17.4), (-1.6, 15.6), (-3.8, 11), (-5, 7)), hr, 6 * k)
        if F['top'] == 'band': c.part(q((-9.4, 12.8), (-9.4, 16), (8.8, 17.2), (8.8, 14.2)), hat, 2.4 * k)
    # face
    dk = hx('1a0f14'); wh = (255, 255, 255)
    if mood == 'ouch':
        c.line([P(2, 11.6), P(4, 10), P(2, 8.6)], 1 * k, dk); c.line([P(8, 11.6), P(6.4, 10), P(8, 8.6)], 1 * k, dk)
        c.paint(q((3.4, 5), (8, 5.2), (7.4, 1.4), (4, 1.4)), hx('5a1018')); c.line([P(3.8, 4.4), P(7.6, 4.6)], 1 * k, wh)
    elif mood == 'out':
        for v in (3, 7): c.line([P(v - 1.2, 11), P(v + 1.2, 8.4)], .9 * k, dk); c.line([P(v - 1.2, 8.4), P(v + 1.2, 11)], .9 * k, dk)
        c.line([P(3.6, 3.4), P(7, 3.4)], 1.1 * k, hx('5a1018'))
    else:
        for v0, v1 in ((1.2, 4), (6, 7.9)):
            c.paint(q((v0, 10.8), (v1, 10.8), (v1, 8.4), (v0, 8.4)), wh); mid = v1 - 1.3
            c.paint(q((mid, 10.8), (v1, 10.8), (v1, 8.4), (mid, 8.4)), dk)
        br = hr[0] if F.get('hair') != 'grey' else hr[1]
        c.line([P(.4, 12.6), P(4.6, 11.4)], 1.3 * k, br); c.line([P(6, 11.4), P(8.4, 12.4)], 1.2 * k, br)
        if mood == 'yell': c.paint(q((3, 5.2), (7.8, 5.4), (7.2, 1.8), (3.8, 1.8)), hx('5a1018')); c.line([P(3.4, 4.6), P(7.4, 4.8)], 1 * k, wh)
        elif mood == 'grin': c.paint(q((3, 5), (8, 5.4), (7, 2.8), (4, 2.6)), wh); c.line([P(3, 2.8), P(7, 2.7)], .7 * k, sk[0])
        else: c.line([P(4, 3.7), P(7.4, 3.9)], 1 * k, sk[0])
    if F.get('specs') and mood not in ('out',):
        for v in (2.8, 7.2): c.line([P(v - 2, 12), P(v + 1.8, 12), P(v + 1.8, 7.6), P(v - 2, 7.6), P(v - 2, 12)], .8 * k, hx('10141f'))
        c.line([P(.8, 10.8), P(-3, 11)], .8 * k, hx('10141f'))

def bot_head(c, P, q, F, mood, k):
    c.part(q((-4, 4), (4, 4), (4, -5), (-4, -5)), DARK, 3 * k)
    c.line([P(-3, 20), P(-5, 28)], 1.4 * k, METAL[1])
    ax, ay = P(-5, 28); c.part(c.mask(lambda d: d.ellipse([(ax - 2.4 * k) * SS, (ay - 2.4 * k) * SS, (ax + 2.4 * k) * SS, (ay + 2.4 * k) * SS], fill=255)), GOLD if mood != 'out' else DARK, 2 * k)
    c.part(q((-10, 17), (-9, 21), (-5, 23), (5, 23), (9.6, 20), (10.4, 14), (10, 5), (7, 0), (-5, -1), (-9.4, 3)), METAL, 6 * k)
    c.part(q((-6, 14.6), (10.6, 15.6), (10.8, 7.6), (-4, 6.8)), DARK, 3 * k)
    ey = {'ouch': hx('ff4a3a'), 'out': hx('3a4458')}.get(mood, hx(EYE)); hi = (255, 255, 255)
    if mood == 'out':
        for v in (.4, 7): c.line([P(v - 1.6, 12.8), P(v + 1.6, 9.4)], 1 * k, ey); c.line([P(v - 1.6, 9.4), P(v + 1.6, 12.8)], 1 * k, ey)
    else:
        for v0, v1 in ((-2.4, 2.2), (5.2, 9)): c.paint(q((v0, 13.4), (v1, 12.4 if mood != 'grin' else 13.4), (v1, 9), (v0, 9)), ey); c.paint(q((v0 + .4, 12.6), (v0 + 1.8, 12.4), (v0 + 1.8, 11), (v0 + .4, 11)), hi)
    for v in (1, 3.4, 5.8): c.line([P(v, 4.4), P(v, 1.8)], .9 * k, METAL[0])
    x, y = P(-8, 10); c.part(c.mask(lambda d: d.ellipse([(x - 3 * k) * SS, (y - 3 * k) * SS, (x + 3 * k) * SS, (y + 3 * k) * SS], fill=255)), MITT, 3 * k)

# ---------------------------------------------------------------- body
def fist(c, p, a, ramp, big=1.0):
    P = local(p, a, big); c.part(c.poly([P(*x) for x in ((-4.6, -3.4), (-5, 2.6), (-2, 5), (3.4, 4.6), (5.4, 1.6), (5, -3), (1.6, -4.8))]), ramp, 4.4 * big)
    for v in (-1.2, 1.2): c.line([P(v + 1, 4), P(v + 2, .6)], .8, ramp[1])

def shoe(c, p, a, ramp):
    P = local(p, a); c.part(c.poly([P(*x) for x in ((-5, 5), (3, 6), (6, 3.4), (11.4, 1.6), (12, -2.4), (-5.6, -2.4))]), ramp, 4); c.line([P(-5, -1.9), P(11.4, -1.9)], 1.2, (236, 240, 250) if ramp is SHOE else METAL[1])

def fighter(F, p):
    c = Cv(); bot = F['kind'] == 'bot'; tr = DARK if bot else SCR[F['col']]; ct = METAL if bot else COAT
    pel, lean = p['pel'], math.radians(p['lean']); T = local(pel, lean)
    neck = T(1, 34); hang = lean * .55 + math.radians(p.get('nod', 0)); sw = p.get('sway', 0)
    # ground shadow
    xs = [p['fF'][0], p['fB'][0], pel[0]]; sx0, sx1 = min(xs) - 14, max(xs) + 18; air = max(0, GY - max(p['fF'][1], p['fB'][1]) - 3)
    if p.get('flat'): sx0, sx1 = p['flat']
    m = c.mask(lambda d: d.ellipse([(sx0 + air * .4) * SS, (GY - 2.4) * SS, (sx1 - air * .4) * SS, (GY + 4) * SS], fill=255)); c.px[m] = (6, 8, 18, 120)
    hipF, hipB = T(3.4, 0), T(-3.6, 1); shF, shB = T(-5.4, 28), T(9.4, 28.6)
    # far arm
    eB, hB = ik(shB, p['hB'], 17, 16.5, p.get('eB', 1)); AR = COAT if not bot else METAL; gl = DARK if bot else GLOVE
    def arm(sh, e, h, bias):
        c.part(c.limb(sh, e, 6.6, 5), AR, 6, bias=bias); f = (e[0] + (h[0] - e[0]) * .74, e[1] + (h[1] - e[1]) * .74)
        c.part(c.limb(e, f, 5.2, 4.6), AR, 5, bias=bias)
        if bot: c.part(c.limb(e, e, 3.6, 3.6), DARK, 3)
        fist(c, h, math.atan2(h[1] - e[1], h[0] - e[0]) + math.pi / 2 - 1.2, MITT if bot else gl, p.get('big', 1) if sh is (shB if p.get('lead') == 'B' else shF) else 1)
    arm(shB, eB, hB, -.2)
    # far leg, coat tail, near leg
    def leg(hip, foot, sd, bias):
        kn, ft = ik(hip, (foot[0], foot[1] - 6), 25, 25, sd); c.part(c.limb(hip, kn, 8.4, 6.2), tr, 7, bias=bias); c.part(c.limb(kn, ft, 6.2, 4.6), tr, 5.6, bias=bias)
        if bot: c.part(c.limb(kn, kn, 4.4, 4.4), METAL, 4)
        shoe(c, (ft[0], ft[1] + 4), math.radians(foot[2]), METAL if bot else SHOE)
    leg(hipB, p['fB'], p.get('kB', -1), -.22)
    if not bot:
        c.part(c.poly([T(-12, 9), T(5, 8), T(3 - sw * .3, -12), T(-3 - sw * .8, -20 + abs(sw) * .5), T(-14 - sw * 1.3, -17 + abs(sw) * .9)]), COAT, 6, bias=-.3)
    leg(hipF, p['fF'], p.get('kF', -1), 0)
    # torso
    if bot:
        c.part(c.poly([T(-8, -3), T(9, -3), T(10, 6), T(-9, 6)]), DARK, 5)
        c.part(c.poly([T(-9, 5), T(10, 5), T(15, 20), T(14, 32), T(5, 35), T(-8, 34), T(-13, 26), T(-12, 14)]), METAL, 9)
        c.part(c.poly([T(-2, 26), T(11, 26), T(10.4, 14), T(-2, 14)]), DARK, 3)
        c.line([T(-1, 20), T(2, 20), T(3.4, 24), T(5.2, 16), T(6.4, 20), T(10, 20)], 1, hx('6af08a') if p['mood'] != 'out' else hx('3a4458'))
        for v, cc in ((-8, 'ff5a4a'), (-5.6, 'ffcc4a')): c.line([T(v, 10), T(v, 8)], 1.8, hx(cc))
    else:
        s = SCR[F['col']]
        c.part(c.poly([T(-6, 2), T(10, 2), T(12, 14), T(12, 30), T(2, 34), T(-6, 30)]), s, 8)
        c.line([T(2.6, 33), T(7, 25), T(10.4, 32)], 1, s[0])
        # near half of the open coat with its skirt, and the far lapel edge
        c.part(c.poly([T(9.4, 33), T(14, 29), T(14, 14), T(12, 4), T(13 + sw * .2, -10), T(9.6, -9), T(9.4, 8), T(11, 22)]), COAT, 4, bias=-.12)
        co = c.part(c.poly([T(2.4, 34.5), T(-7, 33.5), T(-13, 28), T(-12.4, 14), T(-10, 5), T(-13 - sw * .9, -13 + abs(sw) * .5), T(-2 - sw * .6, -17), T(5 - sw * .2, -13), T(3.6, 5), T(3.4, 18), T(5.6, 25)]), COAT, 9)
        c.line([T(2.6, 33.4), T(-.8, 26), T(4.2, 18.4)], 1, COAT[1], co); c.line([T(-9, 6.6), T(2.6, 6)], .9, COAT[1], co)
        c.part(c.poly([T(-8, 20), T(-2.4, 20), T(-2.8, 13.4), T(-7.6, 13.4)]), COAT, 3, line=False, bias=-.06); c.line([T(-8, 20), T(-2.4, 20)], 1, COAT[1]); c.line([T(-6.4, 22.4), T(-6.4, 18)], 1.2, s[3]); c.line([T(-4.2, 22), T(-4.2, 18)], 1.1, hx('ffcc4a'))
        c.line([T(-1, 35), T(1, 27), T(4, 20), T(7, 17)], 1.5, hx('1c2236')); c.line([T(9, 34), T(9, 26), T(7, 19), T(7, 17)], 1.5, hx('1c2236'))
        x, y = T(7, 14.4); c.part(c.mask(lambda d: d.ellipse([(x - 2.7) * SS, (y - 2.7) * SS, (x + 2.7) * SS, (y + 2.7) * SS], fill=255)), METAL, 2.6)
    head(c, (neck[0] + math.sin(hang) * 2, neck[1] - math.cos(hang) * 2), hang, F, p['mood'], p.get('tail', 0))
    # near arm
    eF, hF = ik(shF, p['hF'], 17, 16.5, p.get('eF', 1)); arm(shF, eF, hF, .03)
    # speed arc
    if p.get('arc'):
        a = p['arc']; m = c.poly(a); keep = c.px[..., 3] == 0; c.px[m & keep] = (255, 246, 200, 235)
        m2 = nd.binary_dilation(m, iterations=2) & keep & ~m; c.px[m2] = (255, 170, 60, 150)
    if p.get('stars') is not None:
        for j in range(4):
            t = p['stars'] + j * math.pi / 2; x, y = p['starsAt'][0] + math.cos(t) * 13, p['starsAt'][1] + math.sin(t) * 4
            for dx, dy, cc in ((0, 0, 'ffffff'), (1, 0, 'ffd84a'), (-1, 0, 'ffd84a'), (0, 1, 'ffd84a'), (0, -1, 'ffd84a'), (2, 0, 'e89a20'), (-2, 0, 'e89a20'), (0, 2, 'e89a20'), (0, -2, 'e89a20')):
                xx, yy = int(x + dx), int(y + dy)
                if 0 <= xx < W and 0 <= yy < H: c.px[yy, xx] = (*hx(cc), 255)
    return c.px

# ---------------------------------------------------------------- poses
X = 46
BASE = dict(pel=(X, GY - 48), lean=9, hF=(X + 21, GY - 69), hB=(X + 34, GY - 77), fF=(X - 15, GY, 0), fB=(X + 17, GY, 0), eF=1, eB=1, mood='set', sway=0, tail=0)
def mix(a, b, t):
    o = {}
    for k in set(a) | set(b):
        u, v = a.get(k, b.get(k)), b.get(k, a.get(k))
        if isinstance(u, tuple) and k not in ('flat',) and all(isinstance(z, (int, float)) for z in u): o[k] = tuple(p + (q - p) * t for p, q in zip(u, v))
        elif isinstance(u, (int, float)) and k not in ('eF', 'eB', 'kF', 'kB'): o[k] = u + (v - u) * t
        else: o[k] = v if t >= .5 else u
    return o
def P(**k): return {**BASE, **k}
def poses():
    g = GY; idle = []
    for j in range(6):
        a = j / 6 * 2 * math.pi; b = math.sin(a) * 1.7
        idle.append(P(pel=(X, g - 48 + b), lean=9 + b * .7, hF=(X + 21 + math.cos(a), g - 69 + b * 1.6), hB=(X + 34 - math.cos(a), g - 77 + b * 1.4), sway=math.sin(a - 1) * 2, tail=a))
    pu = P(pel=(X + 14, g - 42), lean=25, hF=(X + 75, g - 72), hB=(X + 28, g - 68), fF=(X - 18, g, 16), fB=(X + 34, g, 0), mood='yell', sway=7, tail=2, big=1.35)
    wind = P(pel=(X - 5, g - 44), lean=-6, hF=(X - 16, g - 66), hB=(X + 27, g - 74), sway=-4, tail=1, eF=1)
    punch = [wind, {**wind, 'pel': (X - 7, g - 41), 'lean': -10}, {**pu, 'arc': [(X - 4, g - 58), (X + 30, g - 56), (X + 58, g - 60), (X + 72, g - 70), (X + 60, g - 82), (X + 40, g - 82)]}, pu, mix(pu, BASE, .25), mix(pu, BASE, .7)]
    ki = P(pel=(X + 6, g - 50), lean=-24, hF=(X - 12, g - 70), hB=(X + 14, g - 86), fF=(X + 71, g - 70, -62), fB=(X + 4, g, 0), kF=-1, mood='yell', sway=9, tail=3)
    k0 = P(pel=(X + 1, g - 47), lean=2, fF=(X + 20, g - 32, -10), fB=(X + 6, g, 0), hF=(X + 4, g - 72), hB=(X + 26, g - 84), sway=5, tail=1)
    kick = [P(pel=(X - 3, g - 41), lean=14, sway=-3), k0, {**ki, 'arc': [(X + 18, g - 12), (X + 34, g - 16), (X + 48, g - 26), (X + 57, g - 42), (X + 58, g - 56), (X + 52, g - 56), (X + 48, g - 42), (X + 38, g - 28)]}, ki, mix(ki, k0, .5), mix(k0, BASE, .6)]
    h1 = P(pel=(X, g - 46), lean=-22, nod=-18, hF=(X + 4, g - 52), hB=(X + 30, g - 64), fF=(X - 11, g, 0), fB=(X + 21, g, -14), mood='ouch', sway=-7, tail=4)
    hit = [{**h1}, {**h1, 'pel': (X - 1, g - 45), 'lean': -29, 'hB': (X + 32, g - 74)}, mix(h1, BASE, .3), {**mix(h1, BASE, .7), 'mood': 'ouch'}]
    air = P(pel=(X + 14, g - 40), lean=-62, nod=-6, hF=(X + 4, g - 72), hB=(X + 24, g - 84), fF=(X + 54, g - 26, -40), fB=(X + 60, g - 38, -50), mood='ouch', sway=-6, tail=5)
    low = P(pel=(X + 16, g - 24), lean=-82, nod=16, hF=(X - 18, g - 48), hB=(X + 6, g - 58), fF=(X + 60, g - 18, -55), fB=(X + 64, g - 30, -60), mood='ouch', sway=-3, tail=5, flat=(4, 118))
    dn = P(pel=(X + 14, g - 14), lean=-89, nod=40, hF=(X + 6, g - 7), hB=(X - 2, g - 27), fF=(X + 62, g - 2, -78), fB=(X + 63, g - 6, -70), mood='out', sway=0, tail=5.6, flat=(2, 118), eF=1, eB=-1, kF=-1, kB=-1)
    bn = {**dn, 'pel': (X + 14, g - 20), 'fF': (X + 60, g - 11, -78), 'fB': (X + 61, g - 17, -70), 'lean': -86}
    st = dict(starsAt=(20, g - 36))
    ko = [h1, air, low, dn, bn] + [{**dn, **st, 'stars': z} for z in (0, .52, 1.05)]
    wi = P(pel=(X + 4, g - 49), lean=-3, hF=(X - 24, g - 100), hB=(X + 22, g - 46), fF=(X - 8, g, 0), fB=(X + 14, g, 0), eF=1, eB=1, mood='grin', sway=1, tail=0)
    win = [mix(BASE, wi, .5)] + [{**wi, 'pel': (X + 4, g - 49 - b), 'hF': (X - 22, g - 99 - b * 3), 'tail': j * 1.5, 'sway': 2 * math.sin(j * 1.5)} for j, b in enumerate((0, 1.4, 2.2, 1.4))]
    return [idle, punch, kick, hit, ko, win]

CAST = {
    'red': dict(kind='doc', col='red', top='cap', hair='brown', skin='a'),
    'cobalt': dict(kind='doc', col='blue', top='short', hair='grey', skin='a'),
    'green': dict(kind='doc', col='green', top='band', hair='black', skin='c', beard=True),
    'violet': dict(kind='doc', col='violet', top='pony', hair='black', skin='b', specs=True),
    # the three practice bots, easiest to hardest
    'pixel': dict(kind='bot', col='green', top='', plate='leaf', eye='fff27a', mitt='blue'),
    'cortex': dict(kind='bot', col='red', top='', plate='steel', eye='5af0ff', mitt='red'),
    'omega': dict(kind='bot', col='violet', top='', plate='night', eye='ff3a4a', mitt='violet'),
}
PLATES = {'steel': METAL, 'leaf': R('0a2a1c', '2a7a4a', '4cb870', '8ee8a0', 'e0ffe4'), 'night': R('08060e', '1e1830', '342a50', '5a4a82', 'a690d8')}
MITT, EYE = SCR['red'], '5af0ff'
def dress(F):
    global METAL, MITT, EYE
    METAL = PLATES[F.get('plate', 'steel')]; MITT = SCR[F.get('mitt', 'red')]; EYE = F.get('eye', '5af0ff')

def save(px, path):
    """exact palette PNG: the art uses fewer than 256 colours, so nothing is lost"""
    px = px.copy(); px[px[..., 3] == 0] = 0
    u, inv = np.unique(px.reshape(-1, 4), axis=0, return_inverse=True)
    if len(u) > 256: Image.fromarray(px, 'RGBA').save(path, optimize=True); print('rgba', path, len(u)); return
    im = Image.fromarray(inv.reshape(px.shape[:2]).astype(np.uint8), 'P'); im.putpalette(u[:, :3].tobytes())
    im.save(path, optimize=True, transparency=bytes(u[:, 3].tolist()))

def portrait(F):
    c = Cv(40, 40); g = np.linspace(0, 1, 40)[:, None, None]; col = SCR[F['col']] if F['kind'] != 'bot' else METAL
    a, b = np.array(col[1]), np.array(col[0]); bg = np.round((a * (1 - g) + b * g) / 12) * 12
    c.px[..., :3] = np.broadcast_to(bg, (40, 40, 3)); c.px[..., 3] = 255
    P2 = local((19, 33), 0, 1.4); 
    c.part(c.poly([(2, 41), (4, 35), (13, 31), (27, 31), (36, 35), (38, 41)]), COAT if F['kind'] != 'bot' else METAL, 6)
    if F['kind'] != 'bot': c.part(c.poly([(14, 31), (26, 31), (21, 41), (19, 41)]), SCR[F['col']], 3)
    head(c, (18, 32), .04, F, 'set', 1, 1.25); return c.px

def burst():
    """impact flash, 6 frames of 64"""
    out = np.zeros((64, 384, 4), np.uint8); cols = [hx(x) for x in ('ffffff', 'fff0a0', 'ffc23a', 'ff7a1e', 'c8301e')]
    rng = np.random.default_rng(4); ang = np.sort(rng.uniform(0, 2 * math.pi, 11)); ln = rng.uniform(.62, 1, 11)
    for f in range(6):
        c = Cv(64, 64); R1 = [15, 27, 31, 31, 30, 28][f]; hole = [0, 0, 6, 15, 21, 25][f]; lay = 5 if f < 4 else 3
        for j in range(lay):
            r = R1 * (1 - j * .17); pts = []
            for a, l in zip(ang, ln): pts += [(32 + math.cos(a) * r * l, 32 + math.sin(a) * r * l), (32 + math.cos(a + .28) * r * .42, 32 + math.sin(a + .28) * r * .42)]
            c.paint(c.poly(pts), cols[4 - j])
        yy, xx = np.mgrid[:64, :64]; c.px[np.hypot(xx - 31.5, yy - 31.5) < hole] = 0
        out[:, f * 64:(f + 1) * 64] = c.px
    return out

if __name__ == '__main__':
    only = sys.argv[1:] or CAST; rows = poses()
    for n in only:
        F = CAST[n]; dress(F); sh = np.zeros((H * len(rows), W * COLS, 4), np.uint8)
        for r, fr in enumerate(rows):
            for k, p in enumerate(fr): sh[r * H:(r + 1) * H, k * W:(k + 1) * W] = fighter(F, p)
        save(sh, f'{OUT}/f-{n}.png'); save(portrait(F), f'{OUT}/p-{n}.png')
    save(burst(), f'{OUT}/hit.png')
