"""Macht aus den Rohbildern (ChatGPT-Fotos und Blender) die Web-Bilder und setzt die <picture>-Bausteine in index.html ein.

  python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <ordner-mit-rohbildern> [motiv ...]

Der Ordner enthält die Ausgaben von _werkzeuge/blender/alle.sh (speicher.png, speicher-2/3/4.png), die Tag-Bilder
tag-00.png … tag-04.png aus _werkzeuge/tag_fotos.py und die foto-*.png aus _werkzeuge/fotos_vorbereiten.py.
Braucht das Skript bilder.py aus dem Skill website-bilder (Pfad in BILDER_PY oder Standardpfad unten).
Ersetzt <!--BILD:motiv--> oder einen vorhandenen <picture data-motiv="motiv"> … </picture>.
"""
import os, re, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
SEITE = os.path.normpath(os.path.join(HIER, '..', 'index.html'))
ZIEL = os.path.normpath(os.path.join(HIER, '..', 'assets', 'img'))
BILDER_PY = os.environ.get('BILDER_PY', '/root/.claude/skills/synced/bbae8216-bf62-4369-94b0-3fe1d49e4a8b_47343722-5ce0-4527-9a6e-b3dc989cfea3/website-bilder/scripts/bilder.py')

# Fotos (ChatGPT-Bilder, auf Wunsch): foto-*.png kommen aus _werkzeuge/fotos_vorbereiten.py, ohne Freistellen.
# Gerenderte Bilder (Blender): nur noch der Speicher (GRUPPE und speicher-hl), freigestellt mit Transparenz.
KI = 'ChatGPT-Bild, zugeschnitten mit _werkzeuge/fotos_vorbereiten.py'
MOTIVE = {
    'hero': dict(datei='foto-hero.png', slot='hero', max='2880', prio=True, sizes='100vw', foto=True,
                 alt='Weißes Einfamilienhaus im Abendlicht mit schwarzen Solarmodulen auf dem Dach, Speicher und Wärmepumpe an der Hauswand und einem Elektroauto im Carport'),
    'modul': dict(datei='foto-modul.png', slot='karte', max='960', sizes='(min-width: 980px) 300px, 40vw', foto=True, leiste=True,
                  alt='Vollschwarzes Solarmodul von vorn mit schwarzem Rahmen'),
    'speicher-hl': dict(datei='speicher.png', slot='halb', max='1440', sizes='260px', leiste=True,
                        alt='Weißer Stromspeicher aus drei gestapelten Modulen mit dunkler Glasfront'),
    'wallbox': dict(datei='foto-wallbox.png', slot='halb', max='1440', sizes='(min-width: 980px) 640px, 74vw', foto=True, leiste=True,
                    alt='Schwarzes Elektroauto lädt an einer Wallbox in einem Kasten an der Hauswand'),
    'luefter2': dict(datei='foto-luefter.png', slot='halb', max='1440', sizes='(min-width: 980px) 620px, 74vw', foto=True, leiste=True,
                     alt='Graue Wärmepumpe auf Kies neben der Hauswand, davor Rasen und Sträucher'),
    'module': dict(datei='foto-dach.png', slot='breit', max='2400', sizes='(min-width: 1110px) 1000px, 90vw', foto=True,
                   alt='Satteldach eines weißen Hauses mit 18 vollschwarzen Solarmodulen in drei Reihen'),
    'wallbox-gross': dict(datei='foto-wallbox.png', slot='halb', max='1440', sizes='(min-width: 900px) 46vw, 90vw', foto=True,
                          alt='Schwarzes Elektroauto lädt an einer Wallbox; das Kabel führt vom Kasten an der Wand zum Auto'),
    'waermepumpe': dict(datei='foto-waermepumpe.png', slot='halb', max='1440', sizes='(min-width: 860px) 780px, 90vw', foto=True,
                        alt='Graue Wärmepumpe für außen auf zwei Sockeln im Kiesbett neben der Hauswand'),
    'haus': dict(datei='foto-haus.png', slot='halb', max='1440', sizes='(min-width: 960px) 40vw, 90vw', foto=True,
                 alt='Weißes Einfamilienhaus mittags mit Solardach, Speicher, Wärmepumpe und Wallbox im Carport'),
}
GRUPPE = {   # gleicher Ausschnitt für alle, damit der Speicher beim Umschalten sichtbar wächst
    'speicher-2': dict(datei='speicher-2.png', alt='Stromspeicher mit zwei Akkumodulen, etwa 5 kWh'),
    'speicher-3': dict(datei='speicher-3.png', alt='Stromspeicher mit drei Akkumodulen, etwa 7,5 kWh'),
    'speicher-4': dict(datei='speicher-4.png', alt='Stromspeicher mit vier Akkumodulen, etwa 10 kWh'),
}
TAG_BREITEN = (960, 1536)   # gleiche Liste wie BREITEN in assets/js/main.js; 1536 = Breite der Fotos, nicht hochrechnen
TAG_QUALI = {960: 58, 1536: 52}   # AVIF; die Fotos haben viel Feinheit, darunter wird es fleckig
TAG_FALLBACK = 1     # 12 Uhr: Bild ohne JavaScript


