# Vorlage „Bodenleger und Parkett“

Startseite für Bodenleger und Parkettbetriebe, dazu Impressum und Datenschutz.
Fantasie-Marke „Trittfest Bodenbeläge“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | leeres Zimmer im Vollbild: der Boden verlegt sich Brett für Brett, vier Beläge zur Wahl |
| 2 | Preis rechnen | Länge, Breite, Extras; Verschnitt und Leisten sind drin, der Belag kommt aus dem Bild |
| 3 | Abschleifen | alte Dielen im Vollbild mit Preisen |
| 4 | Ablauf | vier Schritte mit Trockenzeiten |
| 5 | Anfrage | Formular, Maße und Belag sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Aufmaß anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Trittfest Bodenbeläge“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Preise (Material, Verlegen und Verschnitt stehen an den Knöpfen im Einstieg, Leisten und Extras im Skript bei „rechnen“), Trocken- und Verlegezeiten. Die Böden im Einstieg sind in ein Foto hineingerechnet: keine echten Kundenräume. Für den Kunden eigene Räume oder echte Dekore einsetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `estrich` | Alex Tyson | https://images.unsplash.com/photo-1722650362309-2f2fdffbfbf1 |
| `fisch` | Alex Tyson | https://images.unsplash.com/photo-1722650362309-2f2fdffbfbf1 |
| `diele` | Alex Tyson | https://images.unsplash.com/photo-1722650362309-2f2fdffbfbf1 |
| `dunkel` | Alex Tyson | https://images.unsplash.com/photo-1722650362309-2f2fdffbfbf1 |
| `schach` | Alex Tyson | https://images.unsplash.com/photo-1722650362309-2f2fdffbfbf1 |
| `altbau` | Christian Lue | https://images.unsplash.com/photo-1757742690834-aa581b9f53b2 |
| `glanz` | Madalozzo | https://images.unsplash.com/photo-1786020843199-9f86e68d4bb7 |

## Schriften

Besley, Public Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
