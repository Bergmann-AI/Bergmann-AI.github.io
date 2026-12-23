# Vorlage „Hofladen“

Startseite für Hofladen, Gemüsebau und Direktvermarkter, dazu Impressum und Datenschutz.
Fantasie-Marke „Hofladen Krautwerk“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Regal im Vollbild, 18 Kisten im Foto lassen sich antippen und landen im Korb |
| 2 | Saison | Monat schieben, die Namen der reifen Sorten wachsen |
| 3 | Gemüsekiste | drei Größen vor Gemüse im Vollbild |
| 4 | Bestellung | Formular, die Auswahl aus dem Regal ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Kiste bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Hofladen Krautwerk“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Sorten, Preise, Liefertag, Zeiten. Der Saisonkalender (data-frisch, data-lager in index.html) sind übliche Monate in Deutschland, bitte an den eigenen Anbau anpassen. Beim neuen Regalfoto die Lage der Kisten (left, top, width, height) neu setzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `regal` | mk. s | https://images.unsplash.com/photo-1632776350300-11016768b521 |
| `tisch` | Markus Spiske | https://images.unsplash.com/photo-1575218823251-f9d243b6f720 |
| `stand` | Peter Wendt | https://images.unsplash.com/photo-1471193945509-9ad0617afabf |

## Schriften

Corben, Sen, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
