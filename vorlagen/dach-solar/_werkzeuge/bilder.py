#!/usr/bin/env python3
"""Macht aus den Aufnahmen von standbilder.cjs die Bilddateien der Seite (assets/img).

    python3 _werkzeuge/bilder.py <ordner-mit-png> [haus,abend,...]

Braucht Pillow ab Version 11.3 (kann AVIF). Die Aufnahmen sind größer als die Dateien der Seite:
Beim Verkleinern werden die Kanten sauber."""
import sys, os, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..', 'assets', 'img')
QUER, HOCH = (1280, 1920, 2560), (780, 1170)
START = {'w': (1800, 2700, 4050), 'v': (1920, 2880, 3840), 'a': (1440, 2160, 2880), 'b': (1250, 2500), 'c': (820, 1640), 't': (820, 1640), 'd': (600, 1200), 'e': (588, 1176)}
AVIF, WEBP, START_AVIF = 66, 80, 76          # das Startbild geht weich ins 3D-Bild über, deshalb feiner

def klein(b, breite): return b if b.width == breite else b.resize((breite, round(b.height * breite / b.width)), Image.LANCZOS)
def avif(b, name, breite, q): klein(b, breite).save(os.path.join(ZIEL, 'film', f'{name}-{breite}.avif'), quality=q, speed=4, subsampling='4:4:4')
def webp(b, name, breite, q=WEBP): klein(b, breite).save(os.path.join(ZIEL, 'film', f'{name}-{breite}.webp'), quality=q, method=6)

def mache(datei):
    n = os.path.splitext(os.path.basename(datei))[0]; b = Image.open(datei).convert('RGB')
    if n == 'vorschau': klein(b, 1200).save(os.path.join(ZIEL, 'vorschau.jpg'), quality=88, optimize=True, progressive=True)
    elif n.startswith('start-'):
        w = START[n[-1]]; [avif(b, n, x, START_AVIF) for x in w]; webp(b, n, w[0] if len(w) == 3 else w[-1], 86)
    else:
        w = HOCH if n.endswith('-hoch') else QUER; [avif(b, n, x, AVIF) for x in w]; webp(b, n, w[0])
    return n

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    nur = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    dateien = [f for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))) if not nur or os.path.splitext(os.path.basename(f))[0].removesuffix('-hoch') in nur]
    os.makedirs(os.path.join(ZIEL, 'film'), exist_ok=True)
    with ThreadPoolExecutor(3) as p:
        for n in p.map(mache, dateien): print(n)
