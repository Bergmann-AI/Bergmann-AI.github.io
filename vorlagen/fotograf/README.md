# Vorlage „Hochzeitsfotografie“

Startseite für eine Hochzeitsfotografie, dazu Impressum und Datenschutz.
Fantasie-Marke „Zweite Reihe Hochzeitsfotografie“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Tanzfläche mit Blitz, Foto im Vollbild |
| 2 | Bilder | Kontaktbogen: Bilder rot einkreisen, daraus wird eine Vorliebe |
| 3 | Preis | von wann bis wann, Ablauf des Tages, Preis nach Stunden |
| 4 | Das bekommen Sie | Leistungen von vorher bis Album |
| 5 | Fragen | fünf Antworten zum Aufklappen |
| 6 | Anfrage | Foto links, Formular rechts |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Zweite Reihe Hochzeitsfotografie“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Fotos unbedingt durch eigene ersetzen: Wer Hochzeiten fotografiert, darf hier keine fremden Bilder zeigen. Für eigene Bilder braucht es die Erlaubnis der abgebildeten Personen. Außerdem Preise, Lieferzeiten, Vertretung bei Krankheit und Nutzungsrechte.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Wesley Tingey | https://images.unsplash.com/photo-1714972383523-7c636d2f0e9b |
| `tanz` | Jon Carruthers | https://images.unsplash.com/photo-1741502516040-0980c5d9938c |
| `ruecken` | Tom The Photographer | https://images.unsplash.com/photo-1524055117800-683336a51803 |
| `wiese` | Raúl Escobar | https://images.unsplash.com/photo-1646342170518-c0fa021f2286 |
| `tuer` | Taylor Gray | https://images.unsplash.com/photo-1647296020395-6393d3b293fa |
| `strauss` | Pablo Lancaster Jones | https://images.unsplash.com/photo-1745270104092-9372a1a84df6 |
| `spalier` | Leonardo Miranda | https://images.unsplash.com/photo-1583939411023-14783179e581 |
| `umarmt` | Everton Vila | https://images.unsplash.com/photo-1505428215601-90f0007b9e83 |
| `zelt` | Kari Bjorn Photography | https://images.unsplash.com/photo-1708569176813-746f00614012 |
| `flasche` | Omar Lopez | https://images.unsplash.com/photo-1541020230467-e33e4f96f7fc |
| `licht` | Jeppe Mønster | https://images.unsplash.com/photo-1639330693395-0944b5bef0c7 |
| `baender` | Omar Lopez | https://images.unsplash.com/photo-1601912871040-ca405a9008c5 |

## Schriften

Abril Fatface, Wix Madefor Text, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
