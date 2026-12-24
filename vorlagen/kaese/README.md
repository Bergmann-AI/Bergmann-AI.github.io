# Vorlage „Käseladen“

Startseite für Käseläden, Feinkost und Hofkäsereien, dazu Impressum und Datenschutz.
Fantasie-Marke „Laib und Lab“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | gestapelte Laibe im Vollbild |
| 2 | Reifezeit | Regler von 2 bis 36 Monaten, fünf Fotos von jung bis uralt, dazu Geschmack, Preis und was dazu passt |
| 3 | Theke | fünf Angebote neben Foto |
| 4 | Verkostung | drei Fakten vor Foto im Vollbild |
| 5 | Bestellen | Formular, das gewählte Stück wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platte bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Laib und Lab“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Rohmilch und Allergene kennzeichnen, Hinweis für Schwangere beibehalten. Reifestufen, Beschreibungen und Preise mit den eigenen Sorten abgleichen, dazu die Zahl der Sorten und den eigenen Keller. Auf dem Thekenfoto sind fremde Schilder zu lesen, bitte durch ein eigenes Foto ersetzen. Die Laibe bei der Reifezeit sind Beispielfotos, eigene Laibe fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `jung` | Geronimo Poppino | https://images.unsplash.com/photo-1607127368565-0fc09ac36028 |
| `mittel` | David Foodphototasty | https://images.unsplash.com/photo-1683314573422-649a3c6ad784 |
| `alt` | Alexander Maasch | https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d |
| `sehralt` | Andreas Conrad | https://images.unsplash.com/photo-1797679897729-73f89ecd3434 |
| `uralt` | Andreas Conrad | https://images.unsplash.com/photo-1797679897507-b306cdeba421 |
| `laibe` | Zoshua Colah | https://images.unsplash.com/photo-1788601988339-3741cdab6fe9 |
| `theke` | ANNIE HATUANH | https://images.unsplash.com/photo-1769611445730-dab5e9dfbd2e |
| `regal` | Filiz Elaerts | https://images.unsplash.com/photo-1786340716601-01497c49f2bf |

## Schriften

Patua One, Carlito, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
