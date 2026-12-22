# Vorlage „Autohaus“

Dunkle, edle Seite für einen Händler von Sportwagen und jungen Premium-Autos. Zwei Filme ohne Ton tragen die Seite.
Fantasie-Marke „Taktwerk Automobile“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.
Aufbau und Look folgen der Vorlage „Burger“, die Inhalte dem, was echte Autohäuser zeigen: Bestand, Probefahrt, Werkstatt, Ankauf, Termin.

**Ansehen:** über einen Server mit Range-Anfragen öffnen (GitHub Pages kann das). Der einfache
`python3 -m http.server` kann es nicht: Dann bleibt der Film zum Scrollen auf dem ersten Bild stehen.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg „Gebrauchte Sportwagen in Halle (Westf.)“ | Film „Aufbau“: Das Auto setzt sich auf dem Lichtring zusammen, zuerst der Motor. Es bleibt kurz fertig stehen, dann blendet der Film weich in den leeren Raum über und beginnt von vorn. Pause-Knopf oben rechts. |
| 2 | „Fahrzeuge im Ausstellungsraum“ | Reiter Sportwagen, Limousinen, Geländewagen. Jede Karte führt zum Formular und trägt das Auto dort ein. |
| 3 | „So läuft Ihre Probefahrt“ | Film „Rundgang“ folgt dem Scrollen: vom Heck an der Fahrerseite entlang bis ins Cockpit. Drei Takte: Ansehen, Einsteigen, Losfahren. |
| 4 | „Werkstatt im eigenen Haus“ | Vier Leistungen, Foto |
| 5 | „Auto verkaufen oder in Zahlung geben“ | Drei Schritte |
| 6 | „Fragen vor dem Kauf“ | Fünf Fragen zum Aufklappen |
| 7 | „Termin vereinbaren“ | Formular, Öffnungszeiten, Adresse, Anrufen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probefahrt“. Der Knopf „Frage stellen“ beantwortet feste Fragen (ohne KI, ohne fremden Dienst).
Bei „Bewegung reduzieren“ (Systemeinstellung) laufen keine Filme von selbst, es stehen Standbilder da. Der Film im Einstieg startet dann auf Knopfdruck.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Taktwerk“ ersetzen. Das Ring-Zeichen (`#marke`) gegen das Logo als SVG tauschen, ebenso `assets/img/favicon.svg`.
2. **Farbe:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **E-Mail:** `data-empfaenger` am `<main>` in `index.html` und die Adresse im Impressum. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an drei Stellen gleich halten: Liste im Block `#termin`, Antwort im Block `#berater-daten` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, `#termin`, Fußzeile, Chat-Antworten und den Link „Route planen“.
7. **Fahrzeuge:** im Abschnitt `#fahrzeuge`. Jede Karte braucht Foto, Name, Endpreis, Erstzulassung, Kilometer, Leistung und Getriebe. `data-fahrzeug` am Link gleich benennen, damit das Formular das richtige Auto einträgt. Wechselt der Bestand oft, die Karten aus der Fahrzeugbörse des Händlers füllen lassen.
8. **Zusagen bestätigen lassen:** Alles, was die Seite verspricht, muss der Betrieb so anbieten: Abholung und Anmeldung, Prüfer mitbringen, Räder einlagern, Hauptuntersuchung im Haus, Kostenvoranschlag vor der Arbeit, Preis mit Begründung beim Ankauf.
9. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
10. **Impressum und Datenschutz:** mit den echten Angaben füllen.
11. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht. Vorschaubild (1200 × 630) und Firmendaten (`AutoDealer`) erst mit echten Angaben ergänzen.

## Vor dem Start klären (keine Rechtsberatung)

- **Neuwagen:** Die Pflichtangaben zu Verbrauch, CO₂ und Energieklasse (Pkw-EnVKV) gelten für neue Pkw. Alle Beispiele hier sind Gebrauchte. Kommen Neuwagen dazu, fehlen diese Angaben.
- **Finanzierung:** Wer Kredite vermittelt, braucht in der Regel eine Erlaubnis nach § 34c GewO. Ohne sie die Frage zur Finanzierung, den Punkt im Formular und die Chat-Antwort löschen. Mit Raten oder Zinsen werben löst weitere Pflichtangaben aus.
- **Preise:** Endpreise mit Mehrwertsteuer. Bei Differenzbesteuerung (§ 25a UStG) darf keine Mehrwertsteuer ausgewiesen werden.
- **Automarken:** Namen und Fotos nur für Autos zeigen, die der Betrieb wirklich verkauft. Nicht wie ein Vertragshändler auftreten, wenn er keiner ist.

