# Vorlage „Hochzeitslocation“

Startseite für Hochzeitslocations und Festsäle, dazu Impressum und Datenschutz.
Fantasie-Marke „Festscheune Zwölf Linden“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | gedeckte Tafel in der Scheune im Vollbild |
| 2 | Tische stellen | Gäste und Tischform wählen, je Form ein Foto, Zahl der Tische und Preis rechnen mit |
| 3 | Pakete | fünf Preise neben Foto |
| 4 | Der Tag | Ablauf vor Foto im Vollbild |
| 5 | Termin prüfen | Formular, Gäste und Tische werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin prüfen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Festscheune Zwölf Linden“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Saalmaße, zugelassene Personenzahl, Rettungswege, Sperrzeit und Preise. Die Tischpläne sind Beispiele und ersetzen keinen genehmigten Bestuhlungsplan. Die Fotos zeigen fremde Häuser und werden durch eigene ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `s_rund` | Mathis Payet Descombes | https://images.unsplash.com/photo-1763553113391-a659bee36e06 |
| `s_lang` | Brittney Weng | https://images.unsplash.com/photo-1795492340379-78a296cafdc1 |
| `s_u` | Jose Marroquin | https://images.unsplash.com/photo-1767070806645-b0d595fa2c6a |
| `scheune` | Jonathan Borba | https://images.unsplash.com/photo-1780337092772-d85ad9dc562c |
| `tafel` | Wedding Dreamz | https://images.unsplash.com/photo-1665607437981-973dcd6a22bb |
| `gruen` | Jonathan Borba | https://images.unsplash.com/photo-1769812344099-8e52466aea8e |

## Schriften

Bellefair, Didact Gothic, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
