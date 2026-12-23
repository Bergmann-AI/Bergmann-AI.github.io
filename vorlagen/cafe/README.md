# Vorlage „Café“

Startseite für Cafés und Kaffeebars, dazu Impressum und Datenschutz.
Fantasie-Marke „Café Untertasse“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Espressomaschine im Vollbild |
| 2 | Milchkunst | Herz, Tulpe oder Blatt wählen, das Foto der Tasse wechselt |
| 3 | Kuchen | jeder Wochentag mit eigenem Kuchen, heute ist vorgewählt |
| 4 | Frühstück | vier Teller vor Foto im Vollbild |
| 5 | Getränke | acht Preise |
| 6 | Tisch | Reservierung |

Am Handy steht unten immer die Leiste „Anrufen“ und „Tisch reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Café Untertasse“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Karte, Kuchenplan, Preise, Zeiten. Allergene müssen vor Ort ausliegen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `herz` | Laura Johnston | https://images.unsplash.com/photo-1525797559391-d6c6fd668582 |
| `tulpe` | Lex Sirikiat | https://images.unsplash.com/photo-1503240778100-fd245e17a273 |
| `blatt` | insung yoon | https://images.unsplash.com/photo-1676277571294-f0bcdb8dc7c8 |
| `bar` | Jakub Żerdzicki | https://images.unsplash.com/photo-1707241358597-bafcc8a8e73d |
| `morgen` | Jakub Żerdzicki | https://images.unsplash.com/photo-1704283735270-f973e7e9c14e |
| `kaese` | You Le | https://images.unsplash.com/photo-1771479827509-5ebfa5f9c74a |
| `schoko` | Hybrid Storytellers | https://images.unsplash.com/photo-1768260731727-275f15ed2556 |
| `quark` | Liana S | https://images.unsplash.com/photo-1793386849134-63c127c37639 |
| `maschine` | Lia Levina | https://images.unsplash.com/photo-1628324193580-47c0d6be6694 |

## Schriften

Sansita, Inclusive Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
