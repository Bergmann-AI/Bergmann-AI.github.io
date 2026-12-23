# Vorlage „Sushi-Restaurant“

Startseite für ein Sushi-Restaurant mit Laufband, dazu Impressum und Datenschutz.
Fantasie-Marke „Tellerrand Sushi“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände schneiden Lachs, Foto im Vollbild |
| 2 | Band | Teller zum Durchscrollen, läuft auf Knopfdruck; angetippte Teller stapeln sich mit Preis |
| 3 | Karte | vier Gruppen mit Preisen |
| 4 | Küche | Foto im Vollbild |
| 5 | Zeiten | Bandpreise und Öffnungszeiten |
| 6 | Tisch | Anfrage auf Lachsorange, übernimmt die gestapelten Teller |

Am Handy steht unten immer die Leiste „Anrufen“ und „Tisch reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Tellerrand Sushi“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Speisen, Preise, Randfarben, Bandpreise, Kinderpreis, Allergene nach LMIV (Karte im Lokal oder Liste ergänzen), Aussage zu gegarten Alternativen, Sake nur ab 18. Die Fotos zeigen fremde Gerichte und Köche: durch eigene ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | blackieshoot | https://images.unsplash.com/photo-1711991022613-63df8929f311 |
| `crunchy` | Mahmoud Fawzy | https://images.unsplash.com/photo-1617196034183-421b4917c92d |
| `flamme` | Mahmoud Fawzy | https://images.unsplash.com/photo-1617196035154-1e7e6e28b0db |
| `maki` | Mahmoud Fawzy | https://images.unsplash.com/photo-1617196034738-26c5f7c977ce |
| `mango` | Mahmoud Fawzy | https://images.unsplash.com/photo-1617196905100-216ffe128142 |
| `nigiri` | Andraz Lazic | https://images.unsplash.com/photo-1583623025817-d180a2221d0a |
| `sake` | Mahmoud Fawzy | https://images.unsplash.com/photo-1607301405418-780ee5e6dd10 |
| `brett` | Mahmoud Fawzy | https://images.unsplash.com/photo-1607301405390-d831c242f59b |
| `hand` | Tadahiro Higuchi | https://images.unsplash.com/photo-1740804917190-f9018c3799de |
| `theke` | Fabio Sasso | https://images.unsplash.com/photo-1700367059983-ee8a28689971 |

## Schriften

Dela Gothic One, Zen Kaku Gothic New, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
