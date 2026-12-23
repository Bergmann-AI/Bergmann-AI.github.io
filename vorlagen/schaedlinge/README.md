# Vorlage „Schädlingsbekämpfung“

Startseite für Schädlingsbekämpfung und Kammerjäger, dazu Impressum und Datenschutz.
Fantasie-Marke „Schädlingsbekämpfung Lichtan“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Wespe im Vollbild |
| 2 | Taschenlampe | dunkle Küche, vier Tiere mit eigenem Verhalten, dazu Rat und Preis |
| 3 | Preise | sechs Einsätze und drei Zusagen |
| 4 | In Ruhe lassen | Bienen, Hummeln, Hornissen, Spinnen vor Foto im Vollbild |
| 5 | Anfrage | Formular, Tier und Ort werden mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Hilfe anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schädlingsbekämpfung Lichtan“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Zeiten, Nachbesserung in vier Wochen, Sachkundenachweis des Betriebs. Artenschutz (Wespen, Hornissen) für den Kreis prüfen lassen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `n_schabe` | Erik Karits | https://images.unsplash.com/photo-1764886773965-1f3b3a008632 |
| `n_ameise` | Mikhail Vasilyev | https://images.unsplash.com/photo-1491723203629-ac87f78dc19b |
| `n_wespe` | k h | https://images.unsplash.com/photo-1759147825541-e6d1e0cebfa8 |
| `n_maus` | Kevin Yates | https://images.unsplash.com/photo-1648331607020-aa51a96ff38d |
| `wespe` | Yana Gorbunova | https://images.unsplash.com/photo-1609147932272-86da9de801d9 |
| `garten` | Mike B | https://images.unsplash.com/photo-1680749191208-d6a80123321a |
| `sauber` | Jason Briscoe | https://images.unsplash.com/photo-1556911220-bff31c812dba |

## Schriften

Rowdies, Sofia Sans Semi Condensed, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
