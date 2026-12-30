# Vorlage „Bauunternehmen“

Startseite für Bauunternehmen (Rohbau, Stahlbau, Tiefbau), dazu Impressum und Datenschutz.
Fantasie-Marke „Kranich Bauunternehmung“. Beim Scrollen läuft ein 3D-Film. Reines HTML, CSS und JavaScript, kein Build-Schritt für die Seite, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Ein Kran hält das „I“ des Firmennamens als Container am Haken |
| 2 | Leistungen | Der Container landet auf dem LKW. Der LKW fährt, darunter ziehen Karten, Zahlen und die Frage nach dem Projekt vorbei |
| 3 | Projekt | Die Kamera fliegt durch den Container auf die Baustelle. Das Haus wächst Etage für Etage |
| 4 | Übergabe | Flug durch das Fenster in die fertige Wohnung |
| 5 | Fuhrpark | Radlader auf Orange, danach LKW und Zahlen |
| 6 | Ablauf | Große Zahl, fünf Schritte |
| 7 | Gewerke | Betonbau und Stahlbau schieben sich seitlich durch |
| 8 | Anfrage | Kranhaken mit Schild, Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Projekt anfragen“, und die Szenen haben einen eigenen Hochformat-Ausschnitt.

**Schalter hinter der Adresse:** `?statisch` zeigt alles als normale Seite ohne Film (für Screenshots), `?effekt` erzwingt den Film im Test-Browser, `?debug` öffnet `window.__film.setze(u)` zum Anspringen einer Stelle.
Bei „Bewegung reduzieren“ (Systemeinstellung) und ohne WebGL (3D-Technik im Browser) kommt automatisch die normale Seite.

## Für einen Kunden anpassen

1. **Texte:** stehen alle in `_werkzeuge/seite.py`. Nach einer Änderung `python3 _werkzeuge/seite.py` ausführen, dann sind `index.html`, `impressum.html` und `datenschutz.html` neu. Nicht direkt in den HTML-Dateien ändern, sonst gehen die Änderungen beim nächsten Lauf verloren.
2. **Name und Logo:** in `_werkzeuge/seite.py` ersetzen, dazu `assets/img/favicon.svg`. Der Name steht auch auf den 3D-Teilen (Schriftzug, Container, LKW, Radlader). Dafür das Modell neu bauen, siehe unten.
3. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons, Flächen) und `--link` (Textlinks). Das Orange von Kran und LKW steckt im 3D-Modell.
4. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
5. **Formular:** `bau@kranich.example` überall durch die echte E-Mail-Adresse ersetzen (auch `data-empfaenger` am `<form>`). Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
6. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Leute, Maschinen, LKW, Krane, Bagger, übergebene Bauten, Daten des Radladers, Bautage, Bürozeiten, Adresse und Ort. Auch die Aussage „Nichts gemietet. Alles eigen.“ darf nur stehen bleiben, wenn sie stimmt.
7. **Bilder:** Haus und Zimmer sind KI-Bilder und tragen einen kleinen Hinweis. Eigene fertige Bauten eines Kunden nie mit KI erfinden, sondern echte Fotos nehmen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis` und die Zeilen „Beispielwerte“.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## 3D-Modell und Bilder neu bauen

Nur nötig, wenn sich Name, Farbe oder Bilder ändern. Es braucht Python mit `bpy` (Blender als Python-Paket), `numpy`, `scipy`, `Pillow` und das Programm `gltfpack`.

| Datei in `_werkzeuge` | Macht |
|---|---|
| `modell.py` | baut Kran, Schriftzug, Container und LKW |
| `beschriftung.py` | zeichnet die Aufschriften für Container und LKW |
| `backen.py` | rechnet Licht und Schatten fest ins Modell |
| `bilder.py` | macht aus den Hausbildern die Ebenen für die Szene, quer und hoch |
| `radlader.py`, `lkw_bild.py` | rechnen Radlader, LKW und Haken als Bild |
| `seitenbilder.py` | stellt diese Bilder frei und speichert sie in Web-Größen |

Der Ablauf des Films steht in `assets/js/film.js` (Texte, Zeitpunkte) und `assets/js/szene.js` (Kamera, 3D). Die Kamerapunkte sind dort Listen, getrennt für Quer- und Hochformat.

## Bilder

| Dateien | Herkunft |
|---|---|
| `assets/img/film/haus`, `platz`, `rohbau`, `kran`, `zimmer` | KI-Bilder (ChatGPT), nachgeschärft |
| `assets/img/film/k01` bis `k13` | Einzelbilder aus einem KI-Video (Grok), nachgeschärft |
| Kran, LKW, Container, Radlader, Haken, `start.webp` | eigenes 3D-Modell |

## Schriften und Bibliotheken

Archivo (SIL Open Font License), selbst gehostet in `assets/fonts`. three.js (MIT-Lizenz) in `assets/3d`, Lizenztext liegt daneben. Symbole: Lucide, ISC-Lizenz.