def entschleiern(im, schwelle=14):
    """Feinen Schleier aus dem Schattenfänger entfernen (Alpha unter der Schwelle wird 0, darüber weich neu verteilt)."""
    px = np.asarray(im.convert('RGBA')).copy()
    al = px[..., 3].astype(np.float32)
    px[..., 3] = np.round(np.clip((al - schwelle) / (255.0 - schwelle), 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(px, 'RGBA')


def rahmen(im, kern=48, rand=0.035):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > kern)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    m = int(round(max(x1 - x0, y1 - y0) * rand))
    return max(0, x0 - m), max(0, y0 - m), min(im.width, x1 + m), min(im.height, y1 + m)


def ausblenden(im):
    """Weicher Rest des Schattens läuft zum Bildrand hin aus, damit keine harte Kante entsteht."""
    o = np.asarray(im).copy()
    h, w = o.shape[:2]
    f = max(8, int(round(min(w, h) * 0.05)))
    ry = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / f, 0, 1)
    rx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / f, 0, 1)
    o[..., 3] = np.round(o[..., 3] * np.minimum.outer(ry, rx)).astype(np.uint8)
    return Image.fromarray(o, 'RGBA')


def temp(im):
    fd, p = tempfile.mkstemp(suffix='.png')
    os.close(fd)
    im.save(p)
    return p


def machen(name, src, slot, mx, sizes, alt, prio=False, leiste=False, quelle='Blender-Render, _werkzeuge/blender/produkte.py', quali='hoch'):
    """prio: Hauptbild (fetchpriority high). Sonst lazy. leiste: liegt in der waagerechten Highlight-Leiste;
    auch dort lazy im HTML, assets/js/main.js holt diese Bilder nach dem Laden der Seite im Hintergrund."""
    cmd = [sys.executable, '-I', BILDER_PY, 'machen', src, '--slot', slot, '--name', name, '--ziel', ZIEL,
           '--pfad', 'assets/img', '--max', mx, '--qualitaet', quali, '--alt', alt, '--sizes', sizes]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    snip = out[out.index('<picture>'):out.index('</picture>') + len('</picture>')]
    snip = re.sub(r'\s*style="background:[^"]*"', '', snip)
    snip = snip.replace('<picture>', f'<picture data-motiv="{name}">')
    if not prio:
        snip = snip.replace('fetchpriority="high"', 'loading="lazy" decoding="async"')
    meta = os.path.join(ZIEL, name + '.bild.json')
    if os.path.exists(meta):
        d = open(meta).read()
        open(meta, 'w').write(re.sub(r'"source": "[^"]*"', '"source": "' + os.path.basename(src) + ' (' + quelle + ')"', d))
    return snip


def einsetzen(html, name, snip):
    pat = re.compile(r'<!--BILD:' + re.escape(name) + r'-->|<picture data-motiv="' + re.escape(name) + r'">.*?</picture>', re.S)
    html, n = pat.subn(lambda _: snip, html, count=1)
    print(name, 'eingesetzt' if n else 'kein Platz gefunden')
    return html


