# Vorlage „Hotel“

Startseite für ein kleines Hotel, dazu Impressum und Datenschutz.
Fantasie-Marke „Hotel Waldkante“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, es schneit: Schnee bleibt auf Überschrift und Leiste liegen und lässt sich wegwischen. Dazu die Leiste für Anreise, Abreise, Personen |
| 2 | Zimmer | drei große Fotos im Wechsel, Preis pro Nacht, Klick wählt das Zimmer |
| 3 | Frühstück | Hochformat bis an den Rand, Zeiten und Preis für Tagesgäste |
| 4 | Sauna | Foto im Vollbild |
| 5 | Umgebung | vier Wege ab der Haustür |
| 6 | Aufenthalt | Formular rechnet Nächte mal Zimmerpreis |

Am Handy steht unten immer die Leiste „Anrufen“ und „Zimmer anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Hotel Waldkante“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Schneefall im Einstieg (Funktion `schnee`) außerhalb des Winters entfernen, zusammen mit dem Winterfoto. Zimmernamen, Größen und Preise (stehen in `index.html` und in `PREISE` in `assets/js/main.js`), Aufpreis für dritte und vierte Person, Einzelbelegung, Kurbeitrag (muss im Gesamtpreis erkennbar sein), Hund, Saunazeiten, Wege, Stornoregeln. Vermittelt das Formular verbindliche Buchungen, braucht der Button die Pflichtbeschriftung.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Steffen Lemmerzahl | https://images.unsplash.com/photo-1640716526531-c1f3c703e9c4 |
| `fichte` | sidath vimukthi | https://images.unsplash.com/photo-1689729739836-7fcc2c84d788 |
| `lichtung` | Andreas Andreas Conrad | https://images.unsplash.com/photo-1797675185756-7564ce8ea030 |
| `hochsitz` | Andreas Andreas Conrad | https://images.unsplash.com/photo-1797677544598-6c5202e5ec51 |
| `fruehstueck` | Clay Banks | https://images.unsplash.com/photo-1754597302822-4b96f3442d3f |
| `tisch` | Rachel Park | https://images.unsplash.com/photo-1504754524776-8f4f37790ca0 |
| `sauna` | HUUM | https://images.unsplash.com/photo-1712659604528-b179a3634560 |
| `wald` | Zetong Li | https://images.unsplash.com/photo-1758438919146-f3f59a6d2544 |

## Schriften

Gilda Display, Red Hat Text, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
