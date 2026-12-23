# Vorlage „Museum“

Startseite für kleine Museen und Heimatmuseen, dazu Impressum und Datenschutz.
Fantasie-Marke „Museum Scherbenhof“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Büsten im Vollbild |
| 2 | Der Krug | drei Stationen im Vollbild, vom Boden über den Tisch ins Museum |
| 3 | Besuch | Eintritt und Angebote neben Foto |
| 4 | Führungen | drei Führungen vor Foto im Vollbild |
| 5 | Buchen | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Führung buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Museum Scherbenhof“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Eintritt, Führungen, Zeiten und Hilfen für Menschen mit Behinderung. Der Weg des Fundes ist ein Beispiel und wird durch ein echtes Stück der Sammlung ersetzt. Die Fotos zeigen fremde Häuser.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `f_boden` | Regös Környei | https://images.unsplash.com/photo-1762331876236-fd81f3575534 |
| `f_tisch` | Beth Macdonald | https://images.unsplash.com/photo-1609834912004-453bdd43e375 |
| `f_vitrine` | Héctor Morales Guzmán | https://images.unsplash.com/photo-1707539325181-e992c16e8cd7 |
| `buesten` | Redd Francisco | https://images.unsplash.com/photo-1762223539113-85cb8410efce |
| `halle` | Carter Bilawchuk | https://images.unsplash.com/photo-1757190412618-a52ad13f6759 |
| `fenster` | Tatiana Zhukova | https://images.unsplash.com/photo-1772225702317-59fad119ea2e |

## Schriften

Red Hat Display, Source Serif 4, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
