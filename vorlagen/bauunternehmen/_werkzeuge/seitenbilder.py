"""Bilder für die normalen Abschnitte.  python -I seitenbilder.py <up/> <maske.png> <m3d/> <ziel assets/img>"""
import sys, os, math, random
import numpy as np
from PIL import Image, ImageFilter
UP, MASKE, M3D, ZIEL = sys.argv[1:5]; NUR = sys.argv[5] if len(sys.argv) > 5 else 'alles'   # 'frei' = nur die freigestellten Bilder
def foto(n, w):
    p = f'{UP}/aus/{n}.png'; im = Image.open(p if os.path.exists(p) else f'{UP}/ein/{n}.png').convert('RGB'); return im.resize((w, round(w*im.height/im.width)), Image.LANCZOS, reducing_gap=3.)
def frei(p, namen, breiten, q=82):                      # Renderbild: Rauschen am Rand der Freistellung abschneiden
    if not os.path.exists(p): return print('fehlt', p)
    a = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32); a[..., 3] = np.clip((a[..., 3]-12)*255/243, 0, 255); a[a[..., 3] < 1, :3] = 0
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; o = np.clip((R-np.maximum(G, B)-28)/70, 0, 1)*(R > 60)      # Orange auf die Markenfarbe ziehen (Render wirkt sonst lachsfarben)
    a[..., 1] = G*(1-.14*o); a[..., 2] = B*(1-.68*o)
    H, W = a.shape[:2]; X = np.arange(W)[None]; Y = np.arange(H)[:, None]; rand = np.clip(np.minimum(np.minimum(X, W-1-X)/(W*.10), (H-1-Y)/(H*.05)), 0, 1); rand = rand*rand*(3-2*rand)   # Schatten läuft zum Rand hin aus
    s = a[..., 3] < 235; a[..., 3] = np.where(s & (np.arange(H)[:, None] > H*.55), a[..., 3]*rand, a[..., 3]); im = Image.fromarray(a.astype(np.uint8))
    for b, n in zip(breiten, namen): im.resize((b, round(b*im.height/im.width)), Image.LANCZOS).save(f'{ZIEL}/{n}.webp', quality=q, method=6); print(n, os.path.getsize(f'{ZIEL}/{n}.webp')//1024, 'KB')
frei(f'{M3D}/lader_gross.png', ['lader-900', 'lader-1600', 'lader-2000'], [900, 1600, 2000]); frei(f'{M3D}/lkw_gross.png', ['lkw-900', 'lkw-1600', 'lkw-2200'], [900, 1600, 2200])
frei(f'{M3D}/lkw_seite.png', ['lkw-seite'], [1920]); frei(f'{M3D}/haken_gross.png', ['haken'], [560])
if NUR == 'frei': sys.exit()
lum = lambda a: (a.astype(np.float32)/255) @ np.float32([.30, .55, .15])
weich = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
W = 3344; k = W/1672; h = np.asarray(foto('haus', W)); m = np.asarray(Image.open(MASKE).convert('L').resize((h.shape[1], h.shape[0]), 2)).astype(np.float32)/255
# Zweifarbig auf Orange: Himmel wird reines Markenorange, Haus und Straße schwarz mit Zeichnung
l = lum(h); himmel = weich(.02, .16, (h[..., 2].astype(np.float32)-h[..., 0])/255)*(1-m); y = np.arange(h.shape[0])[:, None]/h.shape[0]
t = np.clip((l-.10)/.62, 0, 1)**.85; t = t*m + (1-m)*(himmel + (1-himmel)*np.clip((l-.08)/.7, 0, 1)); t = np.where((m < .5) & (y < .70), np.maximum(t, 1-m), t)
c = np.float32([20, 24, 29])*(1-t[..., None])+np.float32([255, 95, 20])*t[..., None]
x0, x1 = int(556*k), int(1124*k); yy1 = int(938*k); yy0 = int(yy1-(x1-x0)/.62); Image.fromarray(c.clip(0, 255).astype(np.uint8)).crop((x0, max(0, yy0), x1, yy1)).resize((900, round(900*(yy1-max(0, yy0))/(x1-x0))), Image.LANCZOS).save(f'{ZIEL}/duo.webp', quality=80, method=6)
# Foto in den großen Ziffern: helle, kontrastreiche Fassade
f = np.asarray(foto('haus', W)); f = f[int(228*k):int(800*k), int(600*k):int(1082*k)]; f = f[: int((f.shape[1])*.66)]; g = np.clip((lum(f)-.12)/.42, 0, 1)**.8
c = np.float32([44, 54, 64])*(1-g[..., None])+np.float32([246, 249, 251])*g[..., None]; Image.fromarray(c.astype(np.uint8)).resize((1600, round(1600*f.shape[0]/f.shape[1])), Image.LANCZOS).save(f'{ZIEL}/ziffern.webp', quality=76, method=6)
# Plakatgrund: grauer Rohbau vor hellem Himmel
r = lum(np.asarray(foto('rohbau', W))); g = r*m+lum(np.asarray(foto('platz', W)))*(1-m); g = np.clip(g*1.45, 0, 1); y = np.arange(g.shape[0])[:, None]/g.shape[0]
c = np.float32([122, 134, 143])*(1-g[..., None])+np.float32([244, 247, 249])*g[..., None]; c = c*(1-(1-weich(.18, .95, y))[..., None]*(1-m)[..., None]*.9)+np.float32([226, 233, 238])*((1-weich(.18, .95, y))[..., None]*(1-m)[..., None]*.9)
Image.fromarray(c.clip(0, 255).astype(np.uint8)).resize((1920, 1081), Image.LANCZOS).save(f'{ZIEL}/plakat-grund.webp', quality=72, method=6)
# Blasse Skyline mit Kränen (Vektor, kachelbar)
random.seed(11); s = []
def reihe(farbe, n, hmin, hmax, b0, b1, fenster=False):
    x = -20
    while x < 1500:
        b = random.randint(b0, b1); H = random.randint(hmin, hmax); s.append(f'<path fill="{farbe}" d="M{x} 400V{400-H}h{b}V400z"/>')
        if random.random() < .4: s.append(f'<path fill="{farbe}" d="M{x+b*.2:.0f} {400-H}v-{random.randint(8, 22)}h{b*.45:.0f}v22z"/>')
        x += b+random.choice([0, 0, 14, 46, 90])
reihe('#dbe3e9', 1, 70, 260, 60, 130); reihe('#d2dbe2', 1, 30, 150, 70, 150)
def kran(x, y, l, r):
    p = f'M{x} 400V{y}M{x+7} 400V{y}M{x-l*.28:.0f} {y+6}H{x+l}M{x+4} {y-18}L{x+l*.7:.0f} {y+2}M{x+4} {y-18}L{x-l*.24:.0f} {y+4}M{x} {y+4}L{x+4} {y-18}L{x+7} {y+4}'
    p += ''.join(f'M{x} {q}l7 9M{x+7} {q}l-7 9' for q in range(y+8, 392, 18))+''.join(f'M{x+q} {y+6}l5 -6l5 6' for q in range(10, l-10, 10)); s.append(f'<path fill="none" stroke="#c6d1d9" stroke-width="2" d="{p}"/>'+(f'<path fill="#c6d1d9" d="M{x-l*.28:.0f} {y+4}h{l*.1:.0f}v14h-{l*.1:.0f}z"/>'))
kran(980, 96, 270, 1); kran(330, 170, 180, 1)
open(f'{ZIEL}/skyline.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 400" width="1500" height="400">{"".join(s)}</svg>')
for n in ('duo.webp', 'ziffern.webp', 'plakat-grund.webp', 'skyline.svg'): print(n, os.path.getsize(f'{ZIEL}/{n}')//1024, 'KB')
