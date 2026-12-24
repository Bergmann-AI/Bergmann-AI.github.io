# Vorlage „Minigolf“

Startseite für Minigolfanlagen, dazu Impressum und Datenschutz.
Fantasie-Marke „Minigolf Bande“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Schatten mit Schläger auf grüner Bahn im Vollbild |
| 2 | Drei Tricks | Stand, Schlag und Lücke als Foto im Vollbild mit je einem Satz |
| 3 | Preise | fünf Karten neben Foto |
| 4 | Geburtstag | vier Punkte vor Foto der Anlage |
| 5 | Reservieren | Formular nach Anlass |

Am Handy steht unten immer die Leiste „Anrufen“ und „Bahn reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Minigolf Bande“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Saison, Zeiten, Geburtstagspaket, Freikaffee beim Ass. Auf dem Foto mit dem Golfball ist ein Markenname zu lesen. Die drei Fotos zeigen eine andere Anlage und werden durch eigene ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `g_stand` | Markus Spiske | https://images.unsplash.com/photo-1661768227053-504d6857f5c9 |
| `g_schlag` | Kayla Farmer | https://images.unsplash.com/photo-1564607890610-2172bf275043 |
| `g_luecke` | Markus Spiske | https://images.unsplash.com/photo-1662197166285-fabcbe509d6f |
| `schatten` | Waldemar Brandt | https://images.unsplash.com/photo-1561840883-dbdb5300f464 |
| `anlage` | mdreza jalali | https://images.unsplash.com/photo-1758966075321-4a929f9b90fa |
| `loch` | Soheb Zaidi | https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa |

## Schriften

Racing Sans One, Alumni Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
