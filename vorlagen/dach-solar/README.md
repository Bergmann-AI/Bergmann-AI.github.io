# Vorlage „Dach & Solar“

Startseite für Dachdecker, die auch Solar machen, dazu Impressum und Datenschutz.
Fantasie-Marke „Amsel Dach & Solar“. Beim Scrollen läuft ein 3D-Film: Ein Dach entsteht, vom Morgen bis zum Abend. Reines HTML, CSS und JavaScript, kein Build-Schritt für die Seite, nichts lädt von fremden Servern.

Für diese Seite wurden keine Fotos und keine Videos gebraucht. Haus, Zimmer, Ziegel und Amsel sind ein eigenes 3D-Modell.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Der Name AMSEL steht im Morgennebel. Jeder Buchstabe ist ein Bauteil: Dachstuhl, Kaminblech, Fallrohr, Ziegel, Solarzellen |
| 2 | Dachstuhl | Beim Losscrollen fallen die Ziegel aus dem E. Das A wird zum ersten Balkenpaar, das Haus wächst aus dem Nebel |
| 3 | Schichten | Dämmung, Unterdeckbahn, Konterlatten, Dachlatten |
| 4 | Ziegel | Der erste Ziegel kommt aus dem E. Danach deckt sich das Dach, die Zahl zählt mit |
| 5 | Sonne | Die Solarmodule klappen auf. Um 12:34 Uhr blitzt die Sonne darin |
| 6 | Amsel | Sie landet auf dem Kamin, die Sonne geht unter |
| 7 | Feierabend | Im Haus geht ein Licht nach dem anderen an (Höhepunkt) |
| 8 | Leistungen | Das Haus zum Antippen: A-M-S-E-L, fünf Buchstaben, fünf Arbeiten |
| 9 | Dachplaner | Maße, Neigung und Richtung einstellen. Die Zeichnung zeigt Module, Leistung und Sonnenlauf |
| 10 | Nach dem Sturm | Fünf Schritte, wenn Ziegel im Garten liegen |
| 11 | Ablauf | Fünf Schritte entlang der Dachlinie |
| 12 | Fragen | Sieben Antworten, die erste ist aufgeklappt. Mit jeder weiteren wächst am Rechner links ein gezeichnetes Gerüst. „Frage stellen“ öffnet den Chat |
| 13 | Anfrage | Mit jeder Angabe geht im Haus ein Licht an (Ende) |

Am Rechner füllt jeder Abschnitt genau einen Bildschirm.

Der Film ist rund sieben Bildschirmhöhen lang. Eine kleine Sonnenuhr läuft mit, der Link „Film überspringen“ führt direkt zu den Leistungen. Beide treten kurz zurück, wenn das Dach dicht dahinter vorbeizieht, und enden mit dem Sonnenuntergang.

Dazu kommt der Chat-Assistent unten rechts. Er antwortet mit festen Texten aus der Seite. Am Handy ist er nur während des Films zu sehen, danach würde er Text verdecken. Dort öffnet ihn der Knopf bei den Fragen.
Am Handy steht unten die Leiste „Anrufen“ und „Termin anfragen“. Im ersten Bild liegen die beiden Knöpfe ohne Fläche auf dem Nebel. Der Film hat dort einen eigenen Hochformat-Ausschnitt. Auf fast quadratischen Bildschirmen (Tablet quer, aufgeklappte Falt-Handys) zeigt die Kamera von selbst mehr in der Breite. Der Name steht in zwei Zeilen. Beim Losscrollen versinken S, E und L im Nebel, damit sie nicht über die Überschrift laufen.

**Schalter hinter der Adresse:** `?statisch` zeigt alles als normale Seite mit Bildern (für Screenshots), `?effekt` erzwingt den Film im Test-Browser. In der Browser-Konsole springt `__film.setze(4.6)` an eine Stelle des Films.
Bei „Bewegung reduzieren“, im Datensparmodus, in sehr alten Browsern und ohne 3D-Technik kommt automatisch die Fassung mit Bildern. Ist ein Gerät zu langsam für den Film, wird zuerst die 3D-Szene gröber gezeichnet, im Notfall übernimmt auch dort die Fassung mit Bildern.

## Für einen Kunden anpassen

