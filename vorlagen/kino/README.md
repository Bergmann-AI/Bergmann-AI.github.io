# Vorlage „Kino“

Startseite für Kinos, Kleinkunst und Theater, dazu Impressum und Datenschutz.
Fantasie-Marke „Kino Bogenlicht“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kinosaal im Vollbild, Vorspann zählt 3, 2, 1, dann steht der Titel auf der Leinwand |
| 2 | Programm | Leuchttafel mit Steckbuchstaben, sieben Tage ab heute |
| 3 | Plätze | Saalplan, die Leinwand zeigt sich wie vom gewählten Platz |
| 4 | Saal mieten | Preise vor roten Sesseln im Vollbild |
| 5 | Reservierung | Formular, Film und Plätze sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Plätze reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kino Bogenlicht“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Filme, Zeiten, Preise. Die Filmtitel sind erfunden, die belegten Plätze auch: echte Buchung braucht das Kassensystem des Kinos.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `saal` | Felix Mooneeram | https://images.unsplash.com/photo-1489599849927-2ee91cede3ba |
| `reihe` | Michael Starkie | https://images.unsplash.com/photo-1783503502938-de922b9c467d |
| `gang` | wong zihoo | https://images.unsplash.com/photo-1643553517154-24eb7fd86437 |

## Schriften

Antonio, Encode Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
