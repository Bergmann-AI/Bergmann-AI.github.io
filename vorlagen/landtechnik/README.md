# Vorlage „Landtechnik“

Startseite für Landmaschinen-Händler, Werkstätten und Lohnunternehmer, dazu Impressum und Datenschutz.
Fantasie-Marke „Landtechnik Ackerrand“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Acker mit Traktor im Vollbild |
| 2 | Feld rechnen | Fläche und Schneidwerk wählen, das Foto des Mähdreschers wechselt, Zeit und Preis rechnen mit |
| 3 | Leistungen | fünf Angebote neben Foto |
| 4 | Erntedienst | drei Schritte vor Foto im Vollbild |
| 5 | Maschine anfragen | Formular, Fläche und Breite werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Maschine anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Landtechnik Ackerrand“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Flächenleistung je Schneidwerk (gerechnet mit 2,2, 3,4 und 4,6 Hektar je Stunde), Preise je Hektar, Erreichbarkeit in der Ernte und Zusagen zur Mietmaschine. Auf den Fotos sind fremde Maschinen zu sehen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `drescher` | Viktor Friesen | https://images.unsplash.com/photo-1783917329086-d38da154719e |
| `schmal` | John Apps | https://images.unsplash.com/photo-1785843931904-ec7612cc69cc |
| `breit` | Darla Hueske | https://images.unsplash.com/photo-1635174815612-fd9636f70146 |
| `acker` | Tom De Decker | https://images.unsplash.com/photo-1717702576954-c07131c54169 |
| `presse` | Randy Fath | https://images.unsplash.com/photo-1594771804886-a933bb2d609b |
| `saat` | Paddy Pohlod | https://images.unsplash.com/photo-1539851286640-d34f4d698024 |

## Schriften

Tomorrow, Source Sans 3, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
