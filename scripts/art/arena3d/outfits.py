"""Fight outfits: repaints the Rocketbox body textures (MIT) in each doctor's colours.
usage: outfits.py <folder with the original *-body.webp> <output folder>
Folds are sharpened so the cloth reads at phone size; trousers, shirts, cuffs and hems take the
fighter's colour; each back carries an emblem of our own (pulse, butterfly, scalpels, hammer)."""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw
A, B = sys.argv[1:3]; S = 1024 / 620
load = lambda n: cv2.imread(f'{A}/{n}-body.webp').astype(np.float32) / 255
hexc = lambda h: np.array([h & 255, h >> 8 & 255, h >> 16], np.float32) / 255
def poly(*p):
    m = np.zeros((1024, 1024), np.float32); cv2.fillPoly(m, [np.int32(np.array(p) * S)], 1); return m
rect = lambda x0, y0, x1, y1: poly((x0, y0), (x1, y0), (x1, y1), (x0, y1))
soft = lambda m, k=1.2: cv2.GaussianBlur(m, (0, 0), k)
def folds(im, k):  # local contrast on lightness
    l = im.max(2); d = l - cv2.GaussianBlur(l, (0, 0), 16); f = l - cv2.GaussianBlur(l, (0, 0), 3)
    return np.clip(im * (1 + (k * d + 0.7 * f) / np.maximum(l, .12))[..., None], 0, 1)
def dye(im, mask, col, lo=.25, ref=None):  # keep the cloth's own shading, change its colour
    l = im.max(2); r = ref or max(.05, np.percentile(l[mask > .5], 85)); s = np.clip(l / r, lo, 1.35)
    m = soft(mask)[..., None]; return im * (1 - m) + np.clip(hexc(col) * s[..., None], 0, 1) * m
def emblem(kind, col, size=300):
    q = 4; n = size * q; im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); P = lambda *a: [(x * n, y * n) for x, y in a]; w = int(.05 * n)
    d.ellipse([.04 * n, .04 * n, .96 * n, .96 * n], outline=255, width=int(.045 * n))
    if kind == 'pulse': d.line(P((.1, .54), (.3, .54), (.36, .44), (.42, .54), (.48, .2), (.56, .8), (.62, .48), (.68, .54), (.9, .54)), fill=255, width=w, joint='curve')
    if kind == 'butterfly':
        for s in (-1, 1):
            X = lambda x: .5 + s * x
            d.polygon(P((X(.03), .5), (X(.14), .22), (X(.33), .2), (X(.36), .4), (X(.2), .53)), fill=255); d.polygon(P((X(.03), .53), (X(.2), .57), (X(.27), .74), (X(.13), .8)), fill=255)
        d.line(P((.5, .3), (.5, .84)), fill=255, width=int(.03 * n))
    if kind == 'scalpel':
        for s in (-1, 1):
            X = lambda x: .5 + s * x
            d.line(P((X(.24), .78), (X(-.06), .42)), fill=255, width=int(.06 * n)); d.polygon(P((X(-.03), .45), (X(-.1), .38), (X(-.27), .2), (X(-.16), .4)), fill=255)
    if kind == 'hammer': d.line(P((.36, .84), (.58, .34)), fill=255, width=int(.05 * n)); d.polygon(P((.36, .2), (.84, .4), (.72, .56), (.42, .34)), fill=255)
    return np.asarray(im.resize((size, size), Image.LANCZOS), np.float32) / 255
def stamp(im, kind, col, cx, cy, size, a=.95):  # the back is upside down on these sheets
    n = int(size * S); e = cv2.rotate(cv2.resize(emblem(kind, col), (n, n), interpolation=cv2.INTER_AREA), cv2.ROTATE_180)
    x, y = int(cx * S - n / 2), int(cy * S - n / 2); r = im[y:y + n, x:x + n]; sh = np.clip(r.max(2) / max(.2, np.percentile(r.max(2), 85)), .35, 1.2)
    m = (e * a)[..., None]; im[y:y + n, x:x + n] = r * (1 - m) + np.clip(hexc(col) * sh[..., None], 0, 1) * m
