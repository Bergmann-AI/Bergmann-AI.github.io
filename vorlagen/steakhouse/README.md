# Vorlage „Steakhouse“

Startseite für ein Steakhouse, dazu Impressum und Datenschutz.
Fantasie-Marke „Rost und Rind“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild: Tomahawk vor Flammen |
| 2 | Steaks | fünf Stücke mit Gewicht und Preis neben einem großen Foto |
| 3 | Garstufe | Regler von rare bis well done: Foto vom Anschnitt, Name, Kerntemperatur und Empfehlung wechseln zusammen |
| 4 | Beilagen | Liste mit Preisen und drei Fotos |
| 5 | Restaurant | Foto randlos, Öffnungszeiten, Route |
| 6 | Tisch | Reservierungsanfrage mit Datum, Uhrzeit und Personen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Tisch reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Rost und Rind“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Die Fotos bei „Garstufe“ am besten durch eigene Anschnitte ersetzen. Stücke, Gewichte und Preise, Beilagen, Kerntemperaturen (stehen in `STUFEN` in `assets/js/main.js`), Küchenschluss, Regel für Gruppen, Hinweis zu Allergenen, wählbare Uhrzeiten im Formular.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `g_rare` | Yosuke Ota | https://images.unsplash.com/photo-1667207393997-3fc41d39ade2 |
| `g_medrare` | Stu Moffat | https://images.unsplash.com/photo-1628497622880-896ed64d6034 |
| `g_medium` | José Ignacio Pompé | https://images.unsplash.com/photo-1529694157872-4e0c0f3b238b |
| `g_medwell` | Vera Davidova | https://images.unsplash.com/photo-1614597134736-a8e0616933d5 |
| `g_well` | Emerson Vieira | https://images.unsplash.com/photo-1558030006-450675393462 |
| `held` | Emerson Vieira | https://images.unsplash.com/photo-1558030089-02acba3c214e |
| `tbone` | Hanxiao Xu | https://images.unsplash.com/photo-1598577789978-b87168a57b69 |
| `frites` | Tim Toomey | https://images.unsplash.com/photo-1600891964092-4316c288032e |
| `spargel` | Loija Nguyen | https://images.unsplash.com/photo-1546964124-0cce460f38ef |
| `wein` | Clark Douglas | https://images.unsplash.com/photo-1644704265419-96ddaf628e71 |
| `raum` | Jason Leung | https://images.unsplash.com/photo-1517248135467-4c7edcad34c4 |
| `bank` | Franco Debartolo | https://images.unsplash.com/photo-1776993298427-743301e493e3 |

## Schriften

Rokkitt, Figtree, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
