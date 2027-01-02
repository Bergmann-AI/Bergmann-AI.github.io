"""Setzt index.html, impressum.html und datenschutz.html aus Bausteinen zusammen.  python3 seite.py"""
import json, math, os
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..')
lies = lambda p: open(os.path.join(HIER, p), encoding='utf-8').read()

# ---------------------------------------------------------------- Angaben des Betriebs (Beispielwerte)
TEL, MAIL, ORT = 'tel:+490000000000', 'info@amsel.example', 'Werther'
ADRESSE = 'Alte Bielefelder Straße, Werther (Westf.)'

# ---------------------------------------------------------------- Zeichen
def symbol(n):
    q = lies('../../geruest/index.html'); a = q.index(f'<symbol id="{n}"'); return q[a:q.index('</symbol>', a) + 9]
i = lambda n, k='': f'<svg class="i{" " + k if k else ""}" aria-hidden="true"><use href="#i-{n}"/></svg>'
logo_svg = lies('logo.svg').strip(); LOGO_B, LOGO_H = logo_svg.split('viewBox="')[1].split('"')[0].split()[2:4]
LOGO = f'<svg class="logo" viewBox="0 -0.6 {LOGO_B} 31.2" aria-hidden="true"><use href="#logo"/><use class="logo__amsel" href="#logo-amsel"/></svg>'
LOGO_WORT, LOGO_AMSEL = (lambda a, b: (a, '<g' + b))(*logo_svg.split('>', 1)[1].rsplit('</svg>', 1)[0].split('<g', 1))      # die Amsel ist ein eigenes Teil, damit sie hüpfen kann
SPRITE = '<svg class="sprite" aria-hidden="true" focusable="false">\n' + ''.join('  ' + symbol(n) + '\n' for n in ('i-haken', 'i-menue', 'i-schliessen', 'i-telefon')) + f'''  <symbol id="i-pfeil" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M12 5v14"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></symbol>
  <symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
  <g id="logo">{LOGO_WORT}</g>
  <g id="logo-amsel">{LOGO_AMSEL}</g>
</svg>'''

# ---------------------------------------------------------------- Bilder (aus derselben 3D-Szene aufgenommen: _werkzeuge/bilder.py)
QUER, HOCH = (1280, 1920, 2560), (780, 1170)
def bild(n, alt='', klasse='ersatz', wichtig=False):
    s = lambda k, w, e: ', '.join(f'assets/img/film/{n}{k}-{b}.{e} {b}w' for b in w)
    return (f'<picture class="{klasse}"><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="{s("-hoch", HOCH, "avif")}" sizes="100vw"><source media="(max-aspect-ratio: 4/5)" type="image/webp" srcset="assets/img/film/{n}-hoch-{HOCH[0]}.webp">'
            f'<source type="image/avif" srcset="{s("", QUER, "avif")}" sizes="max(100vw, 178vh)"><img src="assets/img/film/{n}-{QUER[0]}.webp" width="1600" height="1000" alt="{alt}"{"" if wichtig else " loading=lazy"} decoding="async"></picture>')
# Das Standbild des Schriftzugs gibt es in sechs Seitenverhältnissen. So liegt es genau auf dem 3D-Bild, und niemand sieht den Wechsel.
START = [('e', '(max-aspect-ratio: 1/2)', (588, 1176)), ('d', '(max-aspect-ratio: 69/100)', (600, 1200)), ('t', '(max-aspect-ratio: 4/5)', (820, 1640)), ('c', '(max-aspect-ratio: 124/100)', (820, 1640)), ('b', '(max-aspect-ratio: 159/100)', (1250, 2500)), ('w', '(min-aspect-ratio: 52/25)', (1800, 2700, 4050)), ('v', '(min-aspect-ratio: 184/100)', (1920, 2880, 3840)), ('a', None, (1440, 2160, 2880))]      # Jedes Bild gilt ab seinem eigenen Seitenverhältnis bis zum nächsten: So wird es nie viel gedehnt, und Schriftzug und Himmel passen auf das 3D-Bild. w: In flachen, breiten Fenstern richtet sich die Größe nach der Höhe
startbild = '<picture>' + ''.join(f'<source{f" media={chr(34)}{m}{chr(34)}" if m else ""} type="image/avif" srcset="{", ".join(f"assets/img/film/start-{k}-{b}.avif {b}w" for b in w)}" sizes="{"270vh" if k == "w" else "100vw"}">' for k, m, w in START) + ''.join(f'<source media="{m}" srcset="assets/img/film/start-{k}-{w[0] if len(w) == 3 else w[-1]}.webp">' for k, m, w in START if m) + f'<img src="assets/img/film/start-a-1440.webp" width="1440" height="900" alt="Der Name AMSEL im Morgennebel, gebaut aus Dachstuhl, Blech, Fallrohr, Dachziegeln und Solarzellen." fetchpriority="high" decoding="async"></picture>'

# ---------------------------------------------------------------- Das Haus zum Antippen: fünf Buchstaben, fünf Arbeiten
WORT = [
    ('A', 'Aufbau', 'Dachstuhl und Dämmung', 'Unterm Dach ist es im Sommer zu heiß und im Winter zu kalt. Oder am Holz zeigen sich dunkle Flecken.', 'Wir prüfen Sparren und Latten, tauschen schwaches Holz aus und dämmen das Dach.', 'Aufbau: Dachstuhl und Dämmung'),
    ('M', 'Metall', 'Rinne, Fallrohr und Kamin', 'Regen läuft an der Wand herunter. Oder neben dem Kamin wird die Decke feucht.', 'Wir erneuern Rinnen und Fallrohre. Am Kamin schließen wir die Fugen mit neuem Blech.', 'Metall: Rinne, Fallrohr und Kamin'),
    ('S', 'Sturm', 'Schäden nach Sturm und Regen', 'Ziegel liegen im Garten. Oder es tropft, sobald der Wind auf dem Dach steht.', 'Wir decken die offene Stelle ab, damit es trocken bleibt. Danach reparieren wir und schreiben den Schaden für Ihre Versicherung auf.', 'Sturmschaden'),
    ('E', 'Eindeckung', 'Neue Ziegel', 'Ziegel haben Risse oder bröseln. Oder Sie sehen auf dem Dachboden Tageslicht.', 'Einzelne Ziegel tauschen wir aus. Ist die ganze Fläche alt, decken wir neu, in Ton oder Beton.', 'Eindeckung: neue Ziegel'),
    ('L', 'Licht', 'Solar und Dachfenster', 'Der Strom kostet zu viel. Oder das Zimmer unterm Dach ist auch mittags dunkel.', 'Wir setzen Solarmodule und Dachfenster gleich richtig in die Ziegel. Den Anschluss ans Stromnetz macht ein Elektrobetrieb.', 'Licht: Solar und Dachfenster'),
]
def zeile(b, name, titel, merkt, tun, thema):
    mehr = '<a class="textlink" href="#dachplaner">Module ausrechnen</a>' if b == 'L' else ''
    return f'''<li class="wort__zeile" data-zeile="{b}">
          <h3><button type="button" class="wort__knopf" id="k-{b}" aria-expanded="false" aria-controls="w-{b}"><span class="nur-vorlesen">{name}: {titel}</span><span class="wort__ziegel" aria-hidden="true">{b}</span><span class="wort__rest" aria-hidden="true">{name[1:]}</span><span class="wort__kurz" aria-hidden="true">{name}</span><span class="wort__titel" aria-hidden="true">{titel}</span></button></h3>
          <div class="wort__inhalt" id="w-{b}" role="region" aria-labelledby="k-{b}"><div class="wort__innen">
            <dl><dt>Daran merken Sie es</dt><dd>{merkt}</dd><dt>Das machen wir</dt><dd>{tun}</dd></dl>
            <p class="wort__weiter"><a class="knopf knopf--haupt" href="#anfrage" data-thema="{thema}">Termin anfragen</a>{mehr}</p>
          </div></div>
        </li>'''
