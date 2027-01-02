# Vorlage „Uhrenmarke“

Website für eine Uhrenmarke mit Film, der beim Scrollen rückwärts läuft, und einer Uhr zum Drehen in 3D. Nachgebaut nach einem Referenzvideo, ohne dessen Markennamen, Texte und Bilder: eigene Uhr, eigener Name (Bergmann AI, wie bei der Parfum-Vorlage), erfundene Stadt statt eines echten Wahrzeichens.
Reines HTML, CSS und JavaScript, dazu three.js lokal im Ordner. Kein Build-Schritt.

**Stand 30.12.2026:** Das Gerüst ist fertig und bedienbar. Bilder und Film sind noch Platzhalter mit einer Holzfigur. Die echten Bilder (ChatGPT) und Clips (Grok) kommen an ihren Platz, siehe unten.

**Ansehen:** Ordner über einen lokalen Server öffnen, z. B. `python3 -m http.server` in `vorlagen/uhrenmarke`, dann `http://localhost:8000`. Per Doppelklick lädt die 3D-Uhr nicht, weil der Browser Module nur über einen Server lädt.
Zusätze an der Adresse: `?statisch` zeigt die Seite ohne Film und Bewegung, `?effekt` zeigt beides auch im Test-Browser, `?debug` gibt `window.__film` und `window.__uhr` frei.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert | Bilder und Clips |
|---|---|---|---|
| 1 | Einstieg und Film | Mann mit Uhr halb unter Wasser. Beim Scrollen taucht er in Blasen ab, der Sturz läuft rückwärts, er steht trocken am Beckenrand, schaut auf die Uhr, die Kamera fährt ans Handgelenk. Am Regler wird aus Abend Nacht | Bild 1 bis 4, Clip 1 bis 4 |
| 2 | Drei Zifferblätter, eine Uhr | drei Uhren, Preise als Beispiel markiert | eigenes 3D-Modell |
| 3 | Stellen Sie Ihre Uhr zusammen | 3D-Uhr drehen, von der Seite, von hinten, zerlegt mit Uhrwerk. Zifferblatt, Durchmesser und Gravur wählen, die Gravur steht sofort auf der Rückseite | Bild 5, Clip 5 als Hintergrund |
| 4 | 38 oder 42 mm? | eigener Handgelenk-Umfang am Regler, die Uhr liegt im richtigen Verhältnis auf dem Arm | Bild 6 |
| 5 | Fragen Sie Ihre Uhr an | Auswahl als Liste und Formular. Kein echter Verkauf | Bild 5 |

Dazu: Uhrenberatung (fester Chat ohne KI, derselbe Baustein wie bei Parfum), Impressum, Datenschutz.

## Bilder und Clips einbauen

1. Datei mit dem festen Namen in `_werkzeuge/medien/echt/` legen (png, jpg, webp oder mp4, mov).
2. `python3 _werkzeuge/medien/einbauen.py` ausführen. Braucht ffmpeg, numpy und Pillow mit AVIF.

Das Werkzeug macht alle Größen, schneidet den Film zusammen, dreht Clip 2 um, schreibt Alt-Texte und den Hinweis am Bild und warnt, wenn ein Clip nicht zu seinem Startbild passt. Was fehlt, bleibt Platzhalter: Es geht auch Bild für Bild.

| Datei | Platz | Hochformat fürs Handy |
|---|---|---|
| `1-start` | erster Bildschirm | `1-start-hoch` |
| `2-beckenrand` | nach dem Sturz | `2-beckenrand-hoch` |
| `3-handgelenk-abend`, `4-handgelenk-nacht` | Handgelenk, gleicher Ausschnitt | `…-hoch` |
| `5-kulisse` | Hintergrund der 3D-Uhr und der Anfrage | `5-kulisse-hoch` |
| `6-arm-leer` | Größen-Check | – |
| `clip-1-untertauchen` (5 s im Film) | startet von Bild 1, endet in Blasen | `…-hoch` |
| `clip-2-sturz` (5 s, läuft rückwärts) | startet von Bild 2, endet in Blasen | `…-hoch` |
| `clip-3-blick-zur-uhr` (5 s) | startet von Bild 2, endet nah am Handgelenk | `…-hoch` |
| `clip-4-handgelenk` (4 s) | startet von Bild 4 (Nacht) oder Bild 3, das Werkzeug erkennt es | `…-hoch` |
| `clip-5-kulisse` | Schleife hinter der 3D-Uhr | `…-hoch` |

