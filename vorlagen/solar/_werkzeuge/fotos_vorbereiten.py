"""Schneidet die ChatGPT-Bilder für die einzelnen Plätze der Seite zu und legt sie als foto-*.png in den Rohordner.

  python3 vorlagen/solar/_werkzeuge/tag_fotos.py <roh> vorlagen/solar/_werkzeuge/tag_fotos/tag-{0630,1200,1700,1930,2130}.jpg
  python3 vorlagen/solar/_werkzeuge/fotos_vorbereiten.py <roh>
  python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <roh> hero haus module modul wallbox luefter2 wallbox-gross waermepumpe

Das Haus kommt aus der Tag-Szene (tag-01 = 12 Uhr, tag-03 = 19:30 Uhr mit Vorhang in den Fenstern), damit es überall
dasselbe Haus ist. Wärmepumpe, Wallbox und Modul liegen in _werkzeuge/fotos/ (ChatGPT-Bilder, so wie geliefert).
Beim Modul fallen die Maßlinien weg (die Maße hat die KI erfunden) und das Hand-Symbol in der Mitte wird übermalt.
"""
import os, sys
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
from tag_fotos import gaussian_filter   # Gauß-Unschärfe nur mit numpy

FOTOS = os.path.join(HIER, 'fotos')

# Ausschnitte (x0, y0, x1, y1) in Pixeln der Quellbilder
ZUSCHNITT = {
    'foto-hero.png':        ('roh:tag-03.png', None),                     # 19:30 Uhr, ganzes Bild
    'foto-haus.png':        ('roh:tag-01.png', None),                     # 12 Uhr, ganzes Bild
    'foto-dach.png':        ('roh:tag-01.png', (300, 20, 1520, 706)),     # 12 Uhr, Dach mit Modulen im Mittelpunkt
    'foto-wallbox.png':     ('wallbox.jpg', None),
    'foto-waermepumpe.png': ('waermepumpe.jpg', (0, 300, 810, 1080)),     # Wärmepumpe mit etwas Garten
    'foto-luefter.png':     ('waermepumpe.jpg', (0, 330, 810, 960)),      # Highlight: quer, enger
}
MODUL = (120, 259, 509, 881)        # Vorderseite des Moduls ohne Maßlinien und Seitenansicht
HAND = (348, 533, 480, 680)         # Hand-Symbol im Quellbild
ZELLE = 76                          # Breite einer Zellspalte; der Ersatz kommt zwei Spalten weiter links her


def laden(quelle, roh):
    pfad = os.path.join(roh, quelle[4:]) if quelle.startswith('roh:') else os.path.join(FOTOS, quelle)
    return Image.open(pfad).convert('RGB')


def modul_sauber():
    a = np.asarray(Image.open(os.path.join(FOTOS, 'modul.jpg')).convert('RGB'), np.float32)
    x0, y0, x1, y1 = HAND
    feld = a[y0:y1, x0:x1]
    lum = feld.mean(2)
    # Symbol = deutlich heller als die Zellen drumherum; etwas breiter fassen und weich auslaufen lassen
    grund = np.median(lum)
    m = (lum > grund + 28).astype(np.float32)
    m = np.clip(gaussian_filter(m, (2.5, 2.5)) * 4, 0, 1)
    ersatz = a[y0:y1, x0 - 2 * ZELLE:x1 - 2 * ZELLE]   # gleiche Höhe, gleiche Zellraster-Lage
    # Helligkeitsverlauf (Glanz) vom Ziel übernehmen, Raster vom Ersatz
    def tief(x, w):
        z = np.stack([gaussian_filter(x[..., c] * w, (12, 12)) for c in range(3)], -1)
        return z / np.maximum(gaussian_filter(w, (12, 12))[..., None], 1e-4)
    frei = 1 - m
    ziel_tief = tief(feld, frei)
    ersatz_tief = tief(ersatz, np.ones_like(frei))
    neu = ersatz - ersatz_tief + ziel_tief
    feld = feld * (1 - m[..., None]) + neu * m[..., None]
    a[y0:y1, x0:x1] = feld
    out = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).crop(MODUL)
    return out


def main():
    roh = sys.argv[1]
    for name, (quelle, box) in ZUSCHNITT.items():
        im = laden(quelle, roh)
        if box:
            im = im.crop(box)
        im.save(os.path.join(roh, name))
        print('gespeichert', name, im.size)
    m = modul_sauber()
    m.save(os.path.join(roh, 'foto-modul.png'))
    print('gespeichert foto-modul.png', m.size)


if __name__ == '__main__':
    main()
