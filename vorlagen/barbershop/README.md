# Vorlage „Barbershop“

Startseite für einen Barbershop, dazu Impressum und Datenschutz.
Fantasie-Marke „Kontur“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, Name groß, „Heute geöffnet“, Ort und Preis für den Haarschnitt |
| 2 | Preise | Barber-Säule aus Formeln: dreht sich und leuchtet nur während der Öffnungszeit. Leistungen zum Anhaken, Summe und Dauer rechnen live mit und stehen danach im Formular |
| 3 | Rasur | großes Foto neben vier Schritten |
| 4 | Schnitte | fünf Fotos ohne Text |
| 5 | Laden | Foto im Vollbild mit Öffnungszeiten, Route und Anruf |
| 6 | Termin | Anfrage mit Tag und Tageszeit |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kontur“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** alle Preise und Minuten (an jeder Zeile stehen sie in `data-preis`, `data-min` und als Text), Preis im Einstieg und in der Beschreibung, Ablauf der Rasur, Regel für Kundschaft ohne Termin.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `pol` | Tim Mossholder | https://images.unsplash.com/photo-1519500528352-2d1460418d41 |
| `held` | Nathon Oski | https://images.unsplash.com/photo-1585747860715-2ba37e788b70 |
| `rasur` | Allef Vinicius | https://images.unsplash.com/photo-1503951914875-452162b0f3f1 |
| `messer` | Mitchell Orr | https://images.unsplash.com/photo-1739302493888-6f96cbc37105 |
| `fade` | Michael DeMoya | https://images.unsplash.com/photo-1593702275687-f8b402bf1fb5 |
| `maschine` | Hai Phung | https://images.unsplash.com/photo-1493256338651-d82f7acb2b38 |
| `kind` | Jonathan Weiss | https://images.unsplash.com/photo-1534297635766-a262cdcb8ee4 |
| `kunde` | Antonio Reynoso | https://images.unsplash.com/photo-1596728325488-58c87691e9af |
| `werkzeug` | Agustin Fernandez | https://images.unsplash.com/photo-1599351431613-18ef1fdd27e1 |
| `laden` | Barney Goodman | https://images.unsplash.com/photo-1781455793310-8427c96454c7 |

## Schriften

League Gothic, Albert Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