HAUS = ''.join(zeile(*w) for w in WORT)
hausbilder = ''.join(f'<div class="hausbild" data-hausbild="{w[0]}" hidden>{bild("detail-" + w[0].lower(), klasse="")}</div>' for w in WORT)

# ---------------------------------------------------------------- Szenen des Films
SCHICHTEN = [('Dämmung', 'hält im Winter die Wärme drin und im Sommer die Hitze draußen.'), ('Unterdeckbahn', 'fängt den Regen ab, wenn einmal ein Ziegel bricht.'), ('Konterlatten', 'lassen Luft unter die Ziegel, damit das Holz trocken bleibt.'), ('Dachlatten', 'tragen die Ziegel. Hier hängt gleich jeder einzelne ein.')]
def szene(n, ton, h2, inhalt, alt, mehr=''):
    return f'''
    <div class="szene s-{n}" data-szene="{n}" data-ton="{ton}">{bild(n, alt)}
      <div class="szene__text"><h2>{h2}</h2>{inhalt}</div>{mehr}
    </div>'''
film = (szene('holz', 'hell', 'Das A war von Anfang an ein Dachstuhl.', '<p>Er trägt alles, was jetzt kommt.</p>', 'Ein Haus ohne Dach. Der hölzerne Dachstuhl steht frei.')
        + szene('schichten', 'hell', 'Vier Schichten, die später niemand mehr sieht.', '<ol class="schichten">' + ''.join(f'<li data-schicht><strong>{a}</strong> {b}</li>' for a, b in SCHICHTEN) + '</ol>', 'Der Dachstuhl mit Dämmung, Unterdeckbahn und Latten.')
        + szene('ziegel', 'hell', 'Ziegel für Ziegel.', '<p class="zaehler"><span data-zaehler aria-hidden="true">1.963</span><span class="nur-vorlesen">1.963 Ziegel</span></p><p>So viele liegen auf diesem Haus. <span class="satz">Der erste kam aus dem E.</span></p>', 'Reihe für Reihe rote Dachziegel auf dem Haus.')
        + szene('sonne', 'hell', 'Oben macht die Sonne Strom.', '<p>Am 20. März um 12:34 Uhr steht sie in Werther genau senkrecht auf diesem Dach. Strom kommt auch an allen anderen Tagen, sobald es hell ist.</p>', 'Das fertige Dach mit vierzehn Solarmodulen in der Mittagssonne.')
        + szene('amsel', 'hell', 'Abends gehört das Dach der Amsel.', '<p>Sie singt am liebsten vom höchsten Punkt.</p>', 'Eine Amsel sitzt auf dem Schornstein vor der tief stehenden Sonne.')
        + szene('abend', 'dunkel', 'Feierabend.<br>Das Licht kommt vom&nbsp;Dach.', '<p>Der Speicher hat den Strom vom Mittag aufgehoben. Jetzt macht er das Licht an.</p>', 'Das Haus am Abend. In den Fenstern brennt Licht.'))

# ---------------------------------------------------------------- Ablauf und Fragen
ABLAUF = [('Melden', 'Sie rufen an oder schreiben, was Ihnen aufgefallen ist. Ein Foto hilft.'), ('Nachsehen', 'Wir steigen aufs Dach, messen und schauen auch unter die Ziegel.'), ('Angebot', 'Darin steht jede Arbeit einzeln mit Preis. Was noch warten kann, steht dabei.'), ('Dach', 'Wir öffnen morgens nur so viel, wie wir bis zum Abend wieder dicht haben.'), ('Übergabe', 'Sie bekommen Fotos von den Stellen, die später niemand mehr sieht.')]
def dach_y(x): return (560 - (560 - 74) * x / 1210 if x <= 1210 else 74 + (190 - 74) * (x - 1210) / 230) / 620      # Höhe der Dachlinie (0 oben, 1 unten) an der Stelle x von 1440
def schritt_y(k): links = 63 + k * 263; return max(dach_y(links), dach_y(links + 236))
ablauf = ''.join(f'<li style="--n:{k};--y:{schritt_y(k):.3f}" data-zeigen><h3>{a}</h3><p>{b}</p></li>' for k, (a, b) in enumerate(ABLAUF))
def saege(x0, y0, x1, y1, n, hoch=.42):       # Ziegelreihen im Schnitt: jeder Ziegel liegt auf dem darunter
    dx, dy = (x1 - x0) / n, (y1 - y0) / n; d = f'M{x0:g} {y0:.1f}'
    for k in range(n): d += f'L{x0 + dx * k:.1f} {y0 + dy * k + dy * hoch:.1f}L{x0 + dx * (k + 1):.1f} {y0 + dy * (k + 1):.1f}'
    return d
