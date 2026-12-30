"""Kachelbare Oberflächen, komplett gerechnet:  python -I texturen.py <zielordner>
Jede Datei: Rot/Grün = Neigung der Oberfläche (128 = eben), Blau = Tonwert (0 hell, 255 dunkel)."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
Z = sys.argv[1]
def rausch(h, w, beta, seed, sy=1., sx=1., lo=0.):
    """Rauschen ohne Naht; beta = Weichheit, sy/sx strecken es in eine Richtung"""
    r = np.random.default_rng(seed); fy = np.fft.fftfreq(h)[:, None]*h*sy; fx = np.fft.fftfreq(w)[None, :]*w*sx; f = np.sqrt(fy*fy+fx*fx); f[0, 0] = 1e9; a = f**(-beta/2)
    if lo: a = a*(f > lo)
    n = np.fft.ifft2(np.fft.fft2(r.standard_normal((h, w)))*a).real; return n/n.std()
def packe(name, hoehe, ton, mm_px, staerke=1., q=88):
    """hoehe in mm"""
    gx = (np.roll(hoehe, -1, 1)-np.roll(hoehe, 1, 1))/(2*mm_px)*staerke; gy = (np.roll(hoehe, -1, 0)-np.roll(hoehe, 1, 0))/(2*mm_px)*staerke; l = np.sqrt(1+gx*gx+gy*gy); nx, ny = -gx/l, gy/l
    a = np.stack([nx*.5+.5, ny*.5+.5, np.clip(ton, 0, 1)], -1); Image.fromarray((np.clip(a, 0, 1)*255+.5).astype('uint8')).save(f'{Z}/{name}.webp', quality=q, method=6, exact=True); print(name, a.shape, 'Neigung', round(float(np.abs(nx).mean()), 3), 'Ton', round(float(ton.mean()), 3), round(float(ton.std()), 3))
# ---- Holz: 2 m längs (u) x 0,5 m quer (v)
n = 1024; v, u = np.mgrid[0:n, 0:n]/n; warp = .055*rausch(n, n, 3.4, 1, 1., 5.)+.012*rausch(n, n, 2.6, 2, 1., 14.); knoten = [(.17, .23, .010), (.62, .71, .012), (.83, .36, .007), (.41, .93, .008)]; ast = np.zeros((n, n))
for ku, kv, kr in knoten:
    du = ((u-ku+.5) % 1-.5)*4; dv = (v-kv+.5) % 1-.5; d = np.sqrt((du*.55)**2+dv**2); warp += .030*np.sign(dv)*np.exp(-(d/.055)**1.3)*np.exp(-(du/.35)**2)*np.minimum(1, np.abs(dv)/.01); ast = np.maximum(ast, np.clip((kr*1.25-d)/.003, 0, 1)); warp += 1.6*np.maximum(0, kr*2.2-d)
ph = v*17+warp*17; ring = ph-np.floor(ph); spaet = np.clip((ring-.45)/.50, 0, 1)**2.2*(1-np.clip((ring-.95)/.05, 0, 1)); stark = .75+.25*rausch(n, n, 3., 5, 1., 4.); faser = rausch(n, n, 1.1, 3, 1., 40.); fleck = rausch(n, n, 3.2, 4, 1., 3.)
ton = .25+.36*spaet*np.clip(stark, .3, 1.3)+.035*faser+.05*fleck+.55*ast; packe('holz', gaussian_filter(.10*spaet+.055*faser, .7, mode='wrap')*1.6, gaussian_filter(ton, .5, mode='wrap'), 1.0, 1.2)
# ---- geschlämmter Klinker: 1 m x 1 m, 12 Schichten, 4 Steine je Schicht
y, x = np.mgrid[0:n, 0:n]/n; wx, wy = .0016*rausch(n, n, 2.6, 11), .0014*rausch(n, n, 2.6, 12); r_ = np.floor((y+wy)*12)%12; fy = ((y+wy)*12) % 1; fx = (((x+wx)*4+.5*(r_ % 2)) % 1); ci = np.floor(((x+wx)*4+.5*(r_ % 2)) % 4)
dy = np.minimum(fy, 1-fy)*83.3; dx = np.minimum(fx, 1-fx)*250; d = np.minimum(dx, dy); rng = np.random.default_rng(3); hs, ts = rng.normal(0, .55, (12, 4)), rng.normal(0, 1, (12, 4)); ri, ci = r_.astype(int), ci.astype(int)
stein = np.clip((d-4.4)/3.6, 0, 1); stein = stein*stein*(3-2*stein); h = stein*(4.2+hs[ri, ci])+gaussian_filter(.32*rausch(n, n, 1.7, 13, lo=6), .8, mode='wrap')+.18*rausch(n, n, 1.6, 14, .35, 2.4, lo=8); h = gaussian_filter(h, 1.3, mode='wrap')
durch = np.clip(rausch(n, n, 2.3, 15)-1.15, 0, 1.2)*stein; ton = .20+.13*(1-stein)+.035*ts[ri, ci]*stein+.045*rausch(n, n, 2.2, 16)+.24*durch; packe('klinker', h, gaussian_filter(ton, .6, mode='wrap'), 1000/n, .85)
# ---- Ton (Dachziegel): 0,45 m x 0,45 m
n = 512; k1, k2 = rausch(n, n, 1.2, 21, lo=4), rausch(n, n, 2.6, 22); zug = rausch(n, n, 1.6, 23, .12, 3., lo=3); sp = rausch(n, n, .2, 24); packe('ton', gaussian_filter(.10*k1+.05*zug, .6, mode='wrap'), .40+.075*k2+.05*k1+.03*zug+.22*np.clip(sp-2.6, 0, 1), 450/n, 1.)
# ---- Holzfaser (Dämmung): 0,5 m x 0,5 m
f = np.zeros((n, n)); r = np.random.default_rng(31)
for i in range(6):
    b = rausch(n, n, 1.0, 40+i, 1., 1.); w = np.pi*i/6; yy, xx = np.mgrid[0:n, 0:n]; L = 9; acc = np.zeros((n, n))
    for k in range(-L, L+1): acc += np.roll(b, (int(round(k*np.sin(w))), int(round(k*np.cos(w)))), (0, 1))
    f = np.maximum(f, acc/acc.std()-1.1)
f = gaussian_filter(f, .6, mode='wrap'); g = rausch(n, n, 2.2, 50); packe('faser', .9*f+.8*gaussian_filter(rausch(n, n, 1.8, 51, lo=5), 1, mode='wrap'), .62-.20*np.clip(f, 0, 2)+.07*g, 500/n, .8)
