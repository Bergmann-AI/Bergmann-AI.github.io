"""Macht aus den Rohbildern (Blender, mit Transparenz) die Web-Bilder und setzt die <picture>-Bausteine in index.html ein.

  python3 vorlagen/solar/_werkzeuge/bilder_einsetzen.py <ordner-mit-rohbildern> [motiv ...]

Braucht das Skript bilder.py aus dem Skill website-bilder (Pfad in BILDER_PY oder als Standardpfad unten).
Ersetzt <!--BILD:motiv--> oder einen vorhandenen <picture data-motiv="motiv"> … </picture>.
"""
import os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
SEITE = os.path.normpath(os.path.join(HIER, '..', 'index.html'))
ZIEL = os.path.normpath(os.path.join(HIER, '..', 'assets', 'img'))
BILDER_PY = os.environ.get('BILDER_PY', '/root/.claude/skills/synced/bbae8216-bf62-4369-94b0-3fe1d49e4a8b_47343722-5ce0-4527-9a6e-b3dc989cfea3/website-bilder/scripts/bilder.py')

MOTIVE = {
    'haus': dict(slot='hero', max='2560', sizes='(min-width: 1360px) 1240px, calc(100vw - 24px)',
                 alt='Weißes Hausmodell mit schwarzen Solarmodulen auf dem Dach, einer Wärmepumpe vor der Hauswand und einer Wallbox im Carport'),
    'module': dict(slot='breit', max='2400', sizes='(min-width: 1200px) 1060px, calc(100vw - 24px)',
                   alt='Drei vollschwarze Solarmodule auf Montageschienen'),
    'speicher': dict(slot='halb', max='1440', sizes='(min-width: 834px) 44vw, calc(100vw - 48px)',
                     alt='Weißer Stromspeicher aus drei gestapelten Modulen mit dunkler Glasfront'),
    'wallbox': dict(slot='halb', max='1440', sizes='(min-width: 834px) 44vw, calc(100vw - 48px)',
                    alt='Weiße Wallbox mit dunkler Glasfront, Lichtring und Ladekabel an der Wand'),
    'waermepumpe': dict(slot='breit', max='2000', sizes='(min-width: 1200px) 900px, calc(100vw - 24px)',
                        alt='Weiße Wärmepumpe für außen mit dunklen Lamellen an der Vorderseite'),
}


def zuschneiden(src, rand=0.035, schwelle=14, kern=48):
    """Feinen Schleier aus dem Schattenfänger entfernen (Alpha unter der Schwelle wird 0, darüber weich
    neu verteilt), dann den durchsichtigen Rand abschneiden und gleichmäßig etwas Luft lassen."""
    im = Image.open(src)
    im = im.convert('RGBA') if im.mode != 'RGBA' else im
    px = np.asarray(im).copy()
    al = px[..., 3].astype(np.float32)
    al = np.clip((al - schwelle) / (255.0 - schwelle), 0, 1) * 255
    px[..., 3] = np.round(al).astype(np.uint8)
    im = Image.fromarray(px, 'RGBA')
    a = px[..., 3]
    # Rahmen nach Gerät und Kernschatten (Alpha über `kern`), der weiche Rest des Schattens läuft zum Rand hin aus
    ys, xs = np.where(a > kern)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    m = int(round(max(x1 - x0, y1 - y0) * rand))
    x0, y0 = max(0, x0 - m), max(0, y0 - m)
    x1, y1 = min(im.width, x1 + m), min(im.height, y1 + m)
    out = im.crop((x0, y0, x1, y1))
    o = np.asarray(out).copy()
    h, w = o.shape[:2]
    f = max(8, int(round(min(w, h) * 0.05)))
    ry = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / f, 0, 1)
    rx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / f, 0, 1)
    rampe = np.minimum.outer(ry, rx)
    o[..., 3] = np.round(o[..., 3] * rampe).astype(np.uint8)
    out = Image.fromarray(o, 'RGBA')
    fd, tmp = tempfile.mkstemp(suffix='.png')
    os.close(fd)
    out.save(tmp)
    return tmp, out.size


def main():
    roh = sys.argv[1]
    want = sys.argv[2:] or list(MOTIVE)
    html = open(SEITE, encoding='utf-8').read()
    for m in want:
        src = os.path.join(roh, m + '.png')
        if not os.path.exists(src):
            print('fehlt noch:', src)
            continue
        o = MOTIVE[m]
        src, size = zuschneiden(src)
        print(m, 'zugeschnitten auf', size)
        cmd = [sys.executable, '-I', BILDER_PY, 'machen', src, '--slot', o['slot'], '--name', m, '--ziel', ZIEL,
               '--pfad', 'assets/img', '--max', o['max'], '--qualitaet', 'hoch', '--alt', o['alt'], '--sizes', o['sizes']]
        out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
        out = out.replace(os.path.splitext(os.path.basename(src))[0], m)
        snip = out[out.index('<picture>'):out.index('</picture>') + len('</picture>')]
        snip = re.sub(r'\s*style="background:[^"]*"', '', snip)          # transparente Bilder: keine Füllfarbe dahinter
        snip = snip.replace('<picture>', f'<picture data-motiv="{m}">')
        if m != 'haus':
            snip = snip.replace('fetchpriority="high"', 'loading="lazy" decoding="async"')
        pat = re.compile(r'<!--BILD:' + m + r'-->|<picture data-motiv="' + m + r'">.*?</picture>', re.S)
        html, n = pat.subn(lambda _: snip, html, count=1)
        print(m, 'eingesetzt' if n else 'kein Platz gefunden', '|', out.strip().splitlines()[-1] if out else '')
    open(SEITE, 'w', encoding='utf-8').write(html)


if __name__ == '__main__':
    main()