def main():
    roh = sys.argv[1]
    want = sys.argv[2:] or list(MOTIVE) + ['speicher', 'tag']
    html = open(SEITE, encoding='utf-8').read()
    for m in want:
        if m in MOTIVE:
            o = MOTIVE[m]
            src = os.path.join(roh, o['datei'])
            if not os.path.exists(src):
                print('fehlt noch:', src); continue
            if o.get('foto'):
                im, quelle = Image.open(src).convert('RGB'), KI
            else:
                im, quelle = entschleiern(Image.open(src)), 'Blender-Render, _werkzeuge/blender/produkte.py'
                if o.get('rand', 0.035) > 0:
                    im = ausblenden(im.crop(rahmen(im, rand=o.get('rand', 0.035))))
            html = einsetzen(html, m, machen(m, temp(im), o['slot'], o['max'], o['sizes'], o['alt'], o.get('prio', False), o.get('leiste', False), quelle,
                                          'normal' if o.get('foto') else 'hoch'))   # Fotos mit Gras und Laub: normale Qualität reicht
        elif m == 'speicher':
            bilder = {k: entschleiern(Image.open(os.path.join(roh, v['datei']))) for k, v in GRUPPE.items()
                      if os.path.exists(os.path.join(roh, v['datei']))}
            if len(bilder) < 3:
                print('fehlt noch: speicher-2/3/4'); continue
            boxen = [rahmen(im) for im in bilder.values()]
            box = (min(b[0] for b in boxen), min(b[1] for b in boxen), max(b[2] for b in boxen), max(b[3] for b in boxen))
            for k, im in bilder.items():
                html = einsetzen(html, k, machen(k, temp(ausblenden(im.crop(box))), 'halb', '1440',
                                                 '(min-width: 900px) 52vw, 90vw', GRUPPE[k]['alt']))
        elif m == 'tag':
            dateien = sorted(glob.glob(os.path.join(roh, 'tag-[0-9][0-9].png')))
            if not dateien:
                print('fehlt noch: tag-NN.png'); continue
            os.makedirs(os.path.join(ZIEL, 'tag'), exist_ok=True)
            for f in dateien:
                n = os.path.basename(f)[4:6]
                im = Image.open(f).convert('RGB')
                for w in TAG_BREITEN:
                    r = im if w >= im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
                    r.save(os.path.join(ZIEL, 'tag', f'tag-{n}-{w}.avif'), 'AVIF', quality=TAG_QUALI[w], speed=5)
                    r.save(os.path.join(ZIEL, 'tag', f'tag-{n}-{w}.webp'), 'WEBP', quality=78, method=6)
            n = f'{TAG_FALLBACK:02d}'
            gross = TAG_BREITEN[-1]
            hoch = round(gross * Image.open(dateien[0]).height / Image.open(dateien[0]).width)
            sets = {t: ', '.join(f'assets/img/tag/tag-{n}-{w}.{t} {w}w' for w in TAG_BREITEN) for t in ('avif', 'webp')}
            # Ersatzbild nur für Besucher ohne JavaScript: steht in index.html innerhalb von <noscript>
            groessen = '(min-width: 900px) 100vw, 113vw'   # Bild füllt die Bühne (cover, 3:2); am Handy ist die Bühne 4:3
            snip = (f'<picture data-motiv="tag">\n'
                    f'  <source type="image/avif" srcset="{sets["avif"]}" sizes="{groessen}">\n'
                    f'  <source type="image/webp" srcset="{sets["webp"]}" sizes="{groessen}">\n'
                    f'  <img src="assets/img/tag/tag-{n}-{gross}.webp" width="{gross}" height="{hoch}" alt="Einfamilienhaus mit Solaranlage mittags in der Sonne; beim Scrollen zeigt das Bild den Tag von morgens bis nachts" loading="lazy" decoding="async">\n'
                    f'</picture>')
            html = einsetzen(html, 'tag', snip)
            print('tag:', len(dateien), 'Bilder in', TAG_BREITEN)
    open(SEITE, 'w', encoding='utf-8').write(html)


if __name__ == '__main__':
    main()
