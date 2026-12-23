# Vorlage „Yogastudio“

Startseite für ein Yogastudio, dazu Impressum und Datenschutz.
Fantasie-Marke „Trikona Yoga“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kurs vor der Dreieckswand, Foto im Vollbild |
| 2 | Kursplan | sechs Tage, Filter nach Kraft, Klick trägt den Kurs ins Formular ein |
| 3 | Zum ersten Mal | vier Antworten im Vollbild |
| 4 | Preise | von der Probestunde bis zum Grundkurs |
| 5 | Anmelden | Formular und Zeiten |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probestunde buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Trikona Yoga“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Kursplan, Preise, Gruppengröße, Ferienregel. Zuschuss der Krankenkasse nur nennen, wenn der Kurs bei der Zentralen Prüfstelle Prävention anerkannt ist.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Vitaly Gariev | https://images.unsplash.com/photo-1787647089849-d082bb425a4a |
| `arme` | Vitaly Gariev | https://images.unsplash.com/photo-1787647089633-37e49ee2e054 |
| `adler` | Vitaly Gariev | https://images.unsplash.com/photo-1787647090390-890c94512cee |

## Schriften

Parkinsans, Rethink Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
