"""Macht aus den (hochgerechneten) Ebenen die Bilder für die Szene.  python -I bilder.py <ordner up/> <lagen.npz> <maske.png> <ziel assets/img/film>
Quer: ganzes Bild. Hoch: die mittleren 46 % für Handys im Hochformat."""
import sys, os
import numpy as np
from PIL import Image
UP, LAGEN, MASKE, ZIEL = sys.argv[1:5]; os.makedirs(ZIEL, exist_ok=True)
def lade(n):
    p = f'{UP}/aus/{n}.png'; hoch = os.path.exists(p); return Image.open(p if hoch else f'{UP}/ein/{n}.png').convert('RGB'), hoch
def raus(im, n, w, q):
    h = round(w*im.height/im.width); im.resize((w, h), Image.LANCZOS, reducing_gap=3.).save(f'{ZIEL}/{n}.webp', quality=q, method=6)
    a, b = round(im.width*.27), round(im.width*.73); m = im.crop((a, 0, b, im.height)); H = 1280 if not n.startswith('k') else 1180; m.resize((round(H*m.width/m.height), H), Image.LANCZOS, reducing_gap=3.).save(f'{ZIEL}/{n}-hoch.webp', quality=q-4, method=6)
z = np.load(LAGEN)
E = [915, 837, 751, 664, 577, 490, 406, 321, 230]
ra = z['ra'].copy(); Y, X = np.mgrid[0:941, 0:1672]
for a, b in zip(E[1:], E[:-1]): ra[(Y > a+13) & (Y < b-3) & ((X < 596) | (X > 1083))] = 0
ka = z['ka'].copy(); ka[134:187, 960] = .8; ka[134:187, 966] = .8
M = np.dstack([np.asarray(Image.open(MASKE).convert('L')), (ra*255).round().astype(np.uint8), (ka*255).round().astype(np.uint8)]).astype(np.uint8)
raus(Image.fromarray(M), 'masken', 1672, 90)
# Die ersten Filmbilder farblich ans Foto angleichen, damit der Übergang unsichtbar bleibt
FOTO = np.asarray(lade('haus')[0].resize((1672, 941), Image.LANCZOS)).astype(np.float32); STAERKE = {1: 1., 2: .8, 3: .55, 4: .3, 5: .12}
SCHRITTE = [[.751583, -3.4463, -3.0622], [1.17970, -112.945, -88.148], [1.18107, -113.315, -72.218], [1.17315, -108.279, -70.791], [1.17977, -112.911, -74.330]]
def angleichen(im, i):
    s, x, y = 1., 0., 0.
    for a, b, c in SCHRITTE[:i]: s, x, y = a*s, a*x+b, a*y+c                      # Foto (1672) → Filmbild i (1248)
    v = np.asarray(im.resize((1248, 704), Image.LANCZOS)).astype(np.float32); f = np.asarray(Image.fromarray(FOTO.astype(np.uint8)).transform((1248, 704), Image.AFFINE, (1/s, 0, -x/s, 0, 1/s, -y/s), Image.BICUBIC)).astype(np.float32)
    A = np.asarray(im).astype(np.float32); aus = A.copy(); q = np.linspace(1, 99, 40)
    for k in range(3): p, z2 = np.percentile(v[20:-20, 20:-20, k], q), np.percentile(f[20:-20, 20:-20, k], q); aus[..., k] = np.interp(A[..., k], np.maximum.accumulate(p+np.arange(40)*1e-3), z2)
    return Image.fromarray((A+(aus-A)*STAERKE[i]).clip(0, 255).astype(np.uint8))
nur = sys.argv[5].split(',') if len(sys.argv) > 5 else ['platz', 'haus', 'rohbau', 'kran', 'zimmer']+['k%02d' % i for i in range(1, 14)]
for n in nur:
    im, hoch = lade(n)
    if n[0] == 'k' and n[1:].isdigit() and int(n[1:]) in STAERKE: im = angleichen(im, int(n[1:]))
    if n in ('kran', 'rohbau'):                                    # unsichtbare Flächen ruhig machen: spart Gewicht
        from scipy.ndimage import maximum_filter, gaussian_filter
        a = (z['ka'] if n == 'kran' else z['ra']) > .02; a[134:187, 958:969] |= n == 'kran'; a = gaussian_filter(maximum_filter(a.astype(np.float32), 13), 3)
        A = np.asarray(im).astype(np.float32); g = np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize(im.size, 2)).astype(np.float32)[..., None]/255; g = np.clip(g*2.2, 0, 1)
        if n == 'kran':
            k = im.width/1672; A[int(134*k):int(187*k), int(959.6*k):int(961.4*k)] = (66, 62, 60); A[int(134*k):int(187*k), int(965.6*k):int(967.4*k)] = (66, 62, 60)
        im = Image.fromarray((A*g+np.float32([84, 96, 128])*(1-g)).clip(0, 255).astype(np.uint8))
    raus(im, n, 2048 if n in ('platz', 'haus', 'rohbau') else 1920, 78 if n in ('haus', 'platz') else 70); print(n, 'hochgerechnet' if hoch else 'klein', os.path.getsize(f'{ZIEL}/{n}.webp')//1024, 'KB', flush=True)
