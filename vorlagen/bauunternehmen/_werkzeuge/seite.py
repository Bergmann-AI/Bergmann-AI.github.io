"""Setzt index.html aus Bausteinen zusammen (Strichzeichnungen werden gerechnet).  python3 seite.py"""
import math, os
HIER = os.path.dirname(os.path.abspath(__file__))
def symbol(n):
    q = open(HIER+'/../../geruest/index.html', encoding='utf-8').read(); a = q.index(f'<symbol id="{n}"'); return q[a:q.index('</symbol>', a)+9]
# Kran als Strichzeichnung
def kran():
    d = []; L = lambda *p: d.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x, y in p)); mx, b, top, unten, f = 250, 15, 210, 1000, 30
    L((mx-b, top), (mx-b, unten)); L((mx+b, top), (mx+b, unten)); y = top; s = 1
    while y < unten: L((mx-b*s, y), (mx+b*s, y+f)); L((mx-b, y), (mx+b, y)); y += f; s = -s
    x0, x1, yu, yo = mx+b, 900, 196, 172; L((mx-170, yu), (x1, yu)); L((mx-150, yo+4), (x1-22, yo), (x1, yu)); x = x0
    while x < x1-24: L((x, yu), (x+13, yo), (x+26, yu)); x += 26
    x = mx-b
    while x > mx-150: L((x, yu), (x-13, yo+4), (x-26, yu)); x -= 26
    L((mx-b, top), (mx-b, yu), (mx, 60), (mx+b, yu), (mx+b, top)); L((mx-9, 120), (mx+9, 120)); L((mx-12, 150), (mx+12, 150)); L((mx, 60), (640, yo)); L((mx, 60), (430, yo)); L((mx, 60), (mx-140, yo+4))
    L((mx-168, yu), (mx-168, yu+58), (mx-110, yu+58), (mx-110, yu)); L((mx-139, yu), (mx-139, yu+58)); L((mx+b, 212), (mx+b+34, 212), (mx+b+38, 252), (mx+b, 252)); return ''.join(d)
def traeger(x, y, b, h, tw, tf, r):   # I-Querschnitt mit Ausrundung
    m = x+b/2; return (f'M{x} {y}H{x+b}V{y+tf}H{m+tw/2+r}A{r} {r} 0 0 0 {m+tw/2} {y+tf+r}V{y+h-tf-r}A{r} {r} 0 0 0 {m+tw/2+r} {y+h-tf}H{x+b}V{y+h}H{x}V{y+h-tf}H{m-tw/2-r}A{r} {r} 0 0 0 {m-tw/2} {y+h-tf-r}V{y+tf+r}A{r} {r} 0 0 0 {m-tw/2-r} {y+tf}H{x}Z')
