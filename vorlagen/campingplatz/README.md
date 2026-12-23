# Vorlage „Campingplatz“

Startseite für Campingplätze und Stellplätze, dazu Impressum und Datenschutz.
Fantasie-Marke „Kiefernbucht Camping“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Zelt am See im Vollbild: Uhr von Mittag bis Mitternacht, abends färbt sich der Himmel, nachts leuchtet das Zelt |
| 2 | Preise | Platzart, Personen, Hunde, Nächte, Strom |
| 3 | Plätze | drei Arten mit Foto |
| 4 | Anreise | Regeln auf einen Blick |
| 5 | Anfrage | Formular, Angaben aus dem Rechner sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platz anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kiefernbucht Camping“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Kurtaxe, Saison, Ruhezeiten, Wassertemperatur, Kanuverleih, Zahl der Plätze. Abend- und Nachtfassung sind aus einem Tagesfoto gerechnet, die Sterne sind gemalt. Das Foto zeigt nicht den Möhnesee: vor dem Einsatz durch eigene Bilder vom Platz ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `tag` | Brooks Rice | https://images.unsplash.com/photo-1598507776352-1cb620d8aa92 |
| `abend` | Brooks Rice | https://images.unsplash.com/photo-1598507776352-1cb620d8aa92 |
| `nacht` | Brooks Rice | https://images.unsplash.com/photo-1598507776352-1cb620d8aa92 |
| `zeltwiese` | Frantisek Duris | https://images.unsplash.com/photo-1738838072982-d0e578967643 |
| `ufer` | Lesly Derksen | https://images.unsplash.com/photo-1602391833977-358a52198938 |
| `mietzelt` | Christopher Ott | https://images.unsplash.com/photo-1617752900202-3697f30be3e7 |

## Schriften

Grandstander, Mulish, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
