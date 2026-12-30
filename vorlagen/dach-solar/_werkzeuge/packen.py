"""Macht aus den gerechneten Lichtdaten die kleinen Bilddateien für die Website:  python -I packen.py <arbeitsordner> <innenordner> <assets/3d>
atlas.webp: Rot = weiche Schatten, Grün/Blau = Zimmerlicht unten/oben · boden.webp: Licht aus Wohnzimmer/Küche/Obergeschoss · innen.webp: Rundblicke in die Zimmer"""
import bpy, sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
A, I, Z = sys.argv[1], sys.argv[2], sys.argv[3]
def exr(p):
    if not os.path.exists(p): print('fehlt', p); return None
    im = bpy.data.images.load(p); w, h = im.size; a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, :3]
def speicher(a, n, q): Image.fromarray((np.clip(a, 0, 1)*255+.5).astype('uint8')).save(f'{Z}/{n}.webp', quality=q, method=6); print(n, a.shape, os.path.getsize(f'{Z}/{n}.webp')//1024, 'KB')
gross = lambda a, g: np.asarray(Image.fromarray(a.astype(np.float32)).resize((g, g), Image.BICUBIC))
# Wände: ao direkt, Licht als Wurzel (im Shader wieder quadriert)
npy = lambda n: np.load(f'{A}/atlas_{n}.npy').astype(np.float32).mean(-1) if os.path.exists(f'{A}/atlas_{n}.npy') else None
ao, eg, og = npy('ao'), npy('eg'), npy('og'); G = 2048; ao = gaussian_filter(ao, .8); L = [np.zeros((G, G), np.float32) if x is None else np.sqrt(np.clip(gross(gaussian_filter(x, .8), G)/k, 0, 1)) for x, k in ((eg, .55), (og, .55))]
for n, x in (('eg', eg), ('og', og)):
    if x is not None: print(n, 'hellste Stellen', np.percentile(x, [50, 90, 99, 99.9]))
speicher(np.stack([ao, *L], -1), 'atlas', 82)
b = [exr(f'{A}/boden_{n}.exr') for n in ('wohnen', 'kueche', 'og')]; bw = [np.zeros((G, G), np.float32) if x is None else gross(x.mean(-1), G) for x in b]; print('Boden, hellste', [np.percentile(x, 99.9) for x in bw]); K = max(np.percentile(bw[0], 99.95), 1e-3); print('Teiler', K)
speicher(np.stack([np.sqrt(np.clip(x/K, 0, 1)) for x in bw], -1), 'boden', 84)
x = exr(f'{A}/boden_ao.exr').mean(-1); far = np.median(x[:40]); speicher(np.repeat(np.clip(x/far, 0, 1)[..., None], 3, -1), 'boden-ao', 88)
PL = {'w': (0, 0, 1024), 's1': (0, 1024, 512), 's2': (1024, 0, 768), 's3': (512, 1024, 512), 'g': (1024, 768, 768), 'd1': (1792, 0, 256), 'd2': (1792, 256, 256), 'o': (1792, 512, 256)}; at = np.zeros((1536, 2048, 3), np.float32)
for n, (px, py, g) in PL.items():
    a = exr(f'{I}/innen_{n}.exr')
    if a is None: continue
    if a.shape[0] != g: a = np.stack([gross(a[..., k], g) for k in range(3)], -1)
    at[py:py+g, px:px+g] = np.sqrt(np.clip(a/2.6, 0, 1))
speicher(at, 'innen', 86); Image.open(f'{Z}/innen.webp').resize((1024, 768), Image.LANCZOS).save(f'{Z}/innen-klein.webp', quality=84, method=6)
