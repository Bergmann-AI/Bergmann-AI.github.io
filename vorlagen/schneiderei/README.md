# Vorlage „Änderungsschneiderei“

Startseite für Änderungsschneidereien, dazu Impressum und Datenschutz.
Fantasie-Marke „Schneiderei Saum & Söhne“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | schwarzer Stoff im Vollbild: ein Name wird Stich für Stich gestickt, eigener Name und fünf Garne |
| 2 | Hose kürzen | Maßband zum Schieben, mit Rat und Preis |
| 3 | Preise | zwölf Änderungen zum Ankreuzen, Summe und Dauer |
| 4 | Werkstatt | Nähmaschine im Vollbild |
| 5 | Anfrage | Formular, die Liste ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Änderung anmelden“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schneiderei Saum & Söhne“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Dauer, Stoffarten, Termine für Brautkleider. Das Sticken im Einstieg zeigt eine gerechnete Schrift: wenn der Betrieb nicht stickt, Feld und Preis „Name einsticken“ entfernen. Stickschrift „EMS Allure“ steht unter der SIL Open Font License.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `tuch` | Alexander Andrews | https://images.unsplash.com/photo-1497997092403-f091fcf5b6c4 |
| `naht` | Alexander Grey | https://images.unsplash.com/photo-1606501126768-b78d4569d3f9 |
| `finger` | Ashley Diane Worsham | https://images.unsplash.com/photo-1641320197434-6ae0ca235048 |

## Schriften

Bodoni Moda, Jost, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
