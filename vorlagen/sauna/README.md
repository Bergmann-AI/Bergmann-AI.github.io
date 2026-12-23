# Vorlage „Sauna“

Startseite für Sauna, Therme und Wellness, dazu Impressum und Datenschutz.
Fantasie-Marke „Saunahaus Birkenkelle“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Vollbild hinter beschlagener Scheibe, Finger oder Maus wischt sie frei, „Aufguss machen“ beschlägt sie neu |
| 2 | Saunagang | Temperatur läuft Minute für Minute mit, der Bildschirm wird heiß und kalt |
| 3 | Aufgüsse | Plan, der nächste ist nach der Uhr markiert |
| 4 | Haus | drei Saunen und Tauchbecken im Vollbild |
| 5 | Eintritt | Preise und Hinweise fürs erste Mal |
| 6 | Reservierung | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platz reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Saunahaus Birkenkelle“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Saunen, Aufgussplan, Preise, Zeiten, Frauentag. Dauer der Phasen steht in script.js (VOR, RUNDE). Die beschlagene Scheibe ist aus zwei Fotos gerechnet.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `sauna` | Clay Banks | https://images.unsplash.com/photo-1786799966417-bead801334e7 |
| `dampf` | Clay Banks | https://images.unsplash.com/photo-1786799966417-bead801334e7 |
| `fenster` | Clay Banks | https://images.unsplash.com/photo-1786799901347-e45b3e2d64ea |
| `kelle` | Lukas Kubica | https://images.unsplash.com/photo-1678988227223-45112511eca2 |
| `liege` | Auroom Wellness | https://images.unsplash.com/photo-1757940556610-a114be4733bf |

## Schriften

Kalnia, Cabin, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
