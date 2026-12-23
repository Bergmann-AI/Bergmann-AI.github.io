# Vorlage „Blumenladen“

Startseite für einen Blumenladen, dazu Impressum und Datenschutz.
Fantasie-Marke „Wicke und Mohn“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto aus dem Laden im Vollbild |
| 2 | Strauß | Farben und Größe wählen, Foto und Preis wechseln, Button füllt das Formular vor |
| 3 | Anlässe | Hochzeit und Trauer mit zwei großen Fotos |
| 4 | Laden | Karte mit Öffnungszeiten auf einem Foto im Vollbild |
| 5 | Bestellen | Formular mit Tag, Abholung oder Lieferung und Kartentext |

Am Handy steht unten immer die Leiste „Anrufen“ und „Strauß bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Wicke und Mohn“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise und Stielzahl (stehen in `index.html` und in `STRAUSS` in `assets/js/main.js`), Lieferzusage „bis 12 Uhr bestellt“, Liefergebiet und Lieferpreis, Zahlungsarten, Sonntagsöffnung. Bei Bestellung gegen Rechnung an Privatleute gehören Angaben zu Vertrag und Widerruf (Ausnahme für verderbliche Ware) auf die Seite.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Ellicia | https://images.unsplash.com/photo-1531058240690-006c446962d8 |
| `rosa` | Chee Kee | https://images.unsplash.com/photo-1649738308588-07716edfa020 |
| `bunt` | Dana Luig | https://images.unsplash.com/photo-1597568089738-ce1085e76b4e |
| `rot` | Joyous Chan | https://images.unsplash.com/photo-1575885399375-05b39445f3bd |
| `hochzeit` | Tamara Menzi | https://images.unsplash.com/photo-1490005972496-43caf256ea41 |
| `trauer` | Annie Spratt | https://images.unsplash.com/photo-1518343161123-c7e9ab4dc4da |
| `eimer` | Alisa Anton | https://images.unsplash.com/photo-1589244159943-460088ed5c92 |
| `innen` | Ana Maltez | https://images.unsplash.com/photo-1639696194673-67b86204b885 |

## Schriften

Caprasimo, Onest, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
