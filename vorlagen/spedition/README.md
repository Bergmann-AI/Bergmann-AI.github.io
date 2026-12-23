# Vorlage „Spedition“

Startseite für Speditionen, Kuriere und Transporteure, dazu Impressum und Datenschutz.
Fantasie-Marke „Spedition Kehrwieder“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Lastwagen in der Dämmerung im Vollbild |
| 2 | Laden | Paletten und Strecke einstellen, das Foto zeigt das passende Fahrzeug, dazu Lademeter, Preis und Fahrzeit |
| 3 | Preise | Fahrzeuge und Preise neben Foto |
| 4 | Ablauf | drei Schritte vor Foto im Vollbild |
| 5 | Fahrt anfragen | Formular, Palettenzahl und Wagen werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Fahrt anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Spedition Kehrwieder“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Stellplätze und Nutzlast der eigenen Fahrzeuge, Kilometerpreise, Lenk- und Ruhezeiten in der Fahrzeit und die Zusage „oft noch heute unterwegs“. Gerechnet wird mit 0,4 Lademetern je Europalette. Die Fotos zeigen fremde Lastwagen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `v_transporter` | Johannes Andersson | https://images.unsplash.com/photo-1549194898-60fd030ecc0f |
| `v_lkw` | Maxim Tolchinskiy | https://images.unsplash.com/photo-1601467995997-ac1ae9a8fff4 |
| `v_zug` | Gabriel Santos | https://images.unsplash.com/photo-1601584115197-04ecc0da31d7 |
| `strasse` | Bhargav Panchal | https://images.unsplash.com/photo-1766785368863-f2188a8c8b32 |
| `felder` | MAVIC 101 | https://images.unsplash.com/photo-1761133381018-aed5063d22fe |
| `kurve` | Jan Baborák | https://images.unsplash.com/photo-1577634670297-f7700eabf3fe |

## Schriften

Prompt, K2D, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