## Filme

| Datei | Herkunft | Wo |
|---|---|---|
| `aufbau-1920.mp4` | Film 1 „Aufbau“, 1920 × 1080, 5,4 Sekunden | Einstieg, Querformat |
| `aufbau-handy-1080.mp4` | Seedance-Film des Inhabers, Sekunde 0 bis 21, 1080 × 1170, 60 Bilder pro Sekunde, 8,7 Sekunden: zweieinhalbfaches Tempo ohne verschmolzene Bilder, am Ende ausrollend | Einstieg, Handy und Tablet hochkant |
| `rundgang-1920.mp4` | Film 2 „Rundgang“, jedes 4. Bild ein Schlüsselbild | Film zum Scrollen, Querformat |
| `rundgang-handy-1080.mp4` | derselbe Film, Sekunde 21 bis 29, vom Heck ins Cockpit, 1080 × 1380, mit Zwischenbildern fürs Scrollen | Film zum Scrollen, Handy und Tablet hochkant |

Alle Filme sind mit KI erzeugt: die Handy-Filme mit Seedance (vom Inhaber), die Querformat-Filme mit Cloudinary (Ordner `autohaus-film`).
Die Vorlage der Handy-Filme hat 720 × 1280 Pixel. Sie wurde Bild für Bild auf 1080 Pixel Breite hochgerechnet (waifu2x, Foto-Modell, Stufe 1), damit sie am Handy scharf wirkt.
In den Handy-Filmen sind Ferrari-Zeichen zu sehen (Heck, Lenkrad). Vor einem Einsatz beim Kunden klären oder ein eigenes Auto des Händlers zeigen.

**Filme tauschen:** dieselben Dateinamen, ohne Ton. Beispiel:

```bash
# Einstieg, quer und hochkant
ffmpeg -i neu.mp4 -an -vf scale=1920:1080 -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart aufbau-1920.mp4
ffmpeg -i neu.mp4 -an -vf "crop=iw:iw*1.0833,scale=1080:1170" -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart aufbau-handy-1080.mp4
# Film zum Scrollen: viele Schlüsselbilder, sonst ruckelt es beim Zurückscrollen
ffmpeg -i neu2.mp4 -an -vf scale=1920:1080 -c:v libx264 -crf 30 -preset slow -g 4 -bf 0 -pix_fmt yuv420p -movflags +faststart rundgang-1920.mp4
ffmpeg -i neu2.mp4 -an -vf "crop=iw:iw*1.2778,scale=1080:1380" -c:v libx264 -crf 27 -preset slow -g 4 -bf 0 -pix_fmt yuv420p -movflags +faststart rundgang-handy-1080.mp4
```

Danach die Standbilder ersetzen (`aufbau-start`, `aufbau-ende`, `aufbau-handy-start`, `aufbau-handy-ende`, `rundgang-start`, `rundgang-handy-start`): erstes und letztes Bild des Films.
Die Stellen, an denen die drei Takte wechseln, stehen in `assets/js/main.js` in `GRENZEN`.

## Fotos

Alle von Unsplash (Unsplash-Lizenz, Nennung nicht Pflicht). Kennzeichen und Händlerschilder sind neutral überdeckt. Die Namen der Fotografen fehlen noch: auf der Fotoseite nachsehen und nachtragen.

| Datei | Foto-Nummer |
|---|---|
| `porsche-911-gt3` | `1614162692292-7ac56d7f7f1e` |
| `mercedes-amg-gt-r` | `1618843479313-40f8afb4b4d8` |
| `audi-r8` | `1603584173870-7f23fdae1b7a` |
| `bmw-m5` | `1555215695-3004980ad54e` |
| `porsche-panamera` | `1503376780353-7e6692767b70` |
| `audi-rs-7` | `1616422285623-13ff0162193c` |
| `mercedes-g-63` | `1520031441872-265e4ff70366` |
| `range-rover-sport` | `1563720223185-11003d516935` |
| `jeep-grand-cherokee` | `1511527844068-006b95d162c2` |
| `werkstatt`, `werkstatt-quer` | `1619642751034-765dfdf7c58e` |
| `ankauf`, `ankauf-hoch` | `1526726538690-5cbf956ae2fd` |
| `fragen`, `fragen-quer` | `1611821064430-0d40291d0f0b` |

Fotos des Kunden: am besten alle Autos am selben Platz, bei gleichem Licht, schräg von vorn, Querformat. Alle Größen erzeugt `bilder.py machen` aus dem Skill website-bilder.

## Schrift

Archivo (SIL Open Font License), eine Datei für Überschriften und Text, selbst gehostet in `assets/fonts`.