FIRST = (1210, 74); hang = saege(0, 560, *FIRST, 34); rueck = saege(1440, 190, *FIRST, 7)
dachlinie = f'''<svg class="ablauf__dach" viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden="true"><path class="wand" d="{hang}L1440 190V620H0Z"/><path class="kante" d="{hang}"/><path class="kante" d="{rueck}"/></svg>'''
FRAGEN = [
    ('kosten', 'Was kostet ein neues Dach?', 'Vor allem vier Dinge bestimmen den Preis: Fläche, Dämmung, Ziegel und Gerüst. Dazu kommt, was unter den alten Ziegeln zum Vorschein kommt. Deshalb schauen wir erst nach und nennen Ihnen dann einen Preis.'),
    ('reparieren', 'Reicht eine Reparatur, oder muss alles neu?', 'Sind nur einzelne Ziegel kaputt und das Holz darunter trocken, reicht die Reparatur. Bröseln viele Ziegel oder ist das Holz feucht, hilft Flicken meist nur kurz.'),
    ('altes-dach', 'Können Solarmodule auf mein altes Dach?', 'Ja, wenn die Ziegel noch lange halten und das Holz das Gewicht trägt. Beides prüfen wir vorher. Muss das Dach in ein paar Jahren sowieso neu, machen Sie besser beides zusammen. Dann steht das Gerüst nur einmal.'),
    ('ost-west', 'Lohnt sich Solar auch nach Osten und Westen?', 'Oft ja. Nach Süden gibt es mittags am meisten Strom. Nach Osten und Westen kommt er mehr am Morgen und am Nachmittag, also dann, wenn viele zu Hause sind. <a class="textlink" href="#dachplaner">Im Dachplaner</a> sehen Sie, wann die Sonne auf Ihre Seite scheint.'),
    ('genehmigung', 'Brauche ich eine Genehmigung?', 'Für Solarmodule auf dem Dach meistens nicht. Steht das Haus unter Denkmalschutz, brauchen Sie die Erlaubnis der Denkmalbehörde. Bei neuen Ziegeln kann der Bebauungsplan die Farbe vorschreiben.'),
    ('daemmen', 'Muss ich beim Neudecken dämmen?', 'Oft ja. Wird mehr als ein Zehntel der Dachfläche erneuert, verlangt das Gesetz meistens auch eine Dämmung. Es gibt Ausnahmen, zum Beispiel für Denkmäler. Beim Termin sagen wir Ihnen, was für Ihr Haus gilt.'),
    ('dauer', 'Wie lange dauert das?', 'Das hängt von der Größe, der Dämmung und dem Wetter ab. Wann wir anfangen und mit wie vielen Tagen wir rechnen, steht im Angebot.'),
]
fragen = ''.join(f'<details class="frage" id="frage-{k}" name="fragen"{" open" if n == 0 else ""}><summary>{f}{i("plus")}</summary><div class="frage__antwort"><p>{a}</p></div></details>' for n, (k, f, a) in enumerate(FRAGEN))
HILFE = [('Abstand halten.', 'Lose Ziegel können noch fallen. Holen Sie Kinder und Auto von der Hauswand weg.'), ('Nicht selbst aufs Dach.', 'Nasse Ziegel sind glatt wie Eis.'), ('Von unten fotografieren.', 'Das Dach, die Ziegel im Garten, feuchte Stellen im Haus.'), ('Versicherung anrufen.', 'Viele Verträge zahlen ab Windstärke 8. Fragen Sie, was Sie vor der Reparatur einreichen müssen.'), ('Uns anrufen.', 'Wir decken das Loch ab, damit der Schaden nicht größer wird.')]
hilfe = ''.join(f'<li><strong>{a}</strong> {b}</li>' for a, b in HILFE)

# ---------------------------------------------------------------- Formular
feld = lambda k, n, l, t, ac, leer, mehr='', breit='': f'''<div class="feld{breit}"><label for="f-{k}">{l}</label><div class="feld__zeile"><input id="f-{k}" name="{n}" type="{t}" autocomplete="{ac}"{mehr} required data-pruefen data-leer="{leer}" aria-describedby="e-{k}">{i("haken", "feld__haken")}</div><p class="fehler" id="e-{k}" aria-live="polite"></p></div>'''
THEMEN = [(w[5], w[2]) for w in WORT]; THEMEN = [(THEMEN[k][0], t) for k, t in enumerate(('Dachstuhl, Dämmung', 'Rinne, Kamin', 'Sturmschaden', 'Neue Ziegel', 'Solar, Dachfenster'))] + [('noch offen', 'Weiß ich noch nicht')]
chips = ''.join(f'<label class="chip"><input type="radio" name="Thema" value="{v}"><span>{t}</span></label>' for v, t in THEMEN)
# kleines Haus mit fünf Fenstern: am Handy und in der ruhigen Fassung zeigt es, was in der 3D-Szene passiert
hauschen = '<svg class="hauschen" viewBox="0 0 72 64" aria-hidden="true"><path class="h-dach" d="M4 34 36 5l32 29"/><path class="h-wand" d="M11 29v31h50V29"/><rect data-licht="0" x="17" y="44" width="10" height="12"/><rect data-licht="1" x="31" y="44" width="10" height="12"/><rect data-licht="2" x="45" y="44" width="10" height="12"/><rect data-licht="3" x="24" y="28" width="9" height="10"/><rect data-licht="4" x="39" y="28" width="9" height="10"/></svg>'

# Haus mit Gerüst bei den Fragen: 30 Punkte sind ein Meter. Mit jeder geöffneten Frage kommt eine Stufe dazu (main.js)
def geruest_bild():
    x, y = [36 + 77 * k for k in range(6)], [236, 176, 116, 56]                                    # fünf Felder, drei Lagen
    def lage(n, von, bis):                                                                          # Rohre, Geländer, Bretter einer Lage
        u, o = y[n], y[n + 1]; stiele = ''.join(f'M{x[k]} {u}V{o}' for k in range(von + (von > 0), bis + 1)); z = f'<path class="rohr" style="--l:60" d="{stiele}"/>'
        if n: z += f'<path class="rohr duenn" style="--l:77;--d:160ms" d="' + ''.join(f'M{x[k]} {u - h}H{x[k + 1]}' for h in ((15, 30) if n == 1 else (15, 30, 45, 60)) for k in range(von, bis)) + '"/>'
        if n < 2: z += f'<path class="brett" style="--l:71;--d:300ms" d="' + ''.join(f'M{x[k] + 3} {o}H{x[k + 1] - 3}' for k in range(von, bis)) + '"/>'
        if not n: z += f'<path class="platte" d="' + ''.join(f'M{x[k] - 5} 235H{x[k] + 5}' for k in range(von + (von > 0), bis + 1)) + '"/>'
        return z
    strebe = lambda k, n: f'<path class="rohr duenn" style="--l:98;--d:220ms" d="M{x[k]} {y[n]}L{x[k + 1]} {y[n + 1]}"/>'
    def leiter(k, n):
        a, b, u, o = x[k] + 18, x[k] + 46, y[n] - 2, y[n + 1] - 8; return f'<g class="leiter"><path d="M{a} {u}L{b} {o}M{a + 7} {u}L{b + 7} {o}"/><path class="sprossen" d="M{a + 3.5} {u - 3}L{b + 3.5} {o}"/></g>'
    stufen = [lage(0, 0, 3) + strebe(0, 0), lage(0, 3, 5) + leiter(3, 0), lage(1, 0, 3) + strebe(1, 1), lage(1, 3, 5) + leiter(4, 1), lage(2, 0, 3), lage(2, 3, 5), '<svg class="geruest__vogel" x="12" y="27.5" width="48" height="29.8" viewBox="0 0 100 62"><use href="#vogel"/></svg>']
    fenster = ''.join(f'<rect x="{a}" y="{b}" width="{c}" height="{d}"/>' for a, b, c, d in ((92, 126, 24, 30), (156, 126, 24, 30), (276, 126, 24, 30), (340, 126, 24, 30), (88, 188, 32, 28), (152, 188, 32, 28), (272, 188, 32, 28), (336, 188, 32, 28)))
    haus = f'<g class="geruest__haus"><path class="w" d="M66 236V98H390V236"/><path class="w" d="M54 100V20.5H402V100Z"/><path class="z" d="M54 100V20.5H402V100Z"/><path class="w" d="M300 44V5H326V44Z"/><path d="M297 5H329"/>{fenster}<path d="M212 236V180H244V236"/></g>'
    return f'<svg class="geruest" data-geruest viewBox="0 0 456 236" aria-hidden="true"><defs><pattern id="g-ziegel" x="54" y="20.5" width="14.5" height="26.5" patternUnits="userSpaceOnUse"><path d="M0 0V8a7.25 5.25 0 0 0 14.5 0V0M7.25 13.25V21.25a7.25 5.25 0 0 0 14.5 0M7.25 21.25a7.25 5.25 0 0 1-14.5 0"/></pattern></defs>{haus}' + ''.join(f'<g data-stufe{" class=" + chr(34) + "da" + chr(34) if n == 0 else ""}>{g}</g>' for n, g in enumerate(stufen)) + '</svg>'
