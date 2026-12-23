# Vorlage „Tierarzt“

Startseite für Tierarztpraxen, dazu Impressum und Datenschutz.
Fantasie-Marke „Tierarztpraxis Lappenbrink“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Katze im Vollbild, darunter läuft ihr Herzschlag als Linie |
| 2 | Was ist los? | zehn Beschwerden, Antwort: sofort, heute oder Termin |
| 3 | So schnell schlägt es | Herzfrequenz von sechs Arten als Linie und auf Wunsch als Ton |
| 4 | Kosten | Gebührenordnung vor Foto im Vollbild |
| 5 | Termin | Formular, der Grund ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Tierarztpraxis Lappenbrink“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Zeiten, Notdienst-Ansage, Ratenzahlung. Einstufung und Texte der Notfälle (data-art, data-text in index.html) muss die Praxis selbst prüfen und freigeben. Gebühren nach GOT 2022, Stand prüfen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `katze` | Sandy Millar | https://images.unsplash.com/photo-1644625986880-389aac97271d |
| `praxis` | Jonatan Bustos | https://images.unsplash.com/photo-1700665537604-412e89a285c3 |
| `kitten` | Judy Beth Morris | https://images.unsplash.com/photo-1725409796872-8b41e8eca929 |
| `arm` | Werzk Luuuuuuu | https://images.unsplash.com/photo-1596272875729-ed2ff7d6d9c5 |

## Schriften

Signika, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
