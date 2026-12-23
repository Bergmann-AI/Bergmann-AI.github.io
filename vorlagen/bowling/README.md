# Vorlage „Bowling“

Startseite für Bowlingbahnen und Kegelcenter, dazu Impressum und Datenschutz.
Fantasie-Marke „Bowling Zehn Mann“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kugel kurz vor den Pins im Vollbild |
| 2 | Probewurf | Knopf „Werfen“, drei echte Fotos vom Anlauf bis zum Strike |
| 3 | Preise | Tag, Personen, Stunden, Schuhe ergeben Gesamtpreis und Preis pro Person |
| 4 | Geburtstag | Paket vor Kugeln im Vollbild |
| 5 | Anfrage | Formular, Angaben sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Bahn anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Bowling Zehn Mann“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Bahnen, Preise (Knöpfe data-wert, Schuhe in js/main.js), Zeiten. Die Fotos zeigen fremde Bahnen, auf zweien steht deren Name.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `r_bahn` | osamu nakazawa | https://images.unsplash.com/photo-1773813434829-229144b272fd |
| `r_trifft` | Karen McGowin | https://images.unsplash.com/photo-1774397411598-6dad152086b5 |
| `r_strike` | Karen McGowin | https://images.unsplash.com/photo-1774397410144-26cafd45030f |
| `pins` | Michelle McEwen | https://images.unsplash.com/photo-1545056453-f0359c3df6db |
| `kugeln` | Persnickety Prints | https://images.unsplash.com/photo-1551500357-f50395bb3f75 |
| `bahn` | Karla Rivera | https://images.unsplash.com/photo-1538511059256-46e76f13f071 |

## Schriften

Oleo Script, Hind, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
