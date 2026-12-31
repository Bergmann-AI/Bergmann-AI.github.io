"""Schriftzug „Bergmann AI“ für den Einstieg als Abstandsbild: python3 wort.py <Schriftdatei> [Ausgabeordner]
Je Bildpunkt steht darin, wie weit es bis zum Rand der Buchstaben ist, gemessen am echten Umriss der Schrift (nicht an einem Pixelbild).
So bleibt die Kante auch bei 45-facher Vergrößerung glatt. R: fein (+-FEIN Texel), G: grob (+-GROB Texel), 0,5 auf der Kante, innen größer.
Schrift: Playfair Display Italic (SIL OFL), liegt in vorlagen/baeckerei/assets/fonts/playfair-kursiv.woff2. Braucht fonttools, brotli, skia-pathops, numpy, scipy, Pillow.
FEIN und GROB müssen zu FINE und COARSE in film.js passen."""
import sys, os, math, numpy as np
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.spatial import cKDTree
from PIL import Image
FEIN, GROB = 4, 64
# Breite, Höhe, Texel je Schrifteinheit, Buchstaben mit Ursprung (x, Grundlinie): dieselbe Lage wie im ersten Bild von Dezember 2026
WORTE = {
    'word-one': (4096, 769, .6869274, [(c, x, 562.054) for c, x in zip('BergmannAI', (95.431, 529.599, 824.474, 1117.031, 1425.864, 1981.688, 2341.053, 2739.817, 3312.308, 3744.596))]),
    'word-two': (3072, 1318, .6558756, [(c, x, 536.443) for c, x in zip('Bergmann', (94.197, 508.876, 790.548, 1069.841, 1364.628, 1895.185, 2238.585, 2619.373))] + [('A', 1225.097, 1245.172), ('I', 1637.828, 1245.172)]),
}
def umriss(font, zeichen):   # geschlossene Züge als dichte Punktreihen in Schrifteinheiten
    gs = font.getGlyphSet(); pen = DecomposingRecordingPen(gs); gs[font.getBestCmap()[ord(zeichen)]].draw(pen); zuege, p, start = [], None, None
    for art, a in pen.value:
        if art == 'moveTo': start = p = np.array(a[0], float); z = [p[None]]
        elif art == 'lineTo' or art == 'closePath':
            q = start if art == 'closePath' else np.array(a[0], float); n = max(1, int(np.linalg.norm(q - p) / .5)); z.append(p + (q - p) * (np.arange(1, n + 1) / n)[:, None]); p = q
            if art == 'closePath': zuege.append(np.concatenate(z))
        elif art == 'qCurveTo':
            pts = [np.array(x, float) for x in a]
            for i in range(len(pts) - 1):
                c = pts[i]; q = pts[-1] if i == len(pts) - 2 else (pts[i] + pts[i + 1]) / 2; n = max(4, int((np.linalg.norm(c - p) + np.linalg.norm(q - c)) / .5)); t = (np.arange(1, n + 1) / n)[:, None]; z.append((1 - t) ** 2 * p + 2 * t * (1 - t) * c + t * t * q); p = q
    return zuege
def abstand(zuege, w, h):   # vorzeichenbehafteter Abstand der Texelmitten zum Umriss, innen positiv
    A = np.concatenate([z for z in zuege]); B = np.concatenate([np.roll(z, -1, 0) for z in zuege]); ok = np.linalg.norm(B - A, axis=1) > 1e-9; A, B = A[ok], B[ok]
    X, Y = np.meshgrid(np.arange(w) + .5, np.arange(h) + .5); P = np.column_stack([X.ravel(), Y.ravel()]); d, i = cKDTree((A + B) / 2).query(P, k=4, distance_upper_bound=GROB * 1.1, workers=-1); best = np.full(len(P), GROB * 1.1)
    for k in range(4):   # genauer Abstand zu den nächsten Strecken
        j = np.flatnonzero(i[:, k] < len(A)); a, b, p = A[i[j, k]], B[i[j, k]], P[j]; t = np.clip(((p - a) * (b - a)).sum(1) / ((b - a) ** 2).sum(1), 0, 1)[:, None]; best[j] = np.minimum(best[j], np.linalg.norm(a + (b - a) * t - p, axis=1))
    # innen oder außen: Umlaufzahl je Zeile, exakt an der Höhe der Texelmitte
    um = np.zeros((h, w + 1)); y0, y1 = np.minimum(A[:, 1], B[:, 1]), np.maximum(A[:, 1], B[:, 1]); r = np.sign(B[:, 1] - A[:, 1])
    z = np.ceil(y0 - .5).astype(int); hoch = np.ceil(y1 - .5).astype(int)
    for k in range(int((hoch - z).max()) if len(z) else 0):
        j = np.flatnonzero(z + k < hoch); y = z[j] + k + .5; x = A[j, 0] + (B[j, 0] - A[j, 0]) * (y - A[j, 1]) / (B[j, 1] - A[j, 1]); np.add.at(um, (z[j] + k, np.clip(np.ceil(x - .5).astype(int), 0, w)), r[j])
    innen = np.abs(np.cumsum(um, 1)[:, :w]) > .5; return np.where(innen, 1, -1) * best.reshape(h, w)
if __name__ == '__main__':
    font = TTFont(sys.argv[1]); aus = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.abspath(__file__)); removeOverlaps(font, [font.getBestCmap()[ord(c)] for c in 'Bergman' + 'AI'])
    for name, (w, h, s, orte) in WORTE.items():
        zuege = [z * [s, -s] + [x, y] for c, x, y in orte for z in umriss(font, c)]; d = abstand(zuege, w, h)
        bild = np.stack([np.clip(np.round((.5 + d / (2 * r)) * 255), 0, 255) if r else np.zeros_like(d) for r in (FEIN, GROB, 0)], -1).astype('u1'); im = Image.fromarray(bild)
        im.save(f'{aus}/{name}.webp', lossless=True, quality=100, method=6); im.save(f'{aus}/{name}.avif', quality=int(os.environ.get('GUETE', 88)), subsampling='4:4:4', speed=0); print(name, os.path.getsize(f'{aus}/{name}.webp'), os.path.getsize(f'{aus}/{name}.avif'))
