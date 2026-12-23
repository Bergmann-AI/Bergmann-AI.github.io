# Vorlage „Musikschule“

Startseite für Musikschulen und Musiklehrkräfte, dazu Impressum und Datenschutz.
Fantasie-Marke „Musikschule Auftakt“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Klaviertasten im Vollbild: spielbar mit Ton, die bunte Taste führt durch „Alle meine Entchen“ |
| 2 | Instrument finden | Alter einstellen, passende Instrumente leuchten auf |
| 3 | Preise | sechs Angebote pro Monat |
| 4 | Für Erwachsene | Unterricht im Vollbild, Zehnerkarte |
| 5 | Anfrage | Probestunde |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probestunde anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Musikschule Auftakt“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Altersangaben, Kündigung, Ferienregel. Die Töne kommen aus dem Browser und starten erst nach einem Klick. Das Tastenfoto wurde entfärbt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `tasten` | David Pisnoy | https://images.unsplash.com/photo-1601312378427-822b2b41da35 |
| `gitarre` | Vitaly Gariev | https://images.unsplash.com/photo-1758612897772-8f4524c94b62 |
| `erwachsen` | Vitaly Gariev | https://images.unsplash.com/photo-1758524944402-1903b38f848f |

## Schriften

Darker Grotesque, Atkinson Hyperlegible Next, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