I_FORM = 'M0 0H20V6.4H14.2A1.9 1.9 0 0 0 13.4 8.3V21.7A1.9 1.9 0 0 0 14.2 23.6H20V30H0V23.6H5.8A1.9 1.9 0 0 0 6.6 21.7V8.3A1.9 1.9 0 0 0 5.8 6.4H0Z'
LOGO = '<span class="logo" aria-hidden="true">KRAN<svg viewBox="0 0 20 30"><path d="%s"/></svg>CH</span>' % I_FORM
traeger_bild = f'''<svg class="mass" viewBox="0 -14 320 232" role="img" aria-label="Zeichnung eines Stahlträgers HEB 300: 300 Millimeter hoch, 300 Millimeter breit"><path class="mass__koerper" d="{traeger(60, 34, 176, 176, 7, 11.5, 15)}"/><g class="mass__linie"><path d="M60 22V8M236 22V8M60 14H236M248 34H264M248 210H264M257 34V210"/><path d="M56 18l8-8M232 18l8-8M253 38l8-8M253 214l8-8"/></g><text x="148" y="9" text-anchor="middle" class="mass__zahl">300</text><text x="272" y="127" class="mass__zahl">300</text></svg>'''
karten = [('stahl', 'Stahlbau', 'Hallen, Treppen und Balkone. Wir schweißen die Teile vor und setzen sie mit dem Kran.', f'<path d="{traeger(20, 14, 62, 62, 4, 6, 6)}"/><path d="M112 14h120M112 24h120M112 66h120M112 76h120M112 24v42M232 24v42M112 66l24-42 24 42 24-42 24 42 24-42"/>'),
          ('beton', 'Betonbau', 'Fundamente, Decken und Wände. Wir schalen, bewehren und betonieren selbst.', '<path d="M12 76h226M12 58h226M12 58v18M238 58v18"/><path d="M24 67h202" stroke-dasharray="1 9" stroke-linecap="round" stroke-width="4"/><path d="M52 58V16h16v42M182 58V16h16v42M40 16h170"/><path d="M57 16v42M63 16v42M187 16v42M193 16v42"/>'),
          ('tief', 'Tiefbau', 'Baugruben, Kanäle und Leitungen. Wir heben aus, verlegen und verfüllen.', '<path d="M8 18h62l26 58h64l26-58h56"/><circle cx="128" cy="58" r="15"/><circle cx="128" cy="58" r="10"/><path d="M20 28l10 0M38 36l12 0M204 28h12M190 40h12M224 40h10"/>')]
karten_html = ''.join(f'<li class="karte karte--{k}"><svg viewBox="0 0 250 90" aria-hidden="true">{z}</svg><h3>{t}</h3><p>{s}</p></li>' for k, t, s, z in karten)
wort = lambda w, c='': f'<span class="{c}">{w}</span>'
I = f'<svg viewBox="0 0 20 30"><path d="{I_FORM}"/></svg>'
band_worte = I.join([wort('Stahlbau'), wort('Betonbau', 'hohl'), wort('Tiefbau'), wort('Rohbau', 'hohl'), wort('Hallenbau')])
pfeil = '<svg class="i" aria-hidden="true"><use href="#i-pfeil"/></svg>'
sprite = ''.join('  '+symbol(n)+'\n' for n in ('i-haken', 'i-menue', 'i-schliessen', 'i-telefon'))
def bild(n, w, h, alt, klasse='', lazy=True, hoch=True):
    q = f'<source media="(max-aspect-ratio: 4/5)" srcset="assets/img/film/{n}-hoch.webp">' if hoch else ''
    return f'<picture class="{klasse}">{q}<img src="assets/img/film/{n}.webp" width="{w}" height="{h}" alt="{alt}"{" loading=lazy" if lazy else ""} decoding="async"></picture>'
