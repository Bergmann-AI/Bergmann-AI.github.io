# Vorlage „Imkerei“

Startseite für Imkerei und Honigverkauf, dazu Impressum und Datenschutz.
Fantasie-Marke „Imkerei Flugloch“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Wabe mit Bienen im Vollbild |
| 2 | Bienenjahr | fünf Monate, das Foto wechselt: Honig, Bienen, Winterruhe |
| 3 | Honig | vier Sorten als Farbflächen, Gläser zählen, Summe |
| 4 | Besuch | Termin am Bienenstock vor Foto im Vollbild |
| 5 | Vorbestellung | Formular, Gläser sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Honig vorbestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Imkerei Flugloch“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Sorten, Preise, Pfand, Termine. Trachtzeiten (js/main.js, MONAT) je nach Standort anpassen. Pflichtangaben auf dem Etikett gehören auf das Glas, nicht auf die Seite.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `mai` | Art Rachen | https://images.unsplash.com/photo-1587049352895-5caf69ef3b6e |
| `juni` | Bianca Ackermann | https://images.unsplash.com/photo-1586779161268-51d3e65d20fb |
| `juli` | Jonathan Pielmayer | https://images.unsplash.com/photo-1605880980331-20a711b27338 |
| `august` | Ava Tyler | https://images.unsplash.com/photo-1633907752860-b943d2cf886d |
| `winter` | Wenzy Wong | https://images.unsplash.com/photo-1797990088221-cb309b12ba2c |
| `wabe` | Simon Kadula | https://images.unsplash.com/photo-1647427062468-74ff21e8934f |
| `rahmen` | Vitaly Gariev | https://images.unsplash.com/photo-1758522964422-b4d6bb0f1318 |
| `raps` | Vitaly Gariev | https://images.unsplash.com/photo-1758522966007-3b5f9fa2a482 |

## Schriften

Chango, Nobile, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