1. **Texte:** stehen alle in `_werkzeuge/seite.py`. Nach einer Änderung `python3 _werkzeuge/seite.py` ausführen, dann sind `index.html`, `impressum.html` und `datenschutz.html` neu. Nicht direkt in den HTML-Dateien ändern, sonst gehen die Änderungen beim nächsten Lauf verloren.
2. **Name und Logo:** in `_werkzeuge/seite.py` ersetzen, dazu `_werkzeuge/logo.svg` und `assets/img/favicon.svg`. Der Schriftzug aus Bauteilen gehört zum 3D-Modell und ist die größte Arbeit bei einem neuen Kunden (siehe unten). Am besten passen kurze Namen mit vier bis sechs Buchstaben. Die fünf Leistungen fangen mit den Buchstaben des Namens an, auch das muss neu geschrieben werden.
3. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Knöpfe) und `--link` (Textlinks). Die Farbe der Ziegel steht in `assets/js/stoffe.js`.
4. **Telefon, E-Mail, Ort, Adresse:** stehen ganz oben in `_werkzeuge/seite.py` (`TEL`, `MAIL`, `ORT`, `ADRESSE`) und gelten dann für Seite, Chat und Rechtstexte. Die Nummer in internationaler Form schreiben, ohne Leerzeichen und ohne die 0 der Vorwahl: `tel:+495203…`. In Überschrift, Titel und Filmtext steht der Ort im Satz, dort von Hand ändern.
5. **Formular:** Es öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
6. **Chat:** Fragen und Antworten stehen in `_werkzeuge/seite.py` im Block `CHAT`. Mit einer eigenen n8n-Adresse in `endpoint` antwortet eine KI, dann gelten automatisch die Texte mit `_ki`.
7. **Dachplaner:** rechnet mit einem Modul von 1,76 × 1,13 m und 440 Watt. Das ist ein Beispielwert. Das Modul des Kunden oben in `assets/js/planer.js` und im Kleingedruckten unter der Zeichnung eintragen. Für einen anderen Ort dort auch `ORT` ändern (Breiten- und Längengrad), danach richtet sich der Sonnenlauf.
8. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht. Impressum und Datenschutz vorher mit den echten Angaben füllen und das Element `vorlage-hinweis` löschen.

## Das muss der Kunde liefern oder bestätigen

**Angaben:** Name, Adresse, Telefon, Bürozeiten (Mo–Fr 8–16 Uhr ist ein Beispiel), Orte, in denen er arbeitet.

**Zusagen, die auf der Seite stehen.** Jede bleibt nur, wenn sie stimmt:

- Nach dem Sturm deckt er die offene Stelle ab und schreibt den Schaden für die Versicherung auf.
- Im Angebot steht jede Arbeit einzeln mit Preis, auch was noch warten kann.
- Morgens wird nur so viel geöffnet, wie abends wieder dicht ist.
- Zur Übergabe gibt es Fotos von den verdeckten Stellen.
- Er deckt in Ton und in Beton, baut Dachfenster ein und erneuert Bleche am Kamin.
- Den Anschluss ans Stromnetz macht ein Elektrobetrieb.

**Was die Seite noch braucht:** ein echtes Foto vom Inhaber mit Namen und zwei bis drei Fotos von eigenen Dächern. Beides ist mit Absicht nicht erfunden. Ein guter Platz ist zwischen „Ablauf“ und „Fragen“.

**Fachliche Antworten vor dem Start prüfen lassen:** Dämmpflicht beim Neudecken (mehr als ein Zehntel der Fläche), Genehmigung für Solar, Versicherung ab Windstärke 8. Stand der Recherche: Dezember 2026. Das ist keine Rechtsberatung.

## 3D-Modell und Bilder neu bauen

Nur nötig, wenn sich Name, Haus oder Bilder ändern. Es braucht Python mit `bpy` (Blender als Python-Paket), `numpy`, `scipy`, `Pillow` und das Programm `gltfpack`. Für die Standbilder zusätzlich Node mit Playwright.

