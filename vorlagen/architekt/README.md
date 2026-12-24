# Vorlage „Architekturbüro“

Startseite für Architekturbüros, dazu Impressum und Datenschutz.
Fantasie-Marke „Südseite Architektur“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | weißes Stadtmodell im Vollbild |
| 2 | Sonnenstand | Uhrzeit, Tag und Drehung des Hauses, gerechnete Sonnenstunden, das Raumfoto folgt dem Licht |
| 3 | Honorar | neun Leistungsphasen als Säulen, Baukosten und Umfang einstellen |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Gespräch | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Gespräch vereinbaren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Südseite Architektur“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Honorarsatz (js/main.js) ist ein Beispiel, die HOAI-Tafel gilt nur als Orientierung. Der Sonnenstand ist für 52 Grad Nord gerechnet, angenommen sind Nachbarhäuser und Bäume einer üblichen Siedlung (js/main.js). Die Raumfotos sind Beispiele. Für einen Entwurf ersetzt das keine Verschattungsberechnung.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `l_tag` | Francesca Tosolini | https://images.unsplash.com/photo-1560449752-3fd4bdbe7df0 |
| `l_morgen` | Danilo Rios | https://images.unsplash.com/photo-1665249934445-1de680641f50 |
| `l_abend` | Clay Banks | https://images.unsplash.com/photo-1793365637235-111e922a8568 |
| `l_ohne` | Franco Debartolo | https://images.unsplash.com/photo-1782105000528-ae78f29fb41e |
| `l_nacht` | Christian Lambert | https://images.unsplash.com/photo-1541194577687-8c63bf9e7ee3 |
| `stadt` | Filipp Romanovski | https://images.unsplash.com/photo-1672669092491-ac5a210747bc |
| `kuppel` | Bobbi Wu | https://images.unsplash.com/photo-1787742837882-1d32e269aafe |
| `block` | Fernando Andrade | https://images.unsplash.com/photo-1653164579768-ea97833b3b03 |

## Schriften

Hedvig Letters Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
