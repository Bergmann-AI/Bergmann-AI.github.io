# Vorlage „Siebdruck und Textildruck“

Startseite für Siebdruck und Textildruck, dazu Impressum und Datenschutz.
Fantasie-Marke „Nass in Nass Siebdruck“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände an der Rakel im Vollbild |
| 2 | Drucken | drei Farben nacheinander auf ein T-Shirt ziehen, Gelb und Blau ergeben Grün |
| 3 | Preise | Textil, Farben, Menge: Stückpreis als Treppe |
| 4 | Sieb oder digital? | ehrlicher Rat, wann Siebdruck nicht passt |
| 5 | Ihr Motiv | vier Regeln für die Druckdatei |
| 6 | Anfrage | Formular, Menge und Textil sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Angebot anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Nass in Nass Siebdruck“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Preise (stehen im Skript bei „staffel“), Lieferzeit, Mindestmenge, Trocknung, Weitergabe an Kollegen. Das Motiv „Freibad Spätschicht“ ist ein Beispiel.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Anthony Roberts | https://images.unsplash.com/photo-1663433567177-9f94be0bff4c |
| `hemd` | Brando Makes Branding | https://images.unsplash.com/photo-1576417677416-6ca3adfb5435 |
| `farbe` | Anthony Roberts | https://images.unsplash.com/photo-1773525912489-9e04df48f639 |
| `rahmen` | emarts emarts | https://images.unsplash.com/photo-1456456496250-d5e7c0a9b44d |

## Schriften

Bowlby One, Afacad Flux, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