| Datei in `_werkzeuge` | Macht |
|---|---|
| `teile.py`, `helfer.py` | alle Bauteile: Balken, Dämmung, Latten, Ziegel, Fenster, Module, Buchstaben, Amsel |
| `haus.py` | setzt das Haus zusammen und rechnet weiche Schatten und Zimmerlicht |
| `innen.py` | Zimmer hinter den Fenstern |
| `texturen.py` | Oberflächen für Holz, Klinker und Ton |
| `packen.py` | macht aus den Lichtdaten die kleinen Bilddateien in `assets/3d` |
| `standbilder.cjs` | nimmt alle Standbilder aus der 3D-Szene auf |
| `bilder.py` | speichert sie in Web-Größen in `assets/img` |
| `seite.py` | setzt die drei HTML-Seiten zusammen |

| Datei in `assets/js` | Macht |
|---|---|
| `drehbuch.js` | was wann zu sehen ist: Uhrzeit, Nebel, Licht und Kamerapunkte, getrennt für Quer- und Hochformat |
| `szene.js`, `stoffe.js` | die 3D-Szene und ihre Oberflächen |
| `film.js` | verbindet Scrollen, Szene und Texte, regelt die Schärfe nach dem Tempo des Geräts |
| `planer.js` | Dachplaner mit Zeichnung und Sonnenlauf |
| `main.js`, `berater.js` | Menü, Formular, Chat |

**Nur einen Buchstaben oder ein Bauteil ändern:** `python -I haus.py teil <arbeitsordner> buchstabe_m,sparren` baut nur die genannten Teile neu. Das gebackene Licht der übrigen Teile bleibt dabei gültig. Danach `gltfpack -cc -kn -km -kv -vp 16 -vtf -vn 10` und die Standbilder neu laufen lassen.

**Standbilder am besten mit `xvfb-run -a` aufnehmen** (steht oben in `standbilder.cjs`). Ohne das kann der eingebaute Software-Grafiktreiber einzelne falsche Pünktchen ins Bild setzen. Auf echten Geräten gibt es sie nicht.

**Zwei kleine Tricks im ersten Bild**, damit man sie nicht für Fehler hält: Die Sonne ist dort gedreht, damit sie sich in den Solarzellen des L spiegelt (`dreh`). Und die hinteren Balken des A liegen im Schatten des ersten, sonst flimmert es (`tiefe`). Beides klingt ab, sobald der Film losgeht.

**Damit es am Handy flüssig läuft:** Die Dachziegel gibt es fein und einfach. Am Handy kommen die feinen nur in den Nahaufnahmen (unter 9 Metern Abstand), Schatten werfen immer die einfachen. Was sicher verdeckt ist, wird gar nicht gezeichnet, zum Beispiel die Dämmung unter der Schalung. Wer die Kamera verschiebt, prüft danach, ob diese Regeln in `szene.js` noch passen.

**Kamera oder Uhrzeit geändert?** Danach den Film in Ruhe durchscrollen, am Rechner, am Tablet und am Handy: Sonne, Dach und Kamin sollen hinter keiner Überschrift vorbeiziehen. Die Zeiten der Texte stehen in `film.js` bei `ZEIT`.

**Flimmert eine schmale Kante?** Meist ist es das feine Oberflächenrelief. `{ fein: 0 }` beim Bauteil in `szene.js` schaltet es dort ab, so wie beim Rahmen der Solarmodule.

**Das erste Bild** liegt in acht Seitenverhältnissen vor (`start-a` bis `start-w`). So deckt es sich mit der 3D-Szene, und man sieht den Wechsel nicht. Wie weit oben die Buchstaben stehen, regelt `--fuss` in `style.css`. Standbild und 3D-Szene lesen denselben Wert. Am Handy rückt der Name so weit nach oben, dass die Überschrift darunter frei bleibt, auch wenn die Adressleiste zu sehen ist. Wird die Überschrift länger, dort nachrechnen.

Die Dachneigung im Modell ist 52 Grad. Das ist der Breitengrad von Werther. Deshalb steht die Sonne am 20. März mittags genau senkrecht auf dem Dach. Bei einem anderen Ort Uhrzeit und Text in der Szene „Sonne“ anpassen.

## Schrift und Bibliotheken

Familjen Grotesk (SIL Open Font License), selbst gehostet in `assets/fonts`. three.js (MIT-Lizenz) in `assets/3d`, Lizenztext liegt daneben. Symbole: Lucide, ISC-Lizenz.