geruest = geruest_bild()

# ---------------------------------------------------------------- Dachplaner: Bedienung (die Zeichnung macht planer.js)
giebel = lambda g: f'<svg viewBox="0 0 48 34" aria-hidden="true"><path d="M4 {30 - 0} L24 {30 - 20 * math.tan(math.radians(g)):.1f} L44 30"/></svg>'
neigung = ''.join(f'<label class="neigung"><input type="radio" name="neigung" value="{g}"{" checked" if g == 38 else ""}>{giebel(g)}<span>{t}</span></label>' for g, t in ((25, 'flach'), (38, 'mittel'), (52, 'steil')))
RICHTUNG = [('N', 'Norden', 0), ('NO', 'Nordosten', 45), ('O', 'Osten', 90), ('SO', 'Südosten', 135), ('S', 'Süden', 180), ('SW', 'Südwesten', 225), ('W', 'Westen', 270), ('NW', 'Nordwesten', 315)]
kompass = ''.join(f'<label class="richtung" style="--w:{w}deg"><input type="radio" name="richtung" value="{w}" data-name="{n}"{" checked" if w == 180 else ""} aria-label="{n}"><span aria-hidden="true">{k}</span></label>' for k, n, w in RICHTUNG)
TAGE = [('172', '21. Juni'), ('79', '20. März'), ('355', '21. Dezember')]
tage = ''.join(f'<label class="tag"><input type="radio" name="tag" value="{v}"{" checked" if v == "79" else ""}><span>{t}</span></label>' for v, t in TAGE)
regler = lambda k, l, mi, ma, st, v, e: f'<div class="regler"><label for="p-{k}">{l}</label><output id="o-{k}" for="p-{k}">{str(v).replace(".", ",")} {e}</output><input type="range" id="p-{k}" min="{mi}" max="{ma}" step="{st}" value="{v}"></div>'

