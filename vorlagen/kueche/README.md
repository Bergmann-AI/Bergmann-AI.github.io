# Vorlage „Küchenstudio“

Startseite für Küchenstudios, dazu Impressum und Datenschutz.
Fantasie-Marke „Küchenhaus Ellenbogen“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | dunkle Küche mit Barhockern im Vollbild |
| 2 | Ihre Höhe | Körpergröße einstellen, die passende Arbeitshöhe steht darunter, vier Frontfarben mit Foto, Kochfeld tiefer oder gleich |
| 3 | Preise | vier Beispiele neben Foto |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Termin | Formular, die Maße werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Planung vereinbaren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Küchenhaus Ellenbogen“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Lieferzeit (zwölf Wochen) und was im Preis enthalten ist. Die Höhe ist eine Faustregel (Ellenbogen minus 13 cm, Ellenbogen aus der Körpergröße geschätzt), gemessen wird immer vor Ort. Die Fotos sind Beispielküchen und keine eigenen Arbeiten.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `f_gruen` | Decima Athens | https://images.unsplash.com/photo-1652918320929-2e905ad068de |
| `f_schwarz` | krishna kumar c | https://images.unsplash.com/photo-1778272618522-665a8af7382e |
| `f_eiche` | Brad Chapman | https://images.unsplash.com/photo-1666003449012-61951d621555 |
| `f_weiss` | Tile Merchant Ireland | https://images.unsplash.com/photo-1701421047804-956d0988a237 |
| `insel` | Kam Idris | https://images.unsplash.com/photo-1632583824020-937ae9564495 |
| `grau` | Lotus Design N Print | https://images.unsplash.com/photo-1602028915047-37269d1a73f7 |
| `tuer` | asd asd | https://images.unsplash.com/photo-1786053538161-501fbdd89629 |

## Schriften

Josefin Sans, Catamaran, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
