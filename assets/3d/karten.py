"""Erdkarten und Schriftzug kleiner verpacken: earth-*.webp und film/word-*.webp -> dieselben Bilder als .avif (Python mit Pillow ab 11.3, numpy).
Die WebP-Bilder bleiben daneben liegen: für Browser, die AVIF nicht kennen (gpu-upload.js, decode).
Vorher fällt weg, was der Shader ohnehin abschneidet (scene.js): Bei den Wolken zählt nur 0,1 bis 0,9, bei der Nacht nur, was heller als der blaue Grund ist.
Aufruf: python3 karten.py [day|night|clouds|word …]"""
import io, os, sys, numpy as np
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__)) + '/'
def beschnitten(n, a):
    if n == 'clouds': a = np.clip(a, 24, 231)                                  # smoothstep(.1, .9, Wolken)
    if n == 'night': a = np.maximum(a, np.array([12, 13, 26]))                 # Lichter minus (.055, .06, .11)
    return a.astype('u1')
def db(a, b): return 10 * np.log10(255 ** 2 / max(((a.astype(float) - b) ** 2).mean(), 1e-9))
def schreib(bild, ziel, q, **mehr):
    b = io.BytesIO(); bild.save(b, 'AVIF', quality=q, speed=int(os.environ.get('SPEED', 3)), **mehr); open(HIER + ziel, 'wb').write(b.getvalue())
    print(f'{ziel}: {len(b.getvalue()) // 1024} KB, {db(np.asarray(bild), np.asarray(Image.open(b).convert(bild.mode))):.1f} dB', flush=True)
for n in sys.argv[1:] or ('day', 'night', 'clouds', 'word'):
    if n == 'word':
        for w in ('one', 'two'): schreib(Image.open(HIER + f'film/word-{w}.webp').convert('RGB'), f'film/word-{w}.avif', 90, subsampling='4:4:4')
        continue
    gross = Image.open(HIER + f'earth-{n}-4k.webp').convert('RGB'); q4, q2 = dict(day=(62, 64), night=(58, 58), clouds=(56, 60))[n]
    for bild, name, q in ((gross.resize((2048, 1024), Image.LANCZOS), '2k', q2), (gross, '4k', q4)):
        b = Image.fromarray(beschnitten(n, np.asarray(bild))); schreib(b, f'earth-{n}-{name}.avif', q)   # auch die Wolken in Farbe: Bilder mit nur einem Grauwert öffnet Chrome hier nicht
