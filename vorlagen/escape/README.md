# Vorlage „Escape Room“

Startseite für Escape Rooms und Live-Rätsel, dazu Impressum und Datenschutz.
Fantasie-Marke „Escape Room Letzte Minute“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | dunkler Raum mit Kerzen im Vollbild |
| 2 | Das Schloss | UV-Lampe zeigt vier versteckte Zahlen, Zahlenschloss mit Rädern geht auf |
| 3 | Räume | zwei Räume als halbe Bildschirme |
| 4 | Preise | Anzahl antippen, Preis pro Person und gesamt |
| 5 | Buchen | Formular, der gewählte Raum wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Raum buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Escape Room Letzte Minute“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Räume, Preise, Alter, Stornofrist, Zeiten, Codewort an der Kasse. Fluchtwege und Notöffnung müssen zum Betrieb passen. Bilder sind Stimmungsfotos: durch Fotos der echten Räume ersetzen, ohne Lösungen zu zeigen. Code steht in script.js (CODE).
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `raum` | Zh haris | https://images.unsplash.com/photo-1751676450441-9a95878fa2a7 |
| `schluessel` | Jason D | https://images.unsplash.com/photo-1553386323-60698d6f7325 |
| `brief` | Yen Vu | https://images.unsplash.com/photo-1769794370990-614f765fa360 |
| `rechner` | Zh haris | https://images.unsplash.com/photo-1751676450441-9a95878fa2a7 |

## Schriften

Stick No Bills, Titillium Web, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