Fehlt ein Hochformat, wird das Querformat zugeschnitten.
Feinheiten stehen in `_werkzeuge/medien/schnitt.json`, zum Beispiel `{"clip-1-untertauchen": {"von": 0.4, "bis": 7.2, "dauer": 5}, "6-arm-leer": {"mitte": 0.46, "oben": 0.3, "unten": 0.7}}`. `mx_hoch` (0 links, 1 rechts) verschiebt den Hochformat-Schnitt.
Die Prompts stehen in `_werkzeuge/prompts/prompts.py`, `python seite.py ordner/` baut daraus eine Seite mit Kopier-Knöpfen.

## Für einen neuen Kunden anpassen

1. **Name und Zeichen:** „Bergmann AI“ in allen drei HTML-Dateien ersetzen, dazu die Symbole `i-zeichen` und `i-wort` oben in den Dateien und die Schrift auf Zifferblatt und Rückseite (`uhr.py`, `uhr3d.js`).
2. **Farben und Schriften:** nur im `:root`-Block oben in `assets/css/style.css`. Farben des 3D-Zifferblatts: `BLATT` in `assets/js/uhr3d.js`.
3. **Uhren, Namen, Preise:** an den Karten der Kollektion in `index.html` (`data-uhr`, `data-name`, `data-farbe`, `data-preis`).
4. **Beispielwerte, die der Kunde liefern muss:** Preise (1.290 €), Werk, Gangreserve, Wasserdichte, Glas, Maße, Gewicht, ob die Gravur etwas kostet, Lieferzeit, Rückgabe bei Gravur. Nichts davon ist belegt.
5. **Echte Uhr:** Das 3D-Modell ist eine eigene, erfundene Uhr. Ein echter Hersteller liefert sein CAD-Modell (STEP oder glTF) und Fotos, dann wird beides ersetzt.
6. **Anfrage:** `data-mail` und `data-endpoint` am Formular in `index.html`. Ohne Endpunkt öffnet sich das E-Mail-Programm, mit Endpunkt (z. B. n8n-Webhook) gehen die Daten als JSON dorthin.
7. **Fragen im Chat:** im Block `berater-daten` unten in `index.html`.

## Eigenes 3D-Modell der Uhr

Alles entsteht aus Code, 1 Einheit = 1 mm. Braucht Python mit Blender als Modul: `pip install bpy numpy pillow shapely`.

- `_werkzeuge/blender/uhr.py`: die Uhr. `python uhr.py --blick vorne --blatt petrol --out uhr.png` (Blicke: `vorne`, `schraeg`, `seite`, `nah`, `oben`).
- `_werkzeuge/blender/uhrenbilder.py`: macht aus den Renders die Bilder der Seite.
- `_werkzeuge/blender/web.py`: 3D-Datei für den Browser. Danach `gltfpack -i uhr-roh.glb -o uhr.glb -cc -kn -km -vpf` und nach `assets/3d/`.
- `_werkzeuge/blender/three-buendel.js`: Eintrag für das gebündelte three.js (r170), `npx esbuild three-buendel.js --bundle --format=esm --minify`.
- `_werkzeuge/blender/platzhalter.py`: die Platzhalter-Bilder und -Clips mit der Holzfigur.

## Lizenzen

Schriften Marcellus und Commissioner (Seite) und Cinzel (Schriftzug, Zifferblatt): SIL Open Font License, Texte in `assets/fonts` und `_werkzeuge/blender`. three.js: MIT, `assets/3d/three-LICENSE.txt`.