def save(n, im): cv2.imwrite(f'{B}/{n}-fit.webp', (np.clip(im, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])

m1, m3, f2, m4 = map(load, ('m1', 'm3', 'f2', 'm4'))
hsv3 = cv2.cvtColor((m3 * 255).astype(np.uint8), cv2.COLOR_BGR2HSV)
legs = ((m3.max(2) < .3) & (m1.max(2) > .05)).astype(np.float32); legs = cv2.morphologyEx(legs, cv2.MORPH_CLOSE, np.ones((9, 9)))
legs = np.clip(legs - rect(180, 280, 435, 620), 0, 1); legs = np.maximum(legs, np.clip(rect(0, 0, 182, 262) + rect(438, 0, 620, 262), 0, 1))
sleeve = lambda y0, y1: np.clip(rect(0, y0, 190, y1) + rect(430, y0, 620, y1), 0, 1)
coat = lambda im: np.clip((1 - legs) * (im.max(2) > .4) - sleeve(514, 620), 0, 1)

def longcoat(im, trim, trouser, shirt, shirtmask, kind, cloth=None):
    c = coat(im); im = folds(im, 1.5)
    if cloth: im = dye(im, c * (1 - shirtmask), cloth, .2)
    else: im = im * (1 - soft(c)[..., None] * np.array([.10, .13, .13], np.float32))
    im = dye(im, legs, trouser, .35)
    im = dye(im, np.clip(rect(128, 514, 211, 620) + rect(212, 551, 250, 620) + rect(411, 514, 496, 620) + rect(374, 551, 410, 620), 0, 1) * (im.max(2) > .02), 0x1A1B20, .3, .8); im = dye(im, shirtmask, shirt, .3)
    im = dye(im, sleeve(476, 512), trim, .5); im = dye(im, np.clip(rect(205, 0, 418, 13) + rect(214, 531, 408, 547), 0, 1), trim, .5)
    lap = np.clip(poly((268, 292), (284, 284), (292, 318), (296, 470), (288, 474), (276, 400)) + poly((352, 292), (338, 284), (330, 318), (326, 470), (334, 474), (346, 400)), 0, 1); im = dye(im, lap, trim, .4)
    stamp(im, kind, trim, 312, 196, 104); return im
save('m1', longcoat(m1, 0xD0121F, 0x23252C, 0xC4121E, poly((294, 316), (328, 316), (326, 486), (311, 498), (297, 486)), 'pulse'))
blue = ((hsv3[..., 0] > 90) & (hsv3[..., 0] < 115) & (hsv3[..., 1] > 55)).astype(np.float32); blue = cv2.morphologyEx(blue, cv2.MORPH_CLOSE, np.ones((7, 7)))
save('m3', longcoat(m3, 0x1C57D6, 0x1B2233, 0x2B64C8, blue, 'hammer'))

h2 = cv2.cvtColor((f2 * 255).astype(np.uint8), cv2.COLOR_BGR2HSV); sh = ((h2[..., 0] > 100) & (h2[..., 0] < 130) & (h2[..., 1] > 40)).astype(np.float32); sh = cv2.morphologyEx(sh, cv2.MORPH_CLOSE, np.ones((7, 7)))
im = folds(f2, 1.5); wh = ((f2.max(2) > .55) & (sh < .5)).astype(np.float32) * (1 - np.clip(rect(0, 0, 110, 170) + rect(510, 0, 620, 170) + rect(330, 0, 400, 45), 0, 1)); im = im * (1 - soft(wh)[..., None] * np.array([.10, .13, .13], np.float32))
im = dye(im, sh, 0x7A2BD0, .3); im = dye(im, np.clip(rect(0, 165, 24, 312) + rect(596, 165, 620, 312), 0, 1), 0x7A2BD0, .5); im = dye(im, np.clip(rect(180, 582, 246, 600) + rect(372, 582, 442, 600) + rect(222, 24, 412, 44), 0, 1) * (f2.max(2) > .3), 0x7A2BD0, .5)
stamp(im, 'butterfly', 0x7A2BD0, 315, 196, 100); save('f2', im)

g = folds(m4, 1.6); hg = cv2.cvtColor((m4 * 255).astype(np.uint8), cv2.COLOR_BGR2HSV); gm = ((hg[..., 0] > 60) & (hg[..., 0] < 95) & (hg[..., 1] > 60)).astype(np.float32)
g = dye(g, gm, 0x0E7C55, .25); g = dye(g, np.clip(rect(0, 356, 200, 380) + rect(420, 356, 620, 380), 0, 1) * gm, 0x123026, .5); g = dye(g, np.clip(rect(0, 0, 190, 290) + rect(430, 0, 620, 290), 0, 1) * gm, 0x14463A, .3)
stamp(g, 'scalpel', 0xE8FFF4, 312, 160, 92); save('m4', g)
