# Vorlage „Tennisclub“

Startseite für Tennis-, Padel- und Sportvereine, dazu Impressum und Datenschutz.
Fantasie-Marke „Tennisclub Grundlinie“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Aufschlag auf Sand im Vollbild |
| 2 | Training | vier Gruppen mit Foto, Zeit und Preis |
| 3 | Anlage | drei Fakten vor Platz am Waldrand im Vollbild |
| 4 | Freie Stunde | Tag und Platz antippen, Beispielbelegung |
| 5 | Beiträge | fünf Preise neben Foto |
| 6 | Erste Stunde | Formular, Training oder Stunde wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probetraining“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Tennisclub Grundlinie“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Trainingszeiten, Gruppengrößen, Beiträge, Gastpreis, Zahl der Plätze, Flutlicht und Schuhregel. Die Belegung ist ausgedacht: für den Betrieb in `assets/js/main.js` die Funktion `belegt()` an das Buchungssystem des Clubs anschließen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Chat

Unten rechts sitzt „Frage stellen“. Der Assistent antwortet mit festen Sätzen aus dem Block `<script type="application/json" id="berater-daten">` in `index.html` und bedient die Seite mit (Auswahl, Sprung zum Abschnitt, Frage ins Formular). Ohne `"endpoint"` sagt er, dass er keine KI ist. Mit `"endpoint"` (n8n-Webhook oder Cloudflare Worker) fragt er eine KI, dann die Datenschutzerklärung anpassen. Öffnen per Link: `?berater`.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `aufschlag` | Moises Alex | https://images.unsplash.com/photo-1554068865-24cecd4e34b8 |
| `t_kind` | Marsha Reid | https://images.unsplash.com/photo-1643236943728-2745b38cbcf7 |
| `t_anfang` | Gonzalo Facello | https://images.unsplash.com/photo-1646343253545-9171464ce425 |
| `t_wieder` | chris robert | https://images.unsplash.com/photo-1715431900724-6bf15144ae0e |
| `t_mannschaft` | Andrew Heald | https://images.unsplash.com/photo-1714840961579-6b072a12536e |
| `wald` | Marius Matuschzik | https://images.unsplash.com/photo-1668507911709-0249e832618d |
| `netz` | Vladimir Tomić | https://images.unsplash.com/photo-1604259011171-2343696f776b |
| `ball` | Samuel-Elias Nadler | https://images.unsplash.com/photo-1535480436112-07697fcbcbea |

## Schriften

Onest, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
