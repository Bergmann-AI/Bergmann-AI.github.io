# Vorlage „Autofolierung“

Startseite für Autofolierung und Lackschutz, dazu Impressum und Datenschutz.
Fantasie-Marke „Zweite Haut Folierung“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | ein Kleinwagen im Vollbild, die Folie lässt sich mit dem Rakel über das Auto ziehen, fünf Farben |
| 2 | Preise | Fahrzeug und Umfang wählen, das ganze Band nimmt die gewählte Folienfarbe an |
| 3 | Folie oder Lack | Vergleich in fünf Zeilen |
| 4 | Pflege | vier Regeln im Vollbild |
| 5 | Anfrage | Formular, Farbe und Umfang sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Zweite Haut Folierung“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Dauer, Haltbarkeit, kostenloses Nacharbeiten. Die fünf Farben am Auto sind aus einem Foto errechnet (nur die Lackfarbe wurde geändert): für den Betrieb durch echte Vorher-Nachher-Fotos ersetzen. Marken am Garagenfoto sind erkennbar.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `rot` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `senf` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `blau` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `gruen` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `grau` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `schwarz` | Roman | https://images.unsplash.com/photo-1757120602359-59272740fb0a |
| `abziehen` | Clarity Coat | https://images.unsplash.com/photo-1632605157148-6313421c504b |
| `garage` | Rana Singh | https://images.unsplash.com/photo-1735012316426-0494b0d1352b |

## Schriften

Big Shoulders Display, Sora, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
