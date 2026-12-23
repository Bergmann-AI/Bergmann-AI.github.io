# Vorlage „Tonstudio“

Startseite für Tonstudios, dazu Impressum und Datenschutz.
Fantasie-Marke „Tonstudio Zweite Strophe“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Mikrofon im Vollbild |
| 2 | Selbst mischen | vier Spuren mit Reglern, Rohfassung und fertige Fassung, drei Räume, Zeigerinstrumente |
| 3 | Preise | sechs Angebote neben Foto |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Termin | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Tonstudio Zweite Strophe“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Leistungen, Zeiten. Das Lied wird im Browser erzeugt und ist frei nutzbar. Besser wirkt ein eigenes Stück der Kundschaft in vier Spuren, dafür braucht das Studio die Erlaubnis der Band. Die Fotos zeigen fremde Studios und werden durch eigene ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `mikro` | Jonathan Velasquez | https://images.unsplash.com/photo-1478737270239-2f02b77fc618 |
| `pult` | Adi Goldstein | https://images.unsplash.com/photo-1535406208535-1429839cfd13 |
| `regie` | Soundsitive Studio | https://images.unsplash.com/photo-1760780567530-389d8a3fba75 |

## Schriften

Advent Pro, Mada, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
