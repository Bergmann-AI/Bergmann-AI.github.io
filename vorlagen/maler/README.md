# Vorlage „Malerbetrieb“

Startseite für einen Malerbetrieb, dazu Impressum und Datenschutz.
Fantasie-Marke „Deckkraft Malerbetrieb“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | zwei Personen streichen eine Wand, Foto im Vollbild |
| 2 | Farbe | echtes Wandfoto, das sich in der gewählten Farbe streicht; Buttons und Formular ziehen mit |
| 3 | Leistungen | drei Fotos im Wechsel |
| 4 | Ablauf | Wohnzimmer im Vollbild, wer was macht |
| 5 | Preise | Zimmermaße eingeben, Preisrahmen |
| 6 | Angebot | Anfrage auf der gewählten Farbe |

Am Handy steht unten immer die Leiste „Anrufen“ und „Angebot anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Deckkraft Malerbetrieb“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Quadratmeter (value der drei Zustände und Hauptzeile), Leistungen, Aussage zu Gerüst und Werkstatt, kostenlose Besichtigung, Farbnamen. Beim Foto mit der Rolle wurde die Wandfläche entfärbt, damit die Auswahl funktioniert (die Maske dazu steckt als `--wand-maske` am Ende von `assets/css/style.css`).
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Quilia | https://images.unsplash.com/photo-1511822148790-e7b58ba14c72 |
| `wand` | Andrew Itaga | https://images.unsplash.com/photo-1693985120993-e9b203ce7631 |
| `spachtel` | Sasun Bughdaryan | https://images.unsplash.com/photo-1768839725085-829e6ac7ac26 |
| `fassade` | Ravigopal Kesari | https://images.unsplash.com/photo-1745665777586-09381ba528d6 |
| `pinsel` | Gabriella Clare Marino | https://images.unsplash.com/photo-1605201470550-f107ba6fdad3 |
| `raum` | Kara Eads | https://images.unsplash.com/photo-1554995207-c18c203602cb |

## Schriften

Hubot Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
