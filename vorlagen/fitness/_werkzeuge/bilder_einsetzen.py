"""Macht aus den Platzhalter-Fotos (nach marken_retusche.py) die Web-Bilder und setzt die <picture>-Bausteine ein.

  python3 vorlagen/fitness/_werkzeuge/bilder_einsetzen.py <ordner-mit-fotos>

Braucht bilder.py aus dem Skill website-bilder (Pfad in BILDER_PY). Ersetzt <!--FOTO:name--> oder einen
vorhandenen <picture data-foto="name"> … </picture>. Eigene Fotos des Studios: gleiche Dateinamen in den Ordner legen.
"""
import os, re, subprocess, sys

HIER = os.path.dirname(os.path.abspath(__file__))
SEITE = os.path.normpath(os.path.join(HIER, '..', 'index.html'))
ZIEL = os.path.normpath(os.path.join(HIER, '..', 'assets', 'img'))
BILDER_PY = os.environ.get('BILDER_PY', '/root/.claude/skills/synced/bbae8216-bf62-4369-94b0-3fe1d49e4a8b_47343722-5ce0-4527-9a6e-b3dc989cfea3/website-bilder/scripts/bilder.py')

FOTOS = {
    'hero': dict(datei='hero.jpg', slot='hero', format='3:2', fokus='0.42,0.55', sizes='100vw',
                 alt='Kreuzheben: Ein Mann greift eine Langhantel mit schwarzen Scheiben auf dem Studioboden'),
    'hero-handy': dict(datei='hero.jpg', slot='halb', format='1:1', fokus='0.40,0.56', sizes='100vw', nur_quelle=True),
    'karte1': dict(datei='karte1.jpg', slot='halb', format='4:5', fokus='0.5,0.42', sizes='(min-width: 760px) calc(50vw - 54px), calc(100vw - 48px)',
                   alt='Eine Frau drückt eine Langhantel mit grünen Scheiben über den Kopf, von hinten gesehen'),
    'karte2': dict(datei='karte2.jpg', slot='halb', format='4:5', fokus='0.47,0.5', sizes='(min-width: 760px) calc(50vw - 54px), calc(100vw - 48px)',
                   alt='Ausfallschritt vor Regalen mit Kettlebells, Medizinbällen und Hantelscheiben'),
    'band': dict(datei='band.jpg', slot='halb', format='4:5', fokus='0.55,0.45', sizes='(min-width: 760px) 50vw, 100vw',
                 alt='Ein Mann mit einer Langhantel auf den Schultern im Kniebeugen-Gestell'),
    'studio1': dict(datei='studio1.jpg', slot='breit', format='4:3', fokus='0.5,0.55', sizes='(min-width: 760px) calc((100vw - 96px) * 0.66), calc(100vw - 48px)',
                    alt='Trainingsfläche mit Sprossenwand, Boxsack, Regalen voller Bälle und einer Frau im Unterarmstütz'),
    'studio2': dict(datei='studio2.jpg', slot='karte', format='4:3', fokus='0.45,0.5', sizes='(min-width: 760px) calc((100vw - 96px) * 0.33), calc(100vw - 48px)',
                    alt='Hand mit Zughilfe am Griff eines Trainingsgeräts'),
    'studio3': dict(datei='studio3.jpg', slot='karte', format='4:3', fokus='0.55,0.5', sizes='(min-width: 760px) calc((100vw - 96px) * 0.33), calc(100vw - 48px)',
                    alt='Hand am Griff eines Ausdauergeräts'),
}


def machen(name, o, quelle):
    cmd = [sys.executable, '-I', BILDER_PY, 'machen', os.path.join(quelle, o['datei']), '--slot', o['slot'], '--name', name,
           '--ziel', ZIEL, '--pfad', 'assets/img', '--format', o['format'], '--fokus', o['fokus'], '--sizes', o['sizes'],
           '--alt', o.get('alt', '')]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    return out


def main():
    quelle = sys.argv[1]
    html = open(SEITE, encoding='utf-8').read()
    handy = machen('hero-handy', FOTOS['hero-handy'], quelle)
    handy_srcsets = re.findall(r'<source type="(image/\w+)" srcset="([^"]+)"', handy)
    for name, o in FOTOS.items():
        if o.get('nur_quelle'):
            continue
        out = machen(name, o, quelle)
        snip = out[out.index('<picture>'):out.index('</picture>') + len('</picture>')]
        snip = snip.replace('<picture>', f'<picture data-foto="{name}">')
        if name == 'hero':
            extra = ''.join(f'\n  <source media="(max-width: 640px)" type="{t}" srcset="{s}" sizes="100vw">' for t, s in handy_srcsets)
            snip = snip.replace(f'<picture data-foto="{name}">', f'<picture data-foto="{name}">' + extra, 1)
        pat = re.compile(r'<!--FOTO:' + name + r'-->|<picture data-foto="' + name + r'">.*?</picture>', re.S)
        html, n = pat.subn(lambda _: snip, html, count=1)
        last = [l for l in out.splitlines() if l.startswith('Summe')]
        print(name, 'eingesetzt' if n else 'kein Platz', '|', last[0] if last else '')
    open(SEITE, 'w', encoding='utf-8').write(html)


if __name__ == '__main__':
    main()
