# Vorlage „Gerüstbau“

Startseite für Gerüstbauer, dazu Impressum und Datenschutz.
Fantasie-Marke „Gerüstbau Steigleiter“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Arbeiter auf dem Gerüst im Vollbild |
| 2 | Gerüst planen | Länge, Höhe, Seiten, Zweck und Standzeit wählen, Foto je Seitenzahl, Fläche und Preis rechnen mit |
| 3 | Was wir stellen | fünf Preise neben Foto |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Anfrage | Formular, Maße werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Angebot anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Gerüstbau Steigleiter“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Quadratmeter, Mindestpreis und Verlängerung stehen in script.js (PR und rechnen). Haustiefe ist fest mit neun Metern gerechnet. Lastklassen, Verankerung und Prüfprotokoll nach den Regeln des Betriebs, Zuständigkeit für die Genehmigung klären. Fläche und Preis sind überschlagen und ersetzen keine Planung.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `h_drei` | Brett Jordan | https://images.unsplash.com/photo-1606383446056-eb3fc3cde97b |
| `h_vorn` | Jessy Smith | https://images.unsplash.com/photo-1551104271-0bcb571ad767 |
| `h_rund` | Sandy Millar | https://images.unsplash.com/photo-1639953803381-e9c3f3a38253 |
| `mann` | Paul Becker | https://images.unsplash.com/photo-1636362006544-22445420703f |
| `himmel` | Tuaans | https://images.unsplash.com/photo-1765706845871-951abd038627 |
| `kupplung` | Anthony Gomez | https://images.unsplash.com/photo-1762248576542-f98e883f3fbd |

## Schriften

Fjalla One, PT Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
