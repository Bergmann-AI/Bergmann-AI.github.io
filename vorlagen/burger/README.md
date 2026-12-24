# Vorlage „Burger“

Dunkle, edle Seite für ein Burger-Restaurant, aufgebaut wie eine Werbung. Drei Videos ohne Ton tragen die Seite.
Fantasie-Marke „Glut“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

**Ansehen:** über einen Server mit Range-Anfragen öffnen (GitHub Pages kann das). Der einfache
`python3 -m http.server` kann es nicht: Dann bleibt das Scroll-Video im zweiten Abschnitt auf dem ersten Bild stehen.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg „Smash-Burger mit Kruste.“ | Video „Aufbau“ im Vollbild: Der Burger wird geschichtet, bleibt kurz fertig stehen, blendet über Schwarz und beginnt von vorn. Pause-Knopf unten rechts. |
| 2 | „So entsteht die Kruste“ | Video „Smash“ läuft mit dem Scrollen: Kugel, flach gedrückt, Kruste. Drei Takte „Rund. Flach. Knusprig.“ |
| 3 | „Alles, was auf den Burger gehört.“ | Standbild aus dem Aufbau-Video, die vier Schichten erklärt |
| 4 | Speisekarte | Reiter „Burger“ und „Menüs“, zu jedem Gericht ein echtes Foto |
| 5 | „Hunger auf Burger?“ | Video „Schnitt“ läuft einmal ab, wenn es im Bild ist. Bestellen, Anrufen, Öffnungszeiten, Adresse |

Am Handy steht unten immer die Leiste „Anrufen“ und „Burger bestellen“.
Bei „Bewegung reduzieren“ (Systemeinstellung) laufen keine Videos, es stehen Standbilder da.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Glut“ ersetzen (Logo `marke__wort`, `<title>`, Beschreibung, Fußzeile). Logo als SVG an die Stelle von `marke__wort` setzen, wenn der Kunde eins hat. `assets/img/favicon.svg` ersetzen.
2. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
3. **Bestellen:** `https://bestellen.example/glut` durch den echten Bestell-Link ersetzen (Lieferdienst, eigener Shop). Gibt es keinen, den Button „Online bestellen“ löschen.
4. **Öffnungszeiten:** an zwei Stellen gleich halten:
   - in `index.html` im Block `#besuch` (Liste) und im Einstieg (`data-heute`, Text ohne JavaScript),
   - in `assets/js/main.js` oben in `ZEITEN` (0 = Sonntag, `null` = Ruhetag). Daraus rechnet die Seite „Heute geöffnet bis …“ und markiert den heutigen Tag.
5. **Adresse:** Straße und Ortsteil in Einstieg, `#besuch` und Fußzeile. Den Link „Route planen“ auf die echte Adresse setzen.
6. **Gerichte und Preise:** in `index.html` im Abschnitt `#karte`. Preise immer als Endpreis mit Mehrwertsteuer. Vegetarisch oder vegan mit `etikett` markieren.
7. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis` (bei den Preisen und in der Fußzeile).
8. **Impressum und Datenschutz:** mit den echten Angaben füllen. Kommt ein Dienst dazu (Karte, Chat, Bestell-Widget), die Datenschutzerklärung anpassen.
9. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos der Speisekarte

Jedes Gericht hat ein Feld `gericht__foto` mit `data-foto="…"`. Darin steht ein echtes Foto von Unsplash (Unsplash-Lizenz) als Beispiel.
Für einen Kunden kommen dort seine eigenen Fotos hinein. Die Zutaten in der Karte passen zu dem, was auf dem jeweiligen Foto zu sehen ist.
Die Namen: `double-cheese`, `classic`, `triple-smash`, `bacon-bbq`, `trueffel`, `halloumi`,
`menue-classic`, `menue-double`, `menue-zu-zweit`, `menue-kinder`.

Fotos: Manu Ros, Giorgi Iremadze, Emma Miller, Mike, Jonathan Borba, Joanna und weitere über Unsplash.

So kommt ein eigenes Foto hinein:

```bash
python3 -I <website-bilder>/scripts/bilder.py machen foto.jpg --slot karte --name double-cheese \
  --ziel vorlagen/burger/assets/img/karte --format 4:3 --alt "Double Cheese mit zwei Patties und Cheddar"
```

Den gedruckten `<picture>`-Baustein (Pfade auf `assets/img/karte/…` kürzen) in das Feld setzen und den alten Baustein ersetzen.
Das Bild füllt das Feld von selbst. Am Handy zeigt die Seite es quadratisch, darum das Gericht mittig fotografieren.
Am besten alle Fotos vor demselben dunklen Grund und mit demselben Licht wie die Videos.

## Videos

| Datei | Herkunft | Wo |
|---|---|---|
| `aufbau-1920.mp4`, `aufbau-1920-av1.mp4` | Video 1 (Burger wird geschichtet), 1920 × 1080 | Einstieg, Bildschirme ab 601 px |
| `aufbau-hoch-768.mp4`, `aufbau-hoch-768-av1.mp4` | derselbe Film, hochkant geschnitten | Einstieg am Handy |
| `smash-1920.mp4` | Video 2 (Fleisch wird flach gedrückt), jedes 2. Bild ein Schlüsselbild | Scroll-Video ab 601 px |
| `smash-quadrat-720.mp4` | derselbe Film, quadratisch | Scroll-Video am Handy |
| `schnitt-1280.mp4` | Video 3 (Burger wird aufgeschnitten), 1280 × 720 | Abschluss |

Alle ohne Tonspur. Die Standbilder (`aufbau-start`, `aufbau-ende`, `smash-start`, `schnitt-start`, `schnitt-ende`, `schichten`)
sind Bilder aus diesen Videos und stehen da, bis das Video läuft. Neue Videos des Kunden: dieselben Dateinamen, ohne Ton,
H.264 mit `-movflags +faststart`. Das Scroll-Video braucht viele Schlüsselbilder (`-g 2 -bf 0`), sonst ruckelt es beim Zurückscrollen.

**Bildschärfe:** Die Videos sind 1080p (Video 3 nur 720p). Auf großen Bildschirmen mit doppelter Pixeldichte wirken sie leicht weich.
Mit Originalen in 4K wird die Seite schärfer.

## Schriften

Big Shoulders Display (Überschriften) und Archivo (Text), beide unter SIL Open Font License, selbst gehostet in `assets/fonts`.
