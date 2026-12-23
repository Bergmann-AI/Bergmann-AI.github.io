# Vorlage „Physiotherapie“

Startseite für eine Physiotherapie-Praxis, dazu Impressum und Datenschutz.
Fantasie-Marke „Physiotherapie am Stadtwald“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | helles Foto im Vollbild, dunkle Schrift |
| 2 | Behandlung | vier Fotos versetzt mit kurzer Erklärung |
| 3 | Wo zwickt es? | Gliederpuppe aus Formeln, drehbar: macht zu sechs Stellen je eine Übung vor |
| 4 | Rezept | Reiter: gesetzlich, privat, ohne Rezept |
| 5 | Übung | eine Minute Pause: drei Übungen mit ablaufender Uhr |
| 6 | Praxis | Zeiten, Route, Zugang |
| 7 | Termin | Anfrage ohne Gesundheitsangaben |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Physiotherapie am Stadtwald“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Leistungen und Zulassungen (manuelle Therapie, Lymphdrainage), Preise für Selbstzahler, Rezeptfristen und Zuzahlung (Stand der Heilmittel-Richtlinie prüfen), die drei Übungen mit Uhr und die sechs Übungen der Gliederpuppe (`POSE` in `assets/js/main.js`) fachlich freigeben, Angaben zu Zugang und Parkplatz. Heilmittelwerbegesetz: keine Heil- oder Erfolgsversprechen ergänzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | yury kirillov | https://images.unsplash.com/photo-1649751361457-01d3a696c7e6 |
| `schulter` | Sincerely Media | https://images.unsplash.com/photo-1645005512968-0c1fe99f0093 |
| `hantel` | Sincerely Media | https://images.unsplash.com/photo-1645005513713-9e2b92a687d3 |
| `band` | Sincerely Media | https://images.unsplash.com/photo-1645005512942-a17817fb7c11 |
| `hand` | Sincerely Media | https://images.unsplash.com/photo-1645005513751-e22717a66ae6 |
| `stab` | Sincerely Media | https://images.unsplash.com/photo-1645005513709-77336f075dc8 |
| `ruecken` | yury kirillov | https://images.unsplash.com/photo-1650044252595-cacd425982ff |

## Schriften

Lexend, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
