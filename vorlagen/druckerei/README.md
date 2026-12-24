# Vorlage „Druckerei“

Startseite für Druckereien und Copyshops, dazu Impressum und Datenschutz.
Fantasie-Marke „Druckerei Andruck“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Holzlettern im Vollbild |
| 2 | Karte gestalten | vier Papiere mit Foto, vier Druckarten, Randfarbe, Auflage und Preis |
| 3 | Preise | sechs Drucksachen neben Foto |
| 4 | Druckdaten | vier häufige Fehler vor Foto im Vollbild |
| 5 | Angebot | Formular, die Karte wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Angebot anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Druckerei Andruck“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Auflagen, Lieferzeiten, Zeiten. Die Papierfotos sind Beispiele, eigene Muster fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `p_weiss` | Mediamodifier | https://images.unsplash.com/photo-1623305463957-df17547327cb |
| `p_grau` | Brando Makes Branding | https://images.unsplash.com/photo-1561015314-6bd8c1e875ee |
| `p_schwarz` | Julian Tong | https://images.unsplash.com/photo-1718670013988-c6e3edb92345 |
| `p_kraft` | Kelly Sikkema | https://images.unsplash.com/photo-1532630571098-79a3d222b00d |
| `holz` | Egor Myznik | https://images.unsplash.com/photo-1792978081625-32d62eb75057 |
| `setzkasten` | kaori kubota | https://images.unsplash.com/photo-1761442907979-644a5b16ea99 |
| `lettern` | Kristian Bjornard | https://images.unsplash.com/photo-1650341083304-7a151bc64f7a |
| `presse` | Declan Sun | https://images.unsplash.com/photo-1782879428333-c3bc5038e407 |

## Schriften

Syne, Rubik, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
