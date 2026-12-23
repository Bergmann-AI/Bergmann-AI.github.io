# Vorlage „Ofenbau und Kamine“

Startseite für Ofenbau, Kaminöfen und Ofentausch, dazu Impressum und Datenschutz.
Fantasie-Marke „Glutnest Ofenbau“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | kalter Kamin im Vollbild, ein Streichholz zündet ihn an, das Licht flackert, Knopf zum Ausmachen |
| 2 | Alter Ofen | Baujahr vom Typenschild einstellen: darf er noch brennen? |
| 3 | Ofengröße | Raum und Dämmung ergeben Kilowatt und Holz je Stunde |
| 4 | Öfen | drei Wege mit Ab-Preis |
| 5 | Anheizen | vier Schritte im Vollbild |
| 6 | Anfrage | Formular, Baujahr und Raum sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Aufmaß anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Glutnest Ofenbau“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Aufmaßkosten. Fristen und Grenzwerte (1. BImSchV §§ 4, 25, 26 und Anlage 4) vor dem Onlinegang mit dem Schornsteinfeger abgleichen, auch örtliche Verbrennungsverbote. Faustwerte für Kilowatt ersetzen keine Heizlastberechnung. Am Hero-Foto ist die Marke „Woodwarm“ lesbar.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `kalt` | Matt Seymour | https://images.unsplash.com/photo-1605357625516-575fec3e086b |
| `warm` | Matt Seymour | https://images.unsplash.com/photo-1605357625516-575fec3e086b |
| `hell` | Matt Seymour | https://images.unsplash.com/photo-1605357625516-575fec3e086b |
| `stube` | Clay Banks | https://images.unsplash.com/photo-1697807713050-b0e7d00956a2 |
| `einsatz` | Vidar Nordli-Mathisen | https://images.unsplash.com/photo-1583851421267-2cc007fd2f97 |
| `ecke` | Seiya Maeda | https://images.unsplash.com/photo-1678274909137-ae0677d24a9b |
| `glut` | EJ Strat | https://images.unsplash.com/photo-1604346516870-46c31271d403 |

## Schriften

Alfa Slab One, Bitter, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
