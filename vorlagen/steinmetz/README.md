# Vorlage „Steinmetz und Steinbildhauer“

Startseite für Steinmetzbetriebe, dazu Impressum und Datenschutz.
Fantasie-Marke „Steinmetz Quaderbau“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | roher Sandstein im Vollbild: eine Fläche wird glatt, dann wird die Überschrift Buchstabe für Buchstabe eingehauen |
| 2 | Inschrift ansehen | eigener Name in vier Steinen und drei Schriften, mit Preis je Zeichen |
| 3 | Grabmale | ruhiger Ablauf in vier Schritten |
| 4 | Haus und Garten | Natursteinmauer im Vollbild mit Preisen |
| 5 | Anfrage | Formular, die Inschrift ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Gespräch anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Steinmetz Quaderbau“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Buchstabe, Material- und Stundenpreise, Dauer. Die glatten Steinflächen sind aus einem Foto gerechnet: für den Kunden echte Fotos seiner Steinmuster einsetzen. „Anna Behrens“ ist erfunden.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `roh` | Charlie Wollborg | https://images.unsplash.com/photo-1645031052644-ecbe5b5d2d16 |
| `glatt` | Charlie Wollborg | https://images.unsplash.com/photo-1645031052644-ecbe5b5d2d16 |
| `gruen` | Charlie Wollborg | https://images.unsplash.com/photo-1645031052644-ecbe5b5d2d16 |
| `hell` | Charlie Wollborg | https://images.unsplash.com/photo-1645031052644-ecbe5b5d2d16 |
| `basalt` | Charlie Wollborg | https://images.unsplash.com/photo-1645031052644-ecbe5b5d2d16 |
| `mauer` | Iván Tejero | https://images.unsplash.com/photo-1571681080959-728311fe47e0 |

## Schriften

Cinzel, Spectral, Spectral Kursiv, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