# ---------------------------------------------------------------- Chat-Assistent (Baustein aus assets/js/berater.js)
A = lambda text, springen, **m: {'text': text, 'springen': springen, **m}
anfrage = A('Zur Anfrage', '#anfrage', fokus='#f-name')
anrufen = {'text': 'Anrufen', 'link': TEL}
CHAT = {
    'name': 'Amsel-Assistent', 'knopf': 'Frage stellen', 'eigener_knopf': True, 'untertitel': 'Automatischer Assistent, keine KI', 'untertitel_ki': 'KI-Assistent',
    'begruessung': 'Guten Tag. Ich bin der automatische Assistent dieser Seite, keine KI. Ich antworte mit den Angaben, die hier stehen. Alles andere gebe ich an Amsel weiter.',
    'begruessung_ki': 'Guten Tag. Ich bin ein KI-Assistent. Ich beantworte Fragen zu Dach und Solar. Was ich nicht sicher weiß, gebe ich an Amsel weiter.',
    'hinweis': 'Antworten nur aus den Angaben dieser Seite. Was Sie hier tippen, bleibt in Ihrem Browser.', 'hinweis_ki': 'Ihre Fragen gehen zur Beantwortung an einen KI-Dienst.',
    'datenschutz': 'datenschutz.html', 'platzhalter': 'Ihre Frage', 'endpoint': '', 'frage_feld': '#f-text', 'start': ['sturm', 'undicht', 'solar', 'kosten'],
    'themen': {
        'sturm': {'frage': 'Nach dem Sturm fehlen Ziegel', 'stichworte': ['sturm', 'orkan', 'im garten', 'auf der terrasse', 'in der einfahrt', 'auf dem gehweg', 'runtergefallen', 'heruntergefallen', 'runter gefallen', 'herunter gefallen', 'vom dach gefallen', 'abgedeckt', 'weggeflogen', 'versicherung', 'hagel', 'unwetter', 'notdienst', 'notfall', 'dringend', 'fehlen ein paar', 'fehlen einige', 'fehlen mehrere'] + [f'{a} {b}' for z in ('ziegel', 'dachziegel', 'pfannen', 'dachpfannen') for a, b in ((z, 'fehl'), (z, 'lieg'), (z, 'lose'), (z, 'locker'), (z, 'sind lose'), (z, 'ist lose'), ('fehlen', z), ('liegen', z), ('lose', z), ('fallen', z))], 'ereignis': 'thema', 'wert': 'Sturmschaden', 'antwort': 'Halten Sie Abstand und steigen Sie nicht selbst aufs Dach. Machen Sie Fotos von unten und rufen Sie Ihre Versicherung an. Danach rufen Sie uns an, wir decken die offene Stelle ab.', 'aktionen': [anrufen, A('Alle fünf Schritte', '#sturm')], 'weiter': ['undicht', 'kosten']},
        'undicht': {'frage': 'Es tropft', 'stichworte': ['tropf', 'undicht', 'nass', 'feucht', 'wasser', 'fleck', 'leck', 'schimmel', 'regnet', 'reinregnet', 'durchregnet', 'durchs dachfenster', 'durchs fenster', 'am dachfenster', 'dachfenster undicht', 'dachfenster ist undicht', 'fenster undicht', 'fenster ist undicht'], 'antwort': 'Stellen Sie etwas unter und machen Sie ein Foto von der Stelle. Oft sind es einzelne Ziegel, die Rinne oder der Anschluss an Kamin und Dachfenster. Das sehen wir vor Ort.', 'aktionen': [anrufen, anfrage], 'weiter': ['sturm', 'reparieren', 'kosten']},
        'solar': {'frage': 'Passt Solar auf mein Dach?', 'stichworte': ['solar', 'photovoltaik', 'pv', 'pv anlage', 'modul', 'strom', 'speicher', 'sonne', 'kwp', 'balkonkraft', 'anlage', 'wie viele passen'], 'ereignis': 'thema', 'wert': 'Licht: Solar und Dachfenster', 'antwort': 'Im Dachplaner stellen Sie Länge, Neigung und Richtung ein. Dann sehen Sie, wie viele Module passen und wann die Sonne auf Ihre Dachseite scheint.', 'aktionen': [A('Dachplaner öffnen', '#dachplaner', fokus='#p-l')], 'weiter': ['altes_dach', 'genehmigung', 'kosten']},
        'altes_dach': {'frage': 'Mein Dach ist alt', 'stichworte': ['altes dach', 'alt ', 'altbau', 'baujahr', 'dach ist alt', 'dach ist von', 'haus ist von', 'dach aus den'], 'antwort': 'Solar geht, wenn die Ziegel noch lange halten und das Holz das Gewicht trägt. Beides prüfen wir vorher. Muss das Dach bald neu, machen Sie besser beides zusammen: Dann steht das Gerüst nur einmal.', 'aktionen': [anfrage], 'weiter': ['reparieren', 'daemmen']},
        'reparieren': {'frage': 'Reparieren oder neu?', 'stichworte': ['reparier', 'reparatur', 'neu decken', 'neues dach', 'neueindeckung', 'eindeckung', 'flick', 'ziegel', 'dachziegel', 'pfanne', 'dachpfanne', 'first', 'sanier', 'dachsanier'], 'antwort': 'Sind nur einzelne Ziegel kaputt und das Holz darunter trocken, reicht die Reparatur. Bröseln viele Ziegel oder ist das Holz feucht, hilft Flicken meist nur kurz.', 'aktionen': [anfrage], 'weiter': ['kosten', 'daemmen', 'dauer']},
        'daemmen': {'frage': 'Muss ich dämmen?', 'stichworte': ['daemm', 'pflicht', 'gesetz', 'heiss', 'kalt', 'waermedaemm', 'waermeschutz', 'waermeverlust'], 'antwort': 'Wird mehr als ein Zehntel der Dachfläche erneuert, verlangt das Gesetz meistens auch eine Dämmung. Es gibt Ausnahmen, zum Beispiel für Denkmäler. Was für Ihr Haus gilt, sagen wir Ihnen beim Termin.', 'aktionen': [anfrage], 'weiter': ['kosten', 'dauer']},
        'kosten': {'frage': 'Was kostet das?', 'stichworte': ['kost', 'kosten', 'was kostet', 'preis', 'teuer', 'wie teuer', 'euro', 'budget', 'angebot', 'rechnung', 'festpreis', 'pauschal'], 'antwort': 'Das hängt vor allem an Fläche, Dämmung, Ziegeln und Gerüst. Einen Preis nennen wir, wenn wir das Dach gesehen haben. Im Angebot steht jede Arbeit einzeln.', 'aktionen': [anfrage], 'weiter': ['ablauf', 'dauer']},
        'ablauf': {'frage': 'Wie läuft das ab?', 'stichworte': ['ablauf', 'wie laeuft', 'schritte', 'termin', 'vor ort', 'besichtig', 'vorbei', 'anschauen', 'ansehen', 'angucken'], 'antwort': 'Sie melden sich, wir sehen uns das Dach an, Sie bekommen ein Angebot. Dann kommt das Gerüst, und wir decken. Am Ende bekommen Sie Fotos von den Stellen, die später niemand mehr sieht.', 'aktionen': [A('Alle Schritte ansehen', '#ablauf'), anfrage], 'weiter': ['kosten', 'dauer']},
        'dauer': {'frage': 'Wie lange dauert es?', 'stichworte': ['dauer', 'wie lange', 'wann', 'wie schnell', 'tage', 'wochen', 'warten', 'wartezeit'], 'antwort': 'Das hängt von der Größe, der Dämmung und dem Wetter ab. Wann wir anfangen und mit wie vielen Tagen wir rechnen, steht im Angebot.', 'aktionen': [anfrage], 'weiter': ['ablauf', 'kosten']},
        'genehmigung': {'frage': 'Brauche ich eine Genehmigung?', 'stichworte': ['genehmig', 'baugenehmig', 'bauantrag', 'bauamt', 'denkmal', 'erlaub', 'bebauungsplan'], 'antwort': 'Für Solarmodule auf dem Dach meistens nicht. Steht das Haus unter Denkmalschutz, brauchen Sie die Erlaubnis der Denkmalbehörde.', 'aktionen': [anfrage], 'weiter': ['solar', 'kosten']},
        'fenster': {'frage': 'Ich möchte ein Dachfenster', 'stichworte': ['dachfenster', 'fenster', 'dunkel', 'gaube'], 'ereignis': 'thema', 'wert': 'Licht: Solar und Dachfenster', 'antwort': 'Dachfenster setzen wir gleich mit in die Ziegel. Schreiben Sie uns, welches Zimmer heller werden soll.', 'aktionen': [anfrage], 'weiter': ['kosten', 'genehmigung']},
        'rinne': {'frage': 'Die Rinne ist kaputt', 'stichworte': ['rinne', 'dachrinne', 'regenrinne', 'regenrohr', 'fallrohr', 'blech', 'kamin', 'schornstein', 'laub', 'verstopft'], 'ereignis': 'thema', 'wert': 'Metall: Rinne, Fallrohr und Kamin', 'antwort': 'Wir erneuern Rinnen und Fallrohre. Am Kamin schließen wir die Fugen mit neuem Blech. Ein Foto von der Stelle hilft uns.', 'aktionen': [anfrage], 'weiter': ['kosten', 'undicht']},
        'anderes': {'frage': 'Etwas anderes', 'stichworte': ['waermepumpe', 'waermep', 'heizung', 'heizungen', 'wallbox', 'klimaanlage', 'elektriker', 'foerder', 'foerderung', 'zuschuss', 'zuschuesse', 'kfw', 'finanzier', 'in raten', 'ratenzahlung', 'seit wann', 'team', 'mitarbeiter', 'inhaber', 'referenz', 'ausbildung', 'bewerb', 'garantie', 'gewaehrleistung', 'asbest', 'eternit'], 'antwort': 'Dazu steht nichts auf dieser Seite. Ich schreibe Ihre Frage in die Anfrage, dann antwortet Ihnen Amsel selbst.', 'aktionen': [{'text': 'Frage mitschicken', 'springen': '#anfrage', 'fokus': '#f-name', 'frage': True}], 'weiter': ['sturm', 'solar', 'kosten']},
        'ki': {'frage': 'Sind Sie eine KI?', 'stichworte': ['ki', 'bot', 'chatbot', 'roboter', 'kuenstliche intelligenz', 'chatgpt'], 'antwort': 'Nein. Ich bin ein einfacher Assistent mit festen Antworten aus dieser Seite. Was ich nicht weiß, schreibe ich in Ihre Anfrage.', 'antwort_ki': 'Ja, ich bin ein KI-Assistent. Was ich nicht sicher weiß, gebe ich an Amsel weiter.', 'weiter': ['sturm', 'solar', 'kosten']},
        'hallo': {'frage': 'Guten Tag', 'stichworte': ['hallo', 'moin', 'guten', 'hi'], 'antwort': 'Guten Tag. Worum geht es bei Ihrem Dach?', 'weiter': ['sturm', 'undicht', 'solar', 'kosten']},
        'danke': {'frage': 'Danke', 'stichworte': ['danke', 'vielen dank', 'tschuess', 'super'], 'antwort': 'Gern. Wenn noch etwas ist, schreiben Sie einfach hier hinein.', 'aktionen': [anfrage]},
        'kontakt': {'frage': 'Wie erreiche ich Sie?', 'stichworte': ['kontakt', 'telefon', 'nummer', 'anruf', 'mail', 'adresse', 'erreich', 'mensch', 'wo sind', 'offen', 'geoeffnet', 'oeffnungszeit', 'buero', 'samstag'], 'antwort': f'Rufen Sie an oder schicken Sie die Anfrage auf dieser Seite ab. Unser Büro ist in {ORT} (Westf.). Die Zeiten stehen ganz unten auf der Seite.', 'aktionen': [anrufen, anfrage], 'weiter': ['ablauf']},
    },
    'unbekannt': {'antwort': 'Das steht nicht auf dieser Seite. Ich schreibe Ihre Frage in die Anfrage, dann antwortet Ihnen Amsel selbst.', 'aktionen': [{'text': 'Frage mitschicken', 'springen': '#anfrage', 'fokus': '#f-name', 'frage': True}], 'weiter': ['sturm', 'solar', 'kosten']},
}

