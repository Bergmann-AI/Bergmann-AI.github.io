"""Uhren-Renders (PNG, freigestellt) in Web-Größen umwandeln und die drei Karten der Kollektion in index.html füllen.
Renders zuerst mit uhr.py erzeugen, je Zifferblatt (petrol, champagner, anthrazit):
  python uhr.py --blick vorne   --blatt petrol --breite 1200 --hoehe 1500 --samples 64 --out <ordner>/vorne-petrol.png
  python uhr.py --blick schraeg --blatt petrol --breite 1000 --hoehe 1250 --samples 56 --out <ordner>/schraeg-petrol.png
  python uhr.py --blick oben --weit --blatt petrol --breite 840 --hoehe 1400 --samples 56 --out <ordner>/oben-petrol.png
Danach:  python uhrenbilder.py <ordner>
"""
import os, re, sys
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); SEITE = os.path.dirname(os.path.dirname(HIER)); IMG = os.path.join(SEITE, 'assets/img')
NAMEN = {'petrol': 'Blaue Stunde', 'champagner': 'Goldene Stunde', 'anthrazit': 'Mitternacht'}; FARBE = {'petrol': 'Petrol', 'champagner': 'Champagner', 'anthrazit': 'Anthrazit'}


def web(quelle, ziel, breiten):
    im = Image.open(quelle).convert('RGBA'); w, h = im.size
    for b in breiten:
        if b > w: continue
        k = im if b == w else im.resize((b, round(h * b / w)), Image.LANCZOS)
        k.save(os.path.join(IMG, f'{ziel}-{b}.webp'), quality=84, alpha_quality=92, method=6); k.save(os.path.join(IMG, f'{ziel}-{b}.avif'), quality=62, speed=5)


def zifferblatt(quelle, ziel, mitte=(562, 743), radius=375):
    """Nur das Zifferblatt, klein, für die Farbwahl. Mitte und Radius gelten für vorne-*.png in 1200 × 1500."""
    x, y = mitte; k = Image.open(quelle).convert('RGBA').crop((x - radius, y - radius, x + radius, y + radius)); g = Image.new('RGBA', k.size, (240, 244, 244, 255)); g.alpha_composite(k)
    g.convert('RGB').resize((192, 192), Image.LANCZOS).save(os.path.join(IMG, f'blatt-{ziel}.webp'), quality=82, method=6)


if __name__ == '__main__':
    q = sys.argv[1]; p = os.path.join(SEITE, 'index.html'); t = open(p, encoding='utf-8').read()
    for s in NAMEN:
        web(f'{q}/vorne-{s}.png', f'uhr-{s}', (480, 800, 1200)); web(f'{q}/schraeg-{s}.png', f'schraeg-{s}', (800,)); web(f'{q}/oben-{s}.png', f'oben-{s}', (600,)); zifferblatt(f'{q}/vorne-{s}.png', s)
        srcset = lambda e: ', '.join(f'assets/img/uhr-{s}-{b}.{e} {b}w' for b in (480, 800, 1200)); sizes = '(min-width: 760px) 27vw, 78vw'
        html = f'<picture><source type="image/avif" srcset="{srcset("avif")}" sizes="{sizes}"><img src="assets/img/uhr-{s}-800.webp" srcset="{srcset("webp")}" sizes="{sizes}" width="1200" height="1500" loading="lazy" decoding="async" alt="{NAMEN[s]}: Stahluhr mit Zifferblatt in {FARBE[s]}, von vorne"></picture>'
        t, n = re.subn(rf'<!-- uhr:{s} -->(<picture>.*?</picture>)?', f'<!-- uhr:{s} -->' + html, t, flags=re.S); assert n == 1, s
    open(p, 'w', encoding='utf-8').write(t); print('fertig')
