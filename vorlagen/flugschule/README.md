# Vorlage „Flugschule“

Startseite für Flugschulen und Luftsportvereine, dazu Impressum und Datenschutz.
Fantasie-Marke „Flugschule Platzrunde“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Flugzeug im Himmel, Vollbild |
| 2 | Ausbildung | drei Ziele, das Foto aus dem Cockpit wechselt mit, dazu Satz, Preis und Dauer |
| 3 | Preise | fünf Preise neben Foto |
| 4 | Der Weg | drei Schritte vor Foto im Vollbild |
| 5 | Schnupperflug buchen | Formular, das Ziel wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Schnupperflug buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Flugschule Platzrunde“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Mindeststunden, Altersgrenzen und Rechte der Scheine (LAPL, PPL) vor dem Start mit der Ausbildungsleitung abgleichen, dazu Preise und Anrechnung des Schnupperflugs. Das Kennzeichen auf dem Hero-Foto gehört zu einem fremden Flugzeug.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `mitflug` | Pasqualino Capobianco | https://images.unsplash.com/photo-1681157403973-ca5dc73d8a5c |
| `allein` | Ryan Jubber | https://images.unsplash.com/photo-1704690815744-1bc24537ed24 |
| `landung` | Pasqualino Capobianco | https://images.unsplash.com/photo-1681157403941-44ce5a577b90 |
| `himmel` | Trac Vu | https://images.unsplash.com/photo-1604285861770-54cb117a3f5a |
| `start` | Cody F | https://images.unsplash.com/photo-1758485363383-e82089de4d0e |
| `bahn` | Brendan Sapp | https://images.unsplash.com/photo-1691246074759-a9d97ccca8a9 |

## Schriften

Bai Jamjuree, PT Serif, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