# ---------------------------------------------------------------- Seite
KOPF_NAV = [('#leistungen', 'Leistungen'), ('#dachplaner', 'Dachplaner'), ('#sturm', 'Nach dem Sturm'), ('#ablauf', 'Ablauf'), ('#fragen', 'Fragen')]
nav = ''.join(f'<li><a href="{h}">{t}</a></li>' for h, t in KOPF_NAV)
TITEL = 'Dachdecker und Solar in Werther (Westf.) – Amsel'
TEXT = 'Amsel deckt Dächer in Werther und Umgebung: Ziegel, Dämmung, Rinnen, Dachfenster und Solar. Mit Dachplaner und Hilfe nach dem Sturm. Termin online anfragen.'
html = f'''<!doctype html>
<html lang="de" data-type="service">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{TITEL}</title>
  <meta name="description" content="{TEXT}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#9aadc7">
  <meta name="color-scheme" content="light">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_DE">
  <meta property="og:title" content="{TITEL}">
  <meta property="og:description" content="{TEXT}">
  <meta property="og:image" content="https://bergmann-ai.github.io/vorlagen/dach-solar/assets/img/vorschau.jpg">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <link rel="preload" href="assets/fonts/familjen-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/style.css">
  <link rel="stylesheet" href="assets/css/berater.css">
  <script>
    /* Vor dem ersten Zeichnen entscheiden: Film mit 3D (film-an) oder ruhige Fassung mit Bildern. So springt nichts. */
    (function () {{
      var d = document.documentElement, q = location.search, zwang = /[?&]effekt\\b/.test(q);
      d.classList.add('js'); if (location.hash.length > 1) d.style.scrollBehavior = 'auto';
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('rm');
      if ((navigator.webdriver && !zwang) || /[?&]statisch\\b/.test(q)) d.classList.add('statisch');
      var kann = window.CSS && CSS.supports && CSS.supports('height', '1svh') && CSS.supports('overflow', 'clip');      /* sehr alte Browser: ruhige Fassung */
      if (!kann || d.classList.contains('rm') || d.classList.contains('statisch') || (navigator.connection && navigator.connection.saveData)) return;
      try {{ var g = document.createElement('canvas').getContext('webgl2', {{ failIfMajorPerformanceCaveat: !zwang }}); if (g) {{ d.classList.add('film-an'); var v = g.getExtension('WEBGL_lose_context'); if (v) v.loseContext(); }} }} catch (e) {{}}
    }})();
  </script>
</head>
<body>
<!--
  VORLAGE "Dach & Solar" (Bergmann AI). Fantasie-Marke "Amsel Dach & Solar".
  Name, Adresse, Zeiten und Zusagen sind Beispielwerte. Anpassen für einen Kunden: README.md.
  Diese Datei wird von _werkzeuge/seite.py zusammengesetzt, darf aber auch direkt geändert werden.
-->
{SPRITE}
<a class="skip" href="#leistungen" data-weiter><span>Film </span>überspringen</a>

<div class="standbild" data-standbild role="region" aria-label="Titelbild">{startbild}</div>
<canvas class="leinwand" data-leinwand data-big-scene aria-hidden="true"></canvas>
<div class="schleier" data-schleier aria-hidden="true"></div>
<div class="lader" data-lader aria-hidden="true"><svg viewBox="0 0 120 84"><path class="lader__dach" d="M8 78 60 10l52 68"/><g data-reihen></g></svg></div>

<header class="kopf ohne-marke" data-kopf data-ton="hell">
  <a class="kopf__marke" href="#start" aria-label="Amsel Dach &amp; Solar, zum Anfang der Seite">{LOGO}</a>
  <nav class="nav" aria-label="Hauptnavigation"><ul>{nav}</ul></nav>
  <a class="knopf knopf--haupt knopf--kopf" href="#anfrage">Termin anfragen</a>
  <button class="menue-knopf" type="button" data-menue-auf aria-label="Menü öffnen" aria-haspopup="dialog" aria-expanded="false">{i("menue")}</button>
</header>
<dialog class="menue" data-menue aria-label="Menü">
  <div class="menue__kopf">{LOGO}<button class="menue-knopf" type="button" data-menue-zu aria-label="Menü schließen">{i("schliessen")}</button></div>
  <ul>{nav}</ul>
  <div class="menue__ende"><a class="knopf knopf--haupt" href="#anfrage">Termin anfragen</a><a class="knopf knopf--neben" href="{TEL}">{i("telefon")}Anrufen</a></div>
</dialog>

<main>
<section class="film" id="start" data-film aria-label="Ein Dach entsteht, vom Morgen bis zum Abend">
  <div class="buehne" data-buehne>
    <div class="szene s-start" data-szene="start" data-ton="hell">
      <div class="s-start__text">
        <h1>Dachdecker in Werther, für Ziegel und Solar</h1>
        <div class="s-start__rest"><p>Wir machen Ihr Dach dicht. Und wenn Sie möchten, macht es danach Strom.</p>
          <div class="knoepfe"><a class="knopf knopf--haupt" href="#anfrage">Termin anfragen</a><a class="knopf knopf--neben" href="{TEL}">{i("telefon")}Anrufen</a></div></div>
      </div>
    </div>{film}
    <div class="szene s-haus" data-szene="haus" id="leistungen" data-ton="dunkel">{bild("haus", "Das Haus am Abend, von der Gartenseite.")}{hausbilder}
      <div class="tafel haus" data-haus>
        <h2>Fünf Buchstaben, fünf Arbeiten</h2>
        <ul class="wort"><li class="wort__marke" data-wortmarke aria-hidden="true"></li>{HAUS}</ul>
      </div>
      <div class="punkte" data-punkte aria-hidden="true"></div>
    </div>
    <div class="tageszeit" data-tageszeit aria-hidden="true"><svg viewBox="0 0 120 52"><path class="bogen" d="M6 46A54 36 0 0 1 114 46"/><path class="boden" d="M0 46H120"/><circle data-sonne r="5.5" cx="8" cy="40"/></svg><span data-uhr>07:00</span></div>
  </div>
</section>

<section class="planer" id="dachplaner" aria-labelledby="planer-t" data-planer data-ton="fest">
  <div class="planer__kopf"><h2 id="planer-t">Wie viele Solarmodule passen auf Ihr Dach?</h2><p>Stellen Sie Ihr Haus ein. Die Zeichnung rechnet mit.</p></div>
  <div class="planer__regler" role="group" aria-label="Maße und Lage des Dachs">
    {regler("l", "Länge der Dachseite", 6, 16, .5, 11, "m")}
    {regler("s", "Von der Rinne bis zum First", 4, 9, .25, 6.5, "m")}
    <fieldset class="neigungen"><legend>Neigung</legend><div class="gleitet" data-gleitet>{neigung}</div></fieldset>
    <fieldset class="kompass"><legend>Diese Seite zeigt nach <output data-richtung>Süden</output></legend><div class="kompass__rose">{kompass}<span class="kompass__zeiger" data-zeiger aria-hidden="true"></span></div></fieldset>
    <div class="anzahl"><span id="p-f-t">Dachfenster</span><div><button type="button" data-weniger aria-label="Ein Dachfenster weniger">{i("minus")}</button><output id="p-f" aria-labelledby="p-f-t" aria-live="polite">1</output><button type="button" data-mehr aria-label="Ein Dachfenster mehr">{i("plus")}</button></div></div>
    <a class="knopf knopf--haupt" href="#anfrage" data-masse>Mit diesen Maßen anfragen</a>
  </div>
  <div class="planer__bild">
    <div class="planer__oben"><p class="planer__zahl" id="planer-e" role="status"><strong data-module>25</strong> Module, <strong data-kwp>11,0</strong> kWp</p>
      <fieldset class="tage"><legend class="nur-vorlesen">Sonnenlauf am</legend><div class="gleitet" data-gleitet>{tage}</div></fieldset></div>
    <svg data-zeichnung viewBox="0 0 960 660" role="img" aria-labelledby="planer-e"></svg>
    <p class="planer__sonne" data-sonnenzeit></p>
  </div>
  <p class="planer__klein klein">kWp ist die Leistung bei voller Sonne. Gerechnet mit Modulen von 1,76 × 1,13 m und 440 Watt (Beispielwert), 30 cm Rand und ohne Schatten von Bäumen oder Nachbarn. Beim Termin messen wir nach.</p>
</section>

<section class="sturm fenster" id="sturm" aria-labelledby="sturm-t" data-fenster="sturm" data-ton="dunkel">{bild("sturm", "Regen und Sturm am Haus. An der Ecke fehlen Ziegel.")}
  <div class="tafel sturm__tafel"><h2 id="sturm-t">Ziegel im Garten? Bleiben Sie unten.</h2>
    <ol class="hilfe">{hilfe}</ol>
    <div class="knoepfe"><a class="knopf knopf--haupt" href="{TEL}">{i("telefon")}Anrufen</a></div>
    <p class="klein">Droht etwas auf den Gehweg oder die Straße zu fallen? Dann rufen Sie zuerst die 112.</p>
  </div>
</section>

<section class="ablauf" id="ablauf" aria-labelledby="ablauf-t" data-ton="fest">
  {dachlinie}
  <svg class="ablauf__vogel" viewBox="0 0 100 62" aria-hidden="true"><use href="#vogel"/></svg>
  <h2 id="ablauf-t">Vom Anruf bis zum fertigen Dach</h2>
  <ol class="schritte">{ablauf}</ol>
</section>

<section class="fragen" id="fragen" aria-labelledby="fragen-t" data-ton="fest">
  <div class="fragen__links"><h2 id="fragen-t">Fragen, bevor das Gerüst steht</h2>
    <div class="fragen__chat"><p>Ihre Frage ist nicht dabei?</p><button class="knopf knopf--neben" type="button" data-berater-open>{i("chat")}Frage stellen</button></div>
    {geruest}</div>
  <div class="fragen__liste">{fragen}</div>
</section>

<section class="anfrage fenster" id="anfrage" aria-labelledby="anfrage-t" data-fenster="abend" data-ton="dunkel">{bild("anfrage", "Das Haus am Abend mit beleuchteten Fenstern.")}
  <div class="tafel anfrage__tafel" id="formular">
    <div class="anfrage__kopf"><div><h2 id="anfrage-t">Erzählen Sie uns von Ihrem Dach.</h2><p>Mit jeder Angabe geht im Haus ein Licht an.</p></div>{hauschen}</div>
    <form class="form" data-form data-empfaenger="{MAIL}" data-betreff="Anfrage Dach" data-danke="Alle Lichter sind an. Bitte schicken Sie die Nachricht jetzt noch in Ihrem E-&#8288;Mail-Programm ab. Es öffnet sich nichts? Dann rufen Sie uns bitte an." novalidate>
      <fieldset class="feld feld--breit"><legend>Worum geht es?</legend><div class="chips">{chips}</div></fieldset>
      {feld("name", "Name", "Ihr Name", "text", "name", "Bitte tragen Sie Ihren Namen ein.")}
      {feld("tel", "Telefon", "Telefon", "tel", "tel", "Bitte tragen Sie Ihre Telefonnummer ein.")}
      {feld("ort", "Ort", "Ort des Hauses", "text", "address-level2", "Bitte tragen Sie den Ort ein.", breit=" feld--breit")}
      <div class="feld feld--breit"><label for="f-text">Was ist Ihnen aufgefallen? <span class="leise">(wenn Sie mögen)</span></label><textarea id="f-text" name="Nachricht" rows="2"></textarea></div>
      <div class="form__ende"><button class="knopf knopf--haupt" type="submit">Termin anfragen</button><p class="klein">Ihr E-&#8288;Mail-Programm öffnet sich mit der fertigen Nachricht. Mehr dazu im <a href="datenschutz.html">Datenschutz</a>.</p></div>
      <div class="form__danke" role="status" data-danke></div>
    </form>
  </div>
</section>
</main>

<footer class="fuss" data-ton="nacht">
  <a href="#start" class="kopf__marke" aria-label="Amsel Dach &amp; Solar, zum Anfang der Seite">{LOGO}</a>
  <p>Amsel Dach &amp; Solar<br>{ADRESSE}</p>
  <p><a href="{TEL}">Anrufen</a><br><a href="mailto:{MAIL}">{MAIL}</a></p>
  <p>Büro: Mo–Fr 8–16 Uhr<br><span class="leise">(Beispielwert)</span></p>
  <nav aria-label="Rechtliches"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></nav>
  <p class="klein vorlage-hinweis">Vorlage von Bergmann AI. Name, Adresse, Bürozeiten und Zusagen sind Beispielwerte. Haus, Zimmer und Amsel sind am Computer gebaut und zeigen keine echte Baustelle.</p>
</footer>

<nav class="handyleiste" data-handyleiste aria-label="Kontakt"><a class="knopf knopf--neben" href="{TEL}">{i("telefon")}Anrufen</a><a class="knopf knopf--haupt" href="#anfrage">Termin anfragen</a></nav>

<script type="application/json" id="berater-daten">
{json.dumps(CHAT, ensure_ascii=False, indent=1)}
</script>
<script src="assets/js/main.js" defer></script>
<script src="assets/js/planer.js" defer></script>
<script src="assets/js/berater.js" defer></script>
<script type="module" src="assets/js/film.js"></script>
</body>
</html>
'''
vogel = logo_svg[logo_svg.index('<g '):logo_svg.index('</g>') + 4]; vogel = '<g>' + vogel.split('>', 1)[1]
html = html.replace('  <g id="logo">', f'  <symbol id="vogel" viewBox="0 0 100 62">{vogel}</symbol>\n  <g id="logo">')
open(ZIEL + '/index.html', 'w', encoding='utf-8').write(html); print('index.html', len(html.encode()) // 1024, 'KB')

# ---------------------------------------------------------------- Impressum und Datenschutz
def recht(datei, titel, inhalt):
    s = f'''<!doctype html>
<html lang="de" data-type="service">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{titel} – Amsel Dach &amp; Solar</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#f4efe7">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="lesen">
{SPRITE}
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="recht__kopf"><a class="kopf__marke" href="index.html" aria-label="Amsel Dach &amp; Solar, zur Startseite">{LOGO}</a><a class="textlink" href="index.html">Zur Startseite</a></header>
<main id="inhalt" class="recht">
<h1>{titel}</h1>
{inhalt}
</main>
<footer class="fuss">
  <a href="index.html" class="kopf__marke" aria-label="Amsel Dach &amp; Solar, zur Startseite">{LOGO}</a>
  <p>Amsel Dach &amp; Solar<br>{ADRESSE}</p>
  <nav aria-label="Rechtliches"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></nav>
  <p class="klein vorlage-hinweis">Vorlage von Bergmann AI. Name und Adresse sind Beispielwerte.</p>
</footer>
<nav class="handyleiste" aria-label="Kontakt"><a class="knopf knopf--neben" href="{TEL}">{i("telefon")}Anrufen</a><a class="knopf knopf--haupt" href="index.html#anfrage">Termin anfragen</a></nav>
</body>
</html>
'''
    open(ZIEL + '/' + datei, 'w', encoding='utf-8').write(s)
recht('impressum.html', 'Impressum', f'''<p><strong>Vorlage:</strong> Diese Seite mit den echten Angaben des Betriebs füllen.</p>
<h2>Angaben gemäß § 5 DDG</h2><p>Name des Betriebs<br>Straße und Hausnummer<br>PLZ Ort</p>
<h2>Kontakt</h2><p>Telefon: Nummer des Betriebs<br>E-Mail: {MAIL}</p>
<h2>Vertreten durch</h2><p>Vor- und Nachname</p>
<h2>Berufsbezeichnung und Kammer</h2><p>Zuständige Handwerkskammer, gesetzliche Berufsbezeichnung und der Staat, in dem sie verliehen wurde</p>
<h2>Registereintrag</h2><p>Falls vorhanden: Registergericht und Registernummer</p>
<h2>Umsatzsteuer-ID</h2><p>Falls vorhanden: Umsatzsteuer-Identifikationsnummer nach § 27 a UStG</p>
<h2>Bilder</h2><p>Haus, Zimmer und Amsel sind am Computer gebaut. Sie zeigen keine echte Baustelle und kein echtes Haus.</p>
<h2>Schrift und Technik</h2><p>Schrift „Familjen Grotesk“ (SIL Open Font License). 3D-Darstellung mit three.js (MIT-Lizenz).</p>''')
recht('datenschutz.html', 'Datenschutz', '''<p><strong>Vorlage:</strong> Den Text mit einem seriösen Generator oder einer Anwältin erstellen und hier einsetzen.</p>
<h2>Was diese Seite lädt</h2><p>Schrift, Bilder und die 3D-Szene liegen auf dem eigenen Server. Die Seite lädt nichts von fremden Servern, setzt keine Cookies und nutzt keine Statistik.</p>
<h2>Formular</h2><p>Das Formular schickt nichts an einen Server. Es öffnet Ihr E-Mail-Programm mit einer fertigen Nachricht. Erst wenn Sie diese absenden, erreichen uns Ihre Angaben. Wir nutzen sie nur, um Ihre Anfrage zu beantworten.</p>
<h2>Dachplaner</h2><p>Der Dachplaner rechnet nur in Ihrem Browser. Ihre Maße verlassen Ihr Gerät erst, wenn Sie sie mit einer Anfrage abschicken.</p>
<h2>Chat-Assistent</h2><p>Der Assistent antwortet mit festen Texten aus dieser Seite. Was Sie dort tippen, bleibt in Ihrem Browser und wird nicht gespeichert.</p>
<h2>Verantwortlich</h2><p>Name und Anschrift wie im Impressum</p>''')