feld = lambda i, n, l, t, ac, leer, mehr='': f'''<div class="feld"><label for="f-{i}">{l} <span class="pflicht">(nötig)</span></label><div class="feld__zeile"><input id="f-{i}" name="{n}" type="{t}" autocomplete="{ac}"{mehr} required data-pruefen data-leer="{leer}" aria-describedby="e-{i}"><svg class="i feld__haken" aria-hidden="true"><use href="#i-haken"/></svg></div><p class="fehler" id="e-{i}" aria-live="polite"></p></div>'''
html = f'''<!doctype html>
<html lang="de" data-type="service">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Bauunternehmen Versmold: Rohbau und Stahlbau – Kranich</title>
  <meta name="description" content="Kranich baut in Versmold und Umgebung: Rohbau, Stahlbau und Tiefbau mit eigenen Leuten und eigenen Maschinen. Projekt online anfragen.">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#e9eef2">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="assets/fonts/archivo-latin-wdth-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/style.css">
  <script>
    /* Vor dem ersten Zeichnen entscheiden: Film mit 3D (film-an) oder ruhige Fassung mit Bildern. So springt nichts. */
    (function () {{
      var d = document.documentElement, q = location.search, zwang = /[?&]effekt\\b/.test(q);
      d.classList.add('js');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('rm');
      if ((navigator.webdriver && !zwang) || /[?&]statisch\\b/.test(q)) d.classList.add('statisch');
      if (d.classList.contains('rm') || d.classList.contains('statisch') || (navigator.connection && navigator.connection.saveData)) return;
      try {{ var g = document.createElement('canvas').getContext('webgl2', {{ failIfMajorPerformanceCaveat: !zwang }}); if (g) {{ d.classList.add('film-an'); var v = g.getExtension('WEBGL_lose_context'); if (v) v.loseContext(); }} }} catch (e) {{}}
    }})();
  </script>
</head>
<body>
<!--
  VORLAGE "Bauunternehmen" (Bergmann AI). Fantasie-Marke "Kranich Bauunternehmung".
  Name, Zahlen, Zeiten und Adresse sind Beispielwerte. Anpassen für einen Kunden: README.md.
  Diese Datei wird von _werkzeuge/seite.py zusammengesetzt, darf aber auch direkt geändert werden.
-->
<svg class="sprite" aria-hidden="true" focusable="false">
  <symbol id="i-pfeil" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></symbol>
{sprite}</svg>
<a class="skip" href="#fuhrpark">Animation überspringen</a>

<div class="auftakt" data-auftakt aria-hidden="true"><div class="auftakt__seil">{LOGO}</div><p class="auftakt__stand"><span data-stand>0</span> %</p><span class="auftakt__balken"><i data-balken></i></span></div>

<header class="kopf" data-kopf data-ton="hell">
  <a class="kopf__marke" href="#start" aria-label="Kranich Bauunternehmung, zum Anfang der Seite">{LOGO}</a>
  <nav class="nav" aria-label="Hauptnavigation"><ul><li><a href="#leistungen">Leistungen</a></li><li><a href="#projekt">Projekt</a></li><li><a href="#fuhrpark">Fuhrpark</a></li><li><a href="#ablauf">Ablauf</a></li></ul></nav>
  <a class="knopf knopf--kopf" href="#anfrage">Projekt anfragen<span class="punkt">{pfeil}</span></a>
  <button class="menue-knopf" type="button" aria-label="Menü öffnen" aria-haspopup="dialog" aria-controls="menue" aria-expanded="false" data-menue-auf><svg class="i" aria-hidden="true"><use href="#i-menue"/></svg></button>
</header>
<dialog class="menue" id="menue" aria-label="Menü" data-menue>
  <div class="menue__kopf">{LOGO}<button class="menue-knopf" type="button" aria-label="Menü schließen" data-menue-zu><svg class="i" aria-hidden="true"><use href="#i-schliessen"/></svg></button></div>
  <nav aria-label="Menü"><ul><li><a href="#leistungen">Leistungen</a></li><li><a href="#projekt">Projekt</a></li><li><a href="#fuhrpark">Fuhrpark</a></li><li><a href="#ablauf">Ablauf</a></li><li><a href="#anfrage">Projekt anfragen</a></li></ul></nav>
</dialog>

<main id="inhalt">
<!-- ============ FILM: eine feste Bühne, der Rest folgt dem Scrollen (assets/js/film.js) ============ -->
<div class="film" id="start" data-film>
  <div class="buehne" data-buehne>
    <div class="skyline" data-skyline aria-hidden="true"></div>
    <canvas class="leinwand" data-leinwand data-big-scene aria-hidden="true"></canvas>

    <section class="szene s-start" data-szene="start">
      <picture class="ersatz ersatz--start"><source media="(max-aspect-ratio: 4/5)" srcset="assets/img/start-hoch.webp"><img src="assets/img/start.webp" width="1920" height="1080" alt="Ein oranger Kran hebt einen dunklen Container. Er bildet das I im Namen Kranich." fetchpriority="high"></picture>
      <div class="s-start__text">
        <h1>Bauunternehmen in Versmold für Rohbau, Stahlbau und Tiefbau</h1>
        <div class="knoepfe"><a class="knopf knopf--haupt" href="#anfrage">Projekt anfragen<span class="punkt">{pfeil}</span></a><a class="knopf knopf--text" href="#fuhrpark" data-ueberspringen>Animation überspringen</a></div>
      </div>
    </section>

    <section class="szene s-band" id="leistungen" data-szene="band" aria-labelledby="leistungen-t">
      <picture class="ersatz ersatz--lkw"><img src="assets/img/lkw-seite.webp" width="1920" height="760" alt="LKW von Kranich mit Container in der Seitenansicht" loading="lazy" decoding="async"></picture>
      <div class="band" data-band><div class="band__zug" data-zug>
        <div class="band__teil band__aussage"><h2 id="leistungen-t">Vom Aushub bis zum Dach baut ein Team.</h2>{traeger_bild}<p>Tiefbau, Betonbau und Stahlbau kommen bei uns aus einer Hand. Sie haben einen Bauleiter als Ansprechpartner, vom ersten Termin bis zur Übergabe.</p></div>
        <ul class="band__teil karten">{karten_html}</ul>
        <div class="band__teil band__zahlen"><h2>Das steht hinter Kranich.</h2><dl class="werte"><div><dt>Leute im Team</dt><dd data-zahl="38">38</dd></div><div><dt>eigene Maschinen</dt><dd data-zahl="17">17</dd></div><div><dt>Bauleiter je Projekt</dt><dd>1</dd></div></dl><p class="klein">Beispielwerte</p></div>
        <div class="band__teil band__frage"><h2>Was sollen wir für Sie bauen?</h2><a class="knopf knopf--haupt" href="#anfrage">Projekt anfragen<span class="punkt">{pfeil}</span></a></div>
      </div><div class="worte" data-worte aria-hidden="true">{band_worte}</div></div>
    </section>

    <section class="szene s-haus" id="projekt" data-szene="haus" aria-labelledby="projekt-t">
      {bild('haus', 2048, 1153, 'Wohnhaus mit acht Etagen am Abend, in vielen Fenstern brennt Licht', 'ersatz ersatz--voll')}
      <div class="s-haus__text"><h2 id="projekt-t">Vom leeren Platz zum Haus mit 8 Etagen</h2><p>Erst wächst der Rohbau, Etage für Etage. Dann kommt die Fassade. Zuletzt geht das Licht an.</p></div>
      <div class="s-haus__stand"><p class="tag"><span>Tag</span> <b data-tag>540</b></p><ol class="stufen"><li class="ist-da" data-stufe>Platz räumen</li><li class="ist-da" data-stufe>Rohbau</li><li class="ist-da" data-stufe>Fassade</li><li class="ist-da" data-stufe>Übergabe</li></ol><p class="klein">Beispiel für einen Bauablauf</p></div>
      <p class="ki">Bilder mit KI erstellt</p>
    </section>

    <section class="szene s-zimmer" data-szene="zimmer" aria-labelledby="zimmer-t">
      {bild('zimmer', 1920, 1081, 'Fertiges, helles Wohnzimmer mit Küche, Holzboden und großen Fenstern', 'ersatz ersatz--voll')}
      <div class="tafel"><h2 id="zimmer-t">Fertig ist es, wenn Sie einziehen können.</h2><p>Zur Übergabe gehen wir jeden Raum mit Ihnen durch. Was noch fehlt, steht mit Termin im Protokoll.</p></div>
      <p class="ki">Bild mit KI erstellt</p>
    </section>

    <section class="szene s-plakat" data-szene="plakat" aria-labelledby="plakat-t">
      <div class="plakat__grund" data-grund><div class="plakat__haus" aria-hidden="true"></div></div>
      <div class="plakat__orange" data-orange aria-hidden="true"></div>
      <div class="plakat__text" data-plakattext><h2 id="plakat-t">Wir bewegen <span>Tonnen.</span></h2><dl class="werte werte--klein"><div><dt>Einsatzgewicht</dt><dd>18 t</dd></div><div><dt>Schaufel</dt><dd>3,2 m³</dd></div><div><dt>Hubhöhe</dt><dd>4,1 m</dd></div></dl><p class="klein">Beispielwerte für einen Radlader</p></div>
      <img class="lader" data-lader src="assets/img/lader-1600.webp" srcset="assets/img/lader-900.webp 900w, assets/img/lader-1600.webp 1600w, assets/img/lader-2000.webp 2000w" sizes="(max-aspect-ratio: 4/5) 118vw, 66vw" width="2000" height="1000" alt="Oranger Radlader mit angehobener, voller Schaufel" loading="lazy" decoding="async">
    </section>
  </div>
</div>

<!-- ============ NORMALE SEITE ============ -->
<section class="fuhrpark" id="fuhrpark" aria-labelledby="fuhrpark-t">
  <div class="fuhrpark__kopf"><h2 class="plakatschrift" id="fuhrpark-t">Nichts gemietet. <span>Alles eigen.</span></h2><p>LKW, Kran und Radlader gehören uns. Darum hängt Ihr Termin nicht an einem Verleiher.</p></div>
  <div class="fuhrpark__bild"><img src="assets/img/lkw-1600.webp" srcset="assets/img/lkw-900.webp 900w, assets/img/lkw-1600.webp 1600w, assets/img/lkw-2200.webp 2200w" sizes="(max-width: 760px) 118vw, 78vw" width="2200" height="1188" alt="Dunkler Sattelzug mit Container, orange Streifen und dem Schriftzug Kranich" loading="lazy" decoding="async"></div>
  <dl class="fuhrpark__werte" data-zeigen><div><dt>LKW</dt><dd>6</dd></div><div><dt>Krane</dt><dd>2</dd></div><div><dt>Bagger und Lader</dt><dd>9</dd></div><div><dt>Leute, die sie fahren</dt><dd class="orange">14</dd></div></dl>
  <p class="klein fuhrpark__hinweis">Beispielwerte</p>
</section>

<section class="ablauf" id="ablauf" aria-labelledby="ablauf-t">
  <div class="ablauf__gross"><p class="riese"><span class="riese__zahl">214</span> <span class="riese__text">Bauten haben wir übergeben <span class="klein">(Beispielwert)</span></span></p></div>
  <div class="ablauf__rest"><h2 id="ablauf-t">So kommt Ihrer dazu.</h2>
  <ol class="schritte"><li data-zeigen><h3>Termin vor Ort</h3><p>Wir sehen uns Grundstück oder Gebäude an und klären, was Sie brauchen.</p></li><li data-zeigen><h3>Angebot</h3><p>Sie bekommen jede Leistung einzeln mit Preis.</p></li><li data-zeigen><h3>Bauzeitplan</h3><p>Darin steht, welches Gewerk wann kommt.</p></li><li data-zeigen><h3>Bau</h3><p>Ihr Bauleiter meldet sich mit Fotos vom Stand.</p></li><li data-zeigen><h3>Übergabe</h3><p>Wir gehen alles gemeinsam durch und schreiben ein Protokoll.</p></li></ol></div>
</section>

<section class="gewerke" id="gewerke" aria-label="Betonbau und Stahlbau" data-gewerke>
  <div class="gewerke__fest"><div class="gewerke__zug" data-gewerkezug>
    <article class="tafelbild tafelbild--beton"><h2 class="plakatschrift">Beton<wbr>bau</h2><div class="duo" aria-hidden="true"></div><div class="tafelbild__info"><p>Wir betonieren vor Ort, von der Bodenplatte bis zur letzten Decke.</p><ul><li>Bodenplatten und Fundamente</li><li>Decken und Wände</li><li>Treppen und Keller</li></ul></div></article>
    <article class="tafelbild tafelbild--stahl"><svg class="kranlinie" viewBox="70 40 850 960" preserveAspectRatio="xMinYMin meet" aria-hidden="true"><path d="{kran()}"/></svg><div class="tafelbild__traeger" aria-hidden="true"><span class="seil"></span>{traeger_bild.replace('role="img" aria-label="Zeichnung eines Stahlträgers HEB 300: 300 Millimeter hoch, 300 Millimeter breit"', '')}</div><div class="tafelbild__info"><h2 class="plakatschrift">Stahl<wbr>bau</h2><p>Wir fertigen die Teile vor. Auf der Baustelle setzt sie der Kran.</p><ul><li>Hallen und Dächer</li><li>Balkone und Treppen</li><li>Träger für Umbauten</li></ul></div></article>
  </div></div>
</section>

<section class="ruf" id="anfrage" aria-labelledby="ruf-t">
  <div class="ruf__oben"><h2 class="plakatschrift" id="ruf-t">Was bauen wir für Sie?</h2><div class="ruf__haken"><img src="assets/img/haken.webp" width="560" height="1100" alt="" loading="lazy" decoding="async"><a class="schild" href="#formular">Projekt anfragen<span class="punkt">{pfeil}</span></a></div></div>
  <div class="ruf__unten" id="formular">
    <div class="ruf__daten"><h3>Schreiben Sie uns kurz, worum es geht.</h3><p>Danach rufen wir Sie an und machen einen Termin vor Ort aus.</p><p class="daten"><a href="tel:+490000000000">Anrufen</a><br><a href="mailto:bau@kranich.example">bau@kranich.example</a></p><p class="daten">Büro: Mo–Do 7–16 Uhr, Fr 7–13 Uhr<br>Ravensberger Straße, Versmold</p></div>
    <form class="form" data-form data-empfaenger="bau@kranich.example" data-betreff="Projektanfrage" data-danke="Ihre Anfrage ist fertig. Bitte jetzt im E-Mail-Programm absenden." novalidate>
      <fieldset class="feld feld--breit"><legend>Was möchten Sie bauen?</legend><div class="chips">{''.join(f'<label class="chip"><input type="radio" name="Vorhaben" value="{v}"{" checked" if i == 0 else ""}><span>{v}</span></label>' for i, v in enumerate(['Neubau', 'Anbau', 'Halle', 'Tiefbau', 'Etwas anderes']))}</div></fieldset>
      {feld('ort', 'Ort', 'Ort der Baustelle', 'text', 'address-level2', 'Bitte tragen Sie den Ort ein.')}
      {feld('name', 'Name', 'Name', 'text', 'name', 'Bitte tragen Sie Ihren Namen ein.')}
      {feld('tel', 'Telefon', 'Telefon', 'tel', 'tel', 'Bitte tragen Sie Ihre Telefonnummer ein.')}
      {feld('mail', 'E-Mail', 'E-Mail', 'email', 'email', 'Bitte tragen Sie Ihre E-Mail-Adresse ein.', ' inputmode="email"')}
      <div class="feld feld--breit"><label for="f-text">Worum geht es?</label><textarea id="f-text" name="Nachricht" rows="3"></textarea></div>
      <div class="form__ende"><button class="knopf knopf--haupt" type="submit">Projekt anfragen<span class="punkt">{pfeil}</span></button><p class="form__hinweis">Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht. Mehr dazu im <a href="datenschutz.html">Datenschutz</a>.</p></div><div class="form__danke" role="status" data-danke></div>
    </form>
  </div>
</section>
</main>

<footer class="fuss">
  <a href="#start" class="kopf__marke" aria-label="Kranich Bauunternehmung, zum Anfang der Seite">{LOGO}</a>
  <p>Kranich Bauunternehmung, Ravensberger Straße, Versmold</p>
  <nav aria-label="Rechtliches"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></nav>
  <p class="klein vorlage-hinweis">Vorlage von Bergmann AI. Name, Zahlen, Bürozeiten und Adresse sind Beispielwerte. Haus und Zimmer sind mit KI erstellt, Kran, LKW und Radlader am Computer gebaut.</p>
</footer>

<div class="handyleiste" data-handyleiste><a class="knopf knopf--neben" href="tel:+490000000000"><svg class="i" aria-hidden="true"><use href="#i-telefon"/></svg>Anrufen</a><a class="knopf knopf--haupt" href="#anfrage">Projekt anfragen</a></div>

<script src="assets/js/main.js" defer></script>
<script type="module" src="assets/js/film.js"></script>
</body>
</html>
'''
open(HIER+'/../index.html', 'w', encoding='utf-8').write(html); print(len(html)//1024, 'KB')
# ---------------------------------------------------------------- Impressum und Datenschutz
def recht(datei, titel, inhalt):
    s = f'''<!doctype html>
<html lang="de" data-type="service">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{titel} – Kranich Bauunternehmung</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#e9eef2">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="recht__kopf"><a class="kopf__marke" href="index.html" aria-label="Kranich Bauunternehmung, zur Startseite">{LOGO}</a><a class="knopf knopf--text" href="index.html">Zur Startseite</a></header>
<main id="inhalt" class="recht">
<h1>{titel}</h1>
{inhalt}
</main>
<footer class="fuss">
  <a href="index.html" class="kopf__marke" aria-label="Kranich Bauunternehmung, zur Startseite">{LOGO}</a>
  <p>Kranich Bauunternehmung, Ravensberger Straße, Versmold</p>
  <nav aria-label="Rechtliches"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></nav>
  <p class="klein vorlage-hinweis">Vorlage von Bergmann AI. Name, Zahlen, Bürozeiten und Adresse sind Beispielwerte.</p>
</footer>
</body>
</html>
'''
    open(HIER+'/../'+datei, 'w', encoding='utf-8').write(s)
recht('impressum.html', 'Impressum', '''<p class="vorlage-hinweis"><strong>Vorlage:</strong> Diese Seite mit den echten Angaben des Betriebs füllen.</p>
<h2>Angaben gemäß § 5 DDG</h2><p>Name des Betriebs<br>Straße und Hausnummer<br>PLZ Ort</p>
<h2>Kontakt</h2><p>Telefon: Nummer des Betriebs<br>E-Mail: bau@kranich.example</p>
<h2>Vertreten durch</h2><p>Vor- und Nachname</p>
<h2>Registereintrag</h2><p>Falls vorhanden: Registergericht und Registernummer</p>
<h2>Umsatzsteuer-ID</h2><p>Falls vorhanden: Umsatzsteuer-Identifikationsnummer nach § 27 a UStG</p>
<h2>Bilder</h2><p>Haus, Baustelle und Zimmer sind mit KI erstellt. Kran, LKW und Radlader sind am Computer gebaut. Sie zeigen keine echten Bauten oder Fahrzeuge.</p>''')
recht('datenschutz.html', 'Datenschutz', '''<p class="vorlage-hinweis"><strong>Vorlage:</strong> Den Text mit einem seriösen Generator oder einer Anwältin erstellen und hier einsetzen.</p>
<h2>Was diese Seite lädt</h2><p>Schriften, Bilder und die 3D-Animation liegen auf dem eigenen Server. Die Seite lädt nichts von fremden Servern, setzt keine Cookies und nutzt keine Statistik.</p>
<h2>Formular</h2><p>Das Formular schickt nichts an einen Server. Es öffnet Ihr E-Mail-Programm mit einer fertigen Nachricht. Erst wenn Sie diese absenden, erreichen uns Ihre Angaben. Wir nutzen sie nur, um Ihre Anfrage zu beantworten.</p>
<h2>Verantwortlich</h2><p>Name und Anschrift wie im Impressum</p>''')
