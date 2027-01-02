#!/usr/bin/env python3
"""Bilder und Clips in die Seite einbauen.

So geht es:
  1. Fertige Dateien mit dem festen Namen in _werkzeuge/medien/echt/ legen (Bilder: png, jpg, webp; Clips: mp4, mov, webm).
  2. python3 einbauen.py            alles neu bauen
     python3 einbauen.py --nur bilder | film | kulisse
     python3 einbauen.py --stand     nur zeigen, was da ist und was fehlt
     python3 einbauen.py --alles     auch Unverändertes neu bauen
Fehlt eine Datei, bleibt an ihrer Stelle der Platzhalter aus platzhalter/. Die Seite schreibt dann „Platzhalter: hier kommt Bild 1 hin“ dazu,
bei fertigen Dateien „Bild mit KI erstellt“ (Pflicht seit August 2026).

Feste Namen: 1-start, 2-beckenrand, 3-handgelenk-abend, 4-handgelenk-nacht, 5-kulisse, 6-arm-leer (Bilder)
             clip-1-untertauchen, clip-2-sturz, clip-3-blick-zur-uhr, clip-4-handgelenk, clip-5-kulisse (Clips)
             Hochformat fürs Handy: derselbe Name mit -hoch. Fehlt es, schneidet das Werkzeug das Querformat zu.
Feinheiten stehen in schnitt.json. Clips: von, bis, dauer, mx_hoch. Bilder: mx, my, mx_hoch, drehen. Bild 6 zusätzlich: spiegeln, oben, unten, mitte.
Braucht: ffmpeg, Pillow mit AVIF, numpy.
"""
import argparse, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageOps

HIER = os.path.dirname(os.path.abspath(__file__)); SEITE = os.path.dirname(os.path.dirname(HIER)); IMG = os.path.join(SEITE, 'assets/img'); VID = os.path.join(SEITE, 'assets/video')
ECHT, ERSATZ = os.path.join(HIER, 'echt'), os.path.join(HIER, 'platzhalter')
B_ENDEN, C_ENDEN = ('.png', '.jpg', '.jpeg', '.webp', '.avif'), ('.mp4', '.mov', '.webm', '.m4v')

BILDER = {   # Name: Nummer, Alt-Text echt, Alt-Text Platzhalter, Mitte für den Hochformat-Schnitt (0 links, 1 rechts)
    '1-start': (1, 'Mann im Anzug unter Wasser, am Handgelenk die Stahluhr mit petrolfarbenem Zifferblatt', 'Gliederpuppe unter Wasser mit der Uhr am Handgelenk, darüber die Stadt am Abend', .69),
    '2-beckenrand': (2, 'Mann im Anzug steht am Rand eines Dachpools, dahinter die Stadt am Abend', 'Gliederpuppe am Rand eines Dachpools, dahinter die Stadt am Abend', .76),
    '3-handgelenk-abend': (3, 'Stahluhr am Handgelenk, im Hintergrund die Stadt am Abend', 'Uhr am Handgelenk einer Gliederpuppe am Abend', .69),
    '4-handgelenk-nacht': (4, 'Dieselbe Uhr bei Nacht, Zeiger und Stundenmarken leuchten', 'Uhr am Handgelenk einer Gliederpuppe bei Nacht', .69),
    '5-kulisse': (5, 'Unscharfe Lichter einer Stadt bei Nacht über dunklem Wasser', 'Unscharfe Lichter einer Stadt bei Nacht über dunklem Wasser', .5),
    '6-arm-leer': (6, 'Handgelenk ohne Uhr, von oben gesehen', 'Arm einer Gliederpuppe, von oben gesehen', .5),
}
CLIPS = {    # Name: Nummer, Sekunden im Film, rückwärts, Mitte für den Hochformat-Schnitt
    'clip-1-untertauchen': (1, 5, False, .69), 'clip-2-sturz': (2, 5, True, .70), 'clip-3-blick-zur-uhr': (3, 5, False, .73), 'clip-4-handgelenk': (4, 4, False, .69),
}
BUDGET = {'quer': 15e6, 'hoch': 5e6}
MERK = os.path.join(HIER, '.gebaut.json')          # was schon gebaut ist: Unverändertes wird übersprungen (--alles baut neu)
GEBAUT = json.load(open(MERK)) if os.path.exists(MERK) and '--alles' not in sys.argv else {}


