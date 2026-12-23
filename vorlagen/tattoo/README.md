# Vorlage „Tattoostudio“

Startseite für ein Tattoostudio, dazu Impressum und Datenschutz.
Fantasie-Marke „Schwarzgrund“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Schwarz-Weiß-Foto im Vollbild, sehr große Frakturschrift |
| 2 | Stile | vier Fotos randlos, eines ist offen, Klick öffnet das nächste |
| 3 | Größe | Regler von 3 bis 30 cm: Dauer, Preisrahmen und Vergleich mit einer Postkarte |
| 4 | Entwurf | Foto im Vollbild |
| 5 | Pflege | vier Zeitpunkte nach dem Stechen |
| 6 | Studio | großes Foto, Zeiten, Route |
| 7 | Idee | Anfrage mit Stil, Körperstelle, Größe und Altersbestätigung |

Am Handy steht unten immer die Leiste „Anrufen“ und „Beratung anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schwarzgrund“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Stile, Stundensatz (`STUNDE` in `assets/js/main.js`) und Rechenweg, Pflegehinweise, kostenloses Nachstechen, kostenlose Beratung, Altersgrenze, offene Beratungszeit. Die Fotos zeigen fremde Arbeiten: vor dem Start durch eigene ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Kristian Angelo | https://images.unsplash.com/photo-1552627019-947c3789ffb5 |
| `black` | Gino Castillo | https://images.unsplash.com/photo-1519822356-4853be4346a8 |
| `schlange` | Hector Reyes | https://images.unsplash.com/photo-1713392874058-9a8a10a22a54 |
| `schrift` | Matheus Ferrero | https://images.unsplash.com/photo-1479767574301-a01c78234a0c |
| `portrait` | Theme Photos | https://images.unsplash.com/photo-1562259954-bf6c7f31bf60 |
| `zeichnen` | Jordan Whitt | https://images.unsplash.com/photo-1537209383625-19584677a4d3 |
| `raum` | Motoki Tonn | https://images.unsplash.com/photo-1608666599953-b951163495f4 |

## Schriften

Grenze Gotisch, Archivo, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
