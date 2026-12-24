# Vorlage „Metallbau“

Startseite für Metallbau, Schlosserei und Schweißerei, dazu Impressum und Datenschutz.
Fantasie-Marke „Metallbau Nahtwerk“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Schweißer im Vollbild |
| 2 | Geländer | Länge, Füllung und Oberfläche wählen, Foto und Preisrahmen ändern sich |
| 3 | Leistungen | vier Bauteile vor Funken im Vollbild |
| 4 | Ablauf | vier Schritte vom Aufmaß bis zur Montage |
| 5 | Anfrage | Formular, Angaben zum Geländer sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Aufmaß anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Metallbau Nahtwerk“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Meter in script.js (METER, FUELL), Leistungen, Zeiten. Vorschriften zu Höhe und Abständen prüft der Betrieb vor Ort. Die Geländerfotos sind Beispiele, eigene Arbeiten fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `g_staebe` | Chulho Choi | https://images.unsplash.com/photo-1779542587817-a42ad7226922 |
| `g_seile` | Julia Taubitz | https://images.unsplash.com/photo-1774021802443-1f4ea2e17705 |
| `g_glas` | Turquo Cabbit | https://images.unsplash.com/photo-1758862528822-b0094ae44705 |
| `g_blech` | Ashes Sitoula | https://images.unsplash.com/photo-1787911932193-852801b0ebc6 |
| `schweisser` | Christopher Burns | https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1 |
| `platte` | Maxime Agnelli | https://images.unsplash.com/photo-1530312435372-45ec7d3fe7c7 |
| `blau` | Rob Lambert | https://images.unsplash.com/photo-1455165814004-1126a7199f9b |

## Schriften

Squada One, Asap, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