def lauf(*a, **k):
    r = subprocess.run([str(x) for x in a], capture_output=True, **k)
    if r.returncode: sys.exit('Fehler: ' + ' '.join(map(str, a[:3])) + '\n' + r.stderr.decode(errors='replace')[-1500:])
    return r.stdout


def suche(name, enden, hoch=False):
    """-> (Pfad, echt?, Querformat zuschneiden?)"""
    da = lambda ordner, n: next((os.path.join(ordner, n + e) for e in enden for e in (e, e.upper()) if os.path.exists(os.path.join(ordner, n + e))), None)
    for ordner, echt in ((ECHT, True), (ERSATZ, False)):
        if hoch and da(ordner, name + '-hoch'): return da(ordner, name + '-hoch'), echt, False
        if da(ordner, name): return da(ordner, name), echt, hoch
    return None, False, False


def schnitt():
    p = os.path.join(HIER, 'schnitt.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}


# ---------- Bilder ----------
def oeffne(pfad):
    im = ImageOps.exif_transpose(Image.open(pfad)); icc = im.info.get('icc_profile')
    if icc:
        try:
            import io; from PIL import ImageCms
            im = ImageCms.profileToProfile(im.convert('RGB'), ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'))
        except Exception: pass
    return im.convert('RGB')


def zuschneiden(im, verhaeltnis, mx=.5, my=.5):
    w, h = im.size
    if w / h > verhaeltnis: b = round(h * verhaeltnis); x = round(min(max(0, mx * w - b / 2), w - b)); return im.crop((x, 0, x + b, h))
    b = round(w / verhaeltnis); y = round(min(max(0, my * h - b / 2), h - b)); return im.crop((0, y, w, y + b))


def speichere(im, name, breiten, q=(80, 58)):
    """Alle Größen als AVIF und WebP. Nie größer als das Original. Alte Größen dieses Platzes fallen weg."""
    w, h = im.size; liste = sorted({b for b in breiten if b < w * .97} | {min(w, max(breiten))}); neu = {f'{name}-{b}.{e}' for b in liste for e in ('webp', 'avif')}
    marke = hashlib.sha1(im.tobytes() + repr((w, h, liste, q)).encode()).hexdigest()
    if GEBAUT.get(name) != marke or not all(os.path.exists(os.path.join(IMG, f)) for f in neu):
        klein = {b: im if b == w else im.resize((b, round(h * b / w)), Image.LANCZOS) for b in liste}
        def sichern(b):
            ziel = os.path.join(IMG, f'{name}-{b}.'); klein[b].save(ziel + 'webp', quality=q[0], method=6); guete = q[1]
            while True:                                            # AVIF lädt der Browser zuerst, es darf also nie schwerer sein als WebP
                klein[b].save(ziel + 'avif', quality=guete, speed=6); guete -= 8
                if guete < 34 or os.path.getsize(ziel + 'avif') < os.path.getsize(ziel + 'webp'): break
        with ThreadPoolExecutor(4) as ex: list(ex.map(sichern, liste))
        GEBAUT[name] = marke
    for f in os.listdir(IMG):
        if re.fullmatch(re.escape(name) + r'-\d+\.(webp|avif)', f) and f not in neu: os.remove(os.path.join(IMG, f))
    return dict(name=name, breiten=liste, w=w, h=h)


def satz(d, ende): return ', '.join(f'assets/img/{d["name"]}-{b}.{ende} {b}w' for b in d['breiten'])


def bild_html(name, quer, hoch, echt, alt, wo='', lcp=False, still=False):
    gross = max(b for b in quer['breiten'] if b <= 1920) if min(quer['breiten']) <= 1920 else min(quer['breiten']); z = []
    s_quer = {'arm': '(min-width: 900px) 58vw, 100vw', 'kulisse': '(min-width: 1000px) max(63vw, 178vh), 100vw'}.get(wo, 'max(100vw, 178vh)'); s_hoch = 'max(100vw, 57vh)'
    z.append('<picture>')
    for ende in ('avif', 'webp'):
        if hoch: z.append(f'  <source media="(orientation: portrait)" type="image/{ende}" srcset="{satz(hoch, ende)}" sizes="{s_hoch}" width="{hoch["w"]}" height="{hoch["h"]}">')
    z.append(f'  <source type="image/avif" srcset="{satz(quer, "avif")}" sizes="{s_quer}">')
    laden = 'fetchpriority="high"' if lcp else 'loading="lazy"'
    z.append(f'  <img src="assets/img/{quer["name"]}-{gross}.webp" srcset="{satz(quer, "webp")}" sizes="{s_quer}" width="{quer["w"]}" height="{quer["h"]}" {laden} decoding="async" alt="{"" if still else alt + (" (mit KI erstellt)" if echt else "")}">')
    z.append('</picture>')
    if not still: z.append(f'<p class="hinweis">{"Bild mit KI erstellt" if echt else f"Platzhalter: hier kommt Bild {BILDER[name][0]} hin"}</p>')
    return z


def armkanten(im, x):
    """Ober- und Unterkante des Arms an der Stelle x (0 bis 1): Haut ist heller als der dunkle Stein."""
    a = np.asarray(im).astype(np.float32); s = a[:, int((x - .02) * a.shape[1]):int((x + .02) * a.shape[1])].mean((1, 2)); s = np.convolve(s, np.ones(9) / 9, 'same')
    grenze = (np.percentile(s, 8) + np.percentile(s, 92)) / 2; an = s > grenze; mitte = np.argmax(np.where(an, s, 0)); o = u = mitte
    while o > 0 and an[o - 1]: o -= 1
    while u < len(an) - 1 and an[u + 1]: u += 1
    return o / len(an), u / len(an)


def bilder(bericht):
    S = schnitt(); aus = {}; stand = {}
    for name, (nr, alt, alt_p, mx) in BILDER.items():
        p, echt, _ = suche(name, B_ENDEN); assert p, f'{name} fehlt auch als Platzhalter'; e = S.get(name, {}) if echt else {}; im = oeffne(p)
        if e.get('drehen'): im = im.rotate(e['drehen'], expand=True)
        if e.get('spiegeln'): im = ImageOps.mirror(im)          # nur für Bild 6: Die Finger müssen nach rechts zeigen, damit die Krone zur Hand zeigt
        roh = im.size; stand[name] = 'echt' if echt else 'platzhalter'
        if name == '6-arm-leer':
            m = e.get('mitte', .5 if echt else .455); o, u = e.get('oben'), e.get('unten')
            if o is None or u is None: o, u = armkanten(im, m)
            H = im.size[1]; dick = (u - o) * H; h = min(H, dick / .42); b = min(im.size[0], h * 1.2); h = b / 1.2; cx, cy = m * im.size[0], (o + u) / 2 * H
            x0 = min(max(0, cx - b / 2), im.size[0] - b); y0 = min(max(0, cy - h / 2), H - h); im = im.crop(tuple(round(v) for v in (x0, y0, x0 + b, y0 + h)))
            aus['arm'] = dict(oben=round((o * H - y0) / h, 4), unten=round((u * H - y0) / h, 4), mitte=round((cx - x0) / b, 4)); quer = speichere(im, name, (480, 760, 1140, 1520)); hoch = None
        else:
            my = e.get('my', .5); quer = speichere(zuschneiden(im, 16 / 9, e.get('mx', .5), my), name, (960, 1440, 1920, 2560))
            ph, echt_h, schneiden = suche(name, B_ENDEN, hoch=True)
            if echt and not echt_h: ph, schneiden = p, True
            hoch = speichere(zuschneiden(oeffne(ph) if not schneiden else im, 9 / 16, e.get('mx_hoch', mx) if schneiden else .5), name + '-hoch', (480, 720, 1080))
            if echt and schneiden: bericht.append(f'Bild {nr}: Hochformat aus dem Querformat geschnitten. Eigenes Bild „{name}-hoch“ wird schärfer.')
        if echt and roh[0] < 1900 and name != '5-kulisse': bericht.append(f'Bild {nr}: nur {roh[0]} Punkte breit. Für große Bildschirme besser ab 2000.')
        a = alt if echt else 'Platzhalter: ' + alt_p
        aus[f'medien:{name}'] = bild_html(name, quer, hoch, echt, a, wo='arm' if nr == 6 else 'kulisse' if nr == 5 else '', lcp=nr == 1)
        if nr == 5: aus['medien:5-kulisse ende'] = bild_html(name, quer, hoch, echt, a, wo='kulisse', still=True)
    return aus, stand


# ---------- Film ----------
def info(p):
    j = json.loads(lauf('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,duration:format=duration', '-of', 'json', p)); s = j['streams'][0]; z, n = map(int, s['r_frame_rate'].split('/'))
    return dict(w=s['width'], h=s['height'], fps=z / max(1, n), dauer=float(s.get('duration') or j['format']['duration']))


def einzelbild(p, t, groesse=(64, 36)):
    roh = lauf('ffmpeg', '-v', 'error', '-ss', f'{max(0, t):.3f}', '-i', p, '-frames:v', '1', '-vf', f'scale={groesse[0]}:{groesse[1]}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'); return np.frombuffer(roh, np.uint8).reshape(groesse[1], groesse[0], 3).astype(np.float32)


def filmbau(hoch, bericht):
    S = schnitt(); teile = []; wo = 'hoch' if hoch else 'quer'
    for name, (nr, dauer, rueck, mx) in CLIPS.items():
        p, echt, schneiden = suche(name, C_ENDEN, hoch)
        if hoch and not echt and suche(name, C_ENDEN)[1]: p, echt, _ = suche(name, C_ENDEN); schneiden = True       # echtes Querformat geht vor Platzhalter im Hochformat
        if not p: return None, bericht.append(f'Clip {nr} ({wo}) fehlt auch als Platzhalter, Film nicht gebaut')
        i = info(p); e = S.get(name, {}) if echt else {}; von, bis = e.get('von', 0), min(e.get('bis', 99), i['dauer'])
        teile.append(dict(nr=nr, name=name, p=p, echt=echt, von=von, bis=bis, dauer=e.get('dauer', dauer), rueck=rueck, mx=e.get('mx_hoch', mx) if schneiden else .5, **{k: i[k] for k in ('w', 'h', 'fps')}))
    irgend = any(t['echt'] for t in teile); fps = 24 if irgend else round(max(t['fps'] for t in teile))
    lang = 1600 if irgend and not hoch else 1280 if irgend else 800; W, H = (lang // 16 * 9 // 2 * 2, lang) if hoch else (lang, lang * 9 // 16 // 2 * 2)
    if irgend and not hoch and max(t['w'] for t in teile if t['echt']) < 1500: W, H = 1280, 720
    ein, filt, marken = [], [], [0.0]
    for k, t in enumerate(teile):
        n = round(t['dauer'] * fps); tempo = t['dauer'] / (t['bis'] - t['von']); ein += ['-i', t['p']]
        kette = [f'trim={t["von"]}:{t["bis"]}', 'setpts=PTS-STARTPTS'] + (['reverse', 'setpts=PTS-STARTPTS'] if t['rueck'] else []) + [f'setpts=PTS*{tempo:.6f}', f'fps={fps}',
                 f'scale=w=\'max({W},ceil({H}*iw/ih/2)*2)\':h=\'max({H},ceil({W}*ih/iw/2)*2)\':flags=lanczos', f'crop={W}:{H}:x=\'min(max(0,{t["mx"]}*iw-{W}/2),iw-{W})\'', 'setsar=1', f'tpad=stop_mode=clone:stop_duration=1', f'trim=end_frame={n}', 'setpts=PTS-STARTPTS', 'format=yuv420p']
        filt.append(f'[{k}:v]' + ','.join(kette) + f'[c{k}]'); marken.append(round(marken[-1] + n / fps, 4))
    filt.append(''.join(f'[c{k}]' for k in range(len(teile))) + f'concat=n={len(teile)}:v=1:a=0[aus]'); ziel = os.path.join(VID, f'film{"-hoch" if hoch else ""}.mp4')
    marke = hashlib.sha1(b''.join(open(x, 'rb').read() for x in ein[1::2]) + repr((filt, fps, W, H)).encode()).hexdigest()
    for crf in () if GEBAUT.get('film-' + wo) == marke and os.path.exists(ziel) else (23, 26, 29, 32):                                  # fast nur volle Einzelbilder (alle 4 Bilder eines), damit jede Stelle sofort steht
        lauf('ffmpeg', '-y', '-v', 'error', *ein, '-filter_complex', ';'.join(filt), '-map', '[aus]', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-g', 4 if fps > 14 else 2, '-keyint_min', 1, '-sc_threshold', 0, '-bf', 0, '-profile:v', 'high', '-pix_fmt', 'yuv420p',
             '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an', '-movflags', '+faststart', ziel)
        GEBAUT['film-' + wo] = marke
        if os.path.getsize(ziel) <= BUDGET[wo]: break
    # Anschlüsse prüfen: passen die Clips an ihre Bilder und aneinander?
    if not hoch:
        t1, t2, t3, t4 = teile; ab = lambda a, b: float(np.abs(a - b).mean() / 2.55); b3, b4 = (np.asarray(zuschneiden(oeffne(suche(x, B_ENDEN)[0]), 16 / 9).resize((64, 36), Image.BOX)).astype(np.float32) for x in ('3-handgelenk-abend', '4-handgelenk-nacht'))
        f4 = einzelbild(t4['p'], t4['von']); abend = ab(f4, b3) < ab(f4, b4)
        for t, x, bild, text in ((t1, '1-start', None, 'Clip 1 beginnt anders als Bild 1'), (t2, '2-beckenrand', None, 'Clip 2 beginnt anders als Bild 2'), (t3, '2-beckenrand', None, 'Clip 3 beginnt anders als Bild 2')):
            pb, eb, _ = suche(x, B_ENDEN)
            if t['echt'] and eb:
                w = ab(einzelbild(t['p'], t['von']), np.asarray(zuschneiden(oeffne(pb), 16 / 9).resize((64, 36), Image.BOX)).astype(np.float32))
                if w > 6: bericht.append(f'{text} (Abweichung {w:.0f} %). Der Übergang kann springen.')
        filmbau.abend = abend
    return dict(datei=os.path.relpath(ziel, SEITE), marken=marken, fps=fps, echt=[t['echt'] for t in teile], mb=os.path.getsize(ziel) / 1e6, groesse=(W, H)), None


def kulisse(bericht):
    """Clip 5 als nahtlose Schleife: Das Ende blendet eine Sekunde lang in den Anfang."""
    aus = {}
    for hoch in (False, True):
        p, echt, schneiden = suche('clip-5-kulisse', C_ENDEN, hoch)
        if hoch and not echt and suche('clip-5-kulisse', C_ENDEN)[1]: p, echt, _ = suche('clip-5-kulisse', C_ENDEN); schneiden = True
        if not p: continue
        i = info(p); d = i['dauer']; W, H = (540, 960) if hoch else (1280, 720)
        if not echt: W, H = (450, 800) if hoch else (800, 450)
        g = f'fps={min(24, round(i["fps"]))},scale=w=\'max({W},ceil({H}*iw/ih/2)*2)\':h=\'max({H},ceil({W}*ih/iw/2)*2)\',crop={W}:{H},setsar=1,format=yuv420p'; ziel = os.path.join(VID, f'kulisse{"-hoch" if hoch else ""}.mp4')
        lauf('ffmpeg', '-y', '-v', 'error', '-i', p, '-filter_complex', f'[0:v]{g},split[a][b];[a]trim=start=1,setpts=PTS-STARTPTS[a1];[b]trim=end=1,setpts=PTS-STARTPTS[b1];[a1][b1]xfade=transition=fade:duration=0.96:offset={d - 1.98:.3f}[aus]', '-map', '[aus]', '-c:v', 'libx264', '-preset', 'slow', '-crf', 27, '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', ziel)
        aus['hoch' if hoch else 'quer'] = os.path.relpath(ziel, SEITE); kulisse.echt = echt
    return aus or None


# ---------- Seite schreiben ----------
def schreibe(bereiche, daten):
    p = os.path.join(SEITE, 'index.html'); t = open(p, encoding='utf-8').read(); alt = re.search(r'<script type="application/json" id="medien">(.*?)</script>', t, re.S); d = json.loads(alt.group(1) or '{}'); d.update(daten)
    for k, z in bereiche.items():
        muster = re.compile(r'([ \t]*)<!-- ' + re.escape(k) + r' -->.*?<!-- /medien -->', re.S); assert muster.search(t), f'Stelle {k} fehlt in index.html'
        t = muster.sub(lambda m: m.group(1) + f'<!-- {k} -->\n' + '\n'.join(m.group(1) + x for x in z) + '\n' + m.group(1) + '<!-- /medien -->', t)
    st = d.get('stand', {}); film = d.get('film')
    if film:
        c, b = film.pop('echt', None) or film.get('clips_echt', [False] * 4), [st.get(x) == 'echt' for x in ('1-start', '2-beckenrand', '3-handgelenk-abend', '4-handgelenk-nacht')]; film['clips_echt'] = c
        film['hinweise'] = ['Video mit KI erstellt' if e else f'Platzhalter: hier kommt Clip {i + 1} hin' for i, e in enumerate(c)] + ['Bild mit KI erstellt' if e else f'Platzhalter: hier kommt Bild {i + 1} hin' for i, e in enumerate(b)]
    alle = [x == 'echt' for x in st.values()] + (film or {}).get('clips_echt', [])
    d['fuss'] = 'Bilder und Film sind mit KI erstellt.' if alle and all(alle) else 'Bilder und Film sind Platzhalter.' if not any(alle) else 'Bilder und Film sind zum Teil noch Platzhalter, der Rest ist mit KI erstellt.'
    t = t.replace(alt.group(0), '<script type="application/json" id="medien">' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '</script>'); t = re.sub(r'(<span data-fuss-medien>).*?(</span>)', lambda m: m.group(1) + d['fuss'] + m.group(2), t)
    open(p, 'w', encoding='utf-8').write(t)


def uebersicht():
    print(f'{"Platz":26} {"Querformat":22} Hochformat')
    for n, enden in [(n, B_ENDEN) for n in BILDER] + [(n, C_ENDEN) for n in (*CLIPS, 'clip-5-kulisse')]:
        q, eq, _ = suche(n, enden); h, eh, s = suche(n, enden, True); t = lambda p, e, s: 'fehlt' if not p else ('fertig' if e else 'Platzhalter') + (' (zugeschnitten)' if s else ''); print(f'{n:26} {t(q, eq, False):22} {"-" if n.startswith("6") else t(h, eh, s)}')


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('--nur', choices=('bilder', 'film', 'kulisse')); a.add_argument('--stand', action='store_true'); a.add_argument('--alles', action='store_true'); o = a.parse_args(); uebersicht()
    if o.stand: sys.exit()
    os.makedirs(IMG, exist_ok=True); os.makedirs(VID, exist_ok=True); bericht, bereiche, daten = [], {}, {}
    if o.nur in (None, 'bilder'):
        aus, daten['stand'] = bilder(bericht); daten['arm'] = aus.pop('arm'); bereiche = aus
    if o.nur in (None, 'film'):
        q, _ = filmbau(False, bericht); h, _ = filmbau(True, bericht)
        if q:
            daten['film'] = dict(quer=q['datei'], hoch=(h or q)['datei'], marken=q['marken'], fps=q['fps'], echt=q['echt'], lichtEnde='abend' if filmbau.abend else 'nacht'); bericht.append(f'Film: quer {q["groesse"][0]}×{q["groesse"][1]}, {q["mb"]:.1f} MB' + (f'; hoch {h["groesse"][0]}×{h["groesse"][1]}, {h["mb"]:.1f} MB' if h else '')); assert not h or h['marken'] == q['marken'], 'Zeitmarken quer und hoch müssen gleich sein'
    if o.nur in (None, 'kulisse'):
        k = kulisse(bericht)
        if k: daten['kulisse'] = k
    schreibe(bereiche, daten); json.dump(GEBAUT, open(MERK, 'w'), indent=1); print('\n' + '\n'.join('- ' + b for b in bericht)); print('index.html aktualisiert')
