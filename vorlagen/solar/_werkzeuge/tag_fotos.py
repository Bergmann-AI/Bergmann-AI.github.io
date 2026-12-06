"""Macht aus den 5 Tag-Fotos (ChatGPT, alle mit gleichem Ausschnitt) die Rohbilder tag-00.png … tag-04.png.

  python3 vorlagen/solar/_werkzeuge/tag_fotos.py <ziel-ordner> vorlagen/solar/_werkzeuge/tag_fotos/tag-{0630,1200,1700,1930,2130}.jpg

Abends (19:30 und 21:30) ist das Innere der Fenster beleuchtet, und die Möbel darin sehen unruhig aus.
Dort liegt jetzt ein heller Vorhang: Das Licht im Raum bleibt (warm, an derselben Stelle hell oder dunkel),
die Formen verschwinden, und die Scheiben werden etwas dunkler. Rahmen und Geländer bleiben scharf.
Danach: python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <ziel-ordner> tag
"""
import os, sys
import numpy as np
from PIL import Image


def gaussian_filter(a, sigma):
    """Gauß-Unschärfe mit eigener Stärke je Richtung (sigma = (senkrecht, waagerecht)), nur mit numpy."""
    for achse, s in enumerate(sigma):
        r = int(3 * s + 0.5)
        k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2)
        k /= k.sum()
        pad = [(0, 0)] * a.ndim
        pad[achse] = (r, r)
        b = np.pad(a, pad, mode='edge')
        a = np.apply_along_axis(lambda v: np.convolve(v, k, mode='valid'), achse, b)
    return a.astype(np.float32)

# Glasflächen im Bild (x0, y0, x1, y1) bei 1536 × 1024, gemessen an den Fotos vom 5. 12. 2026
SCHEIBEN = [
    (842, 476, 890, 630), (900, 479, 950, 637),      # großes Fenster links unten
    (1118, 481, 1152, 631), (1162, 476, 1204, 626),  # Fenster Mitte unten
    (1301, 470, 1324, 576), (1326, 469, 1356, 576),  # Tür rechts; unten stehen Pflanzen davor (weicher Übergang)
    (1203, 262, 1233, 402), (1286, 274, 1311, 402),  # zwei Fenster oben mit Geländer
]
TUER_UNTEN = 576     # Unterkante der Türscheiben, soweit keine Pflanze davor steht
GELAENDER_AB = 340   # ab dieser Höhe liegen bei den oberen Fenstern Gitterstäbe vor dem Glas
ABENDS = {3: 0.84, 4: 0.80}   # Bildnummer: Helligkeit der Scheiben danach (1 = unverändert)


def maske(w, h):
    m = np.zeros((h, w), np.float32)
    for x0, y0, x1, y1 in SCHEIBEN:
        m[y0:y1, x0:x1] = 1
        if y1 == TUER_UNTEN:   # vor der Tür stehen Pflanzen: der Vorhang läuft nach unten weich aus
            m[y1 - 18:y1, x0:x1] = np.linspace(1, 0, 18, dtype=np.float32)[:, None]
    return m


def gelaender(px, m):
    """Dunkle Stäbe vor hellem Glas (im Nachtbild gemessen): bleiben im Original stehen."""
    lum = px.mean(axis=2)
    g = np.zeros_like(m, bool)
    for x0, y0, x1, y1 in SCHEIBEN[-2:]:
        feld = lum[GELAENDER_AB:y1, x0:x1]
        hell = np.percentile(feld, 80)
        g[GELAENDER_AB:y1, x0:x1] = feld < hell * 0.55
    return g


def falten(w, h):
    """Leichte senkrechte Falten, je Scheibe eigener Takt, damit es nicht nach Muster aussieht."""
    f = np.ones((h, w), np.float32)
    rng = np.random.default_rng(7)
    for x0, y0, x1, y1 in SCHEIBEN:
        x = np.arange(x0, x1, dtype=np.float32)
        welle = 0.6 * np.sin(2 * np.pi * x / rng.uniform(6.5, 9) + rng.uniform(0, 6.3)) \
            + 0.4 * np.sin(2 * np.pi * x / rng.uniform(13, 19) + rng.uniform(0, 6.3))
        f[y0:y1, x0:x1] = 1 + 0.07 * welle[None, :]
    return f


def vorhang(px, m, dunkel):
    out = px.copy()
    mm = m[..., None]
    def weich(sx, sy):   # Unschärfe nur aus dem Glas, ohne dass der dunkle Rahmen hineinläuft
        z = np.stack([gaussian_filter(px[..., c] * m, (sy, sx)) for c in range(3)], -1)
        n = gaussian_filter(m, (sy, sx))[..., None]
        return z / np.maximum(n, 1e-4)
    streifen = weich(2.2, 22)  # senkrechte Streifen aus dem Licht im Raum
    licht = weich(14, 14)      # das Licht im Raum, ohne Formen
    schimmer = weich(2.5, 2.5) # ein Hauch vom Raum dahinter, wie durch einen dünnen Stoff
    neu = (0.38 * streifen + 0.47 * licht + 0.15 * schimmer) * falten(px.shape[1], px.shape[0])[..., None] * dunkel
    return out * (1 - mm) + neu * mm


def main():
    ziel, dateien = sys.argv[1], sys.argv[2:]
    if len(dateien) != 5:
        sys.exit('Bitte genau 5 Bilder angeben: 6:30, 12, 17, 19:30, 21:30')
    os.makedirs(ziel, exist_ok=True)
    bilder = [np.asarray(Image.open(f).convert('RGB'), np.float32) for f in dateien]
    h, w = bilder[0].shape[:2]
    if (w, h) != (1536, 1024):
        sys.exit(f'Die Fenster-Liste passt zu 1536 × 1024, die Bilder sind {w} × {h}')
    m = maske(w, h)
    stab = gelaender(bilder[4], m)
    for i, px in enumerate(bilder):
        if i in ABENDS:
            neu = vorhang(px, m, ABENDS[i])
            neu[stab] = px[stab]
            px = neu
        Image.fromarray(np.clip(px + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(ziel, f'tag-{i:02d}.png'))
        print('gespeichert', f'tag-{i:02d}.png')


if __name__ == '__main__':
    main()
