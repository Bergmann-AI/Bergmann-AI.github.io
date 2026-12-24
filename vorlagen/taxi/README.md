# Vorlage „Taxi und Krankenfahrten“

Startseite für Taxibetriebe und Krankenfahrten, dazu Impressum und Datenschutz.
Fantasie-Marke „Taxi Heimweg“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Taxischild bei Nacht im Vollbild |
| 2 | Mitfahren | Nachtfahrt zum gewählten Ziel, Taxameter läuft mit, Preis am Ende |
| 3 | Was wir fahren | fünf Arten von Fahrten neben Foto |
| 4 | Krankenfahrten | vier Schritte vor Foto im Vollbild |
| 5 | Bestellen | Formular, das Ziel wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Taxi bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Taxi Heimweg“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Der Tarif steht in der Taxitarifordnung des Kreises und ist Pflicht: Grundpreis, Kilometerpreis und Nachtzeiten in script.js (Funktion preis) genau eintragen. Entfernungen, Fahrzeiten, Festpreise, Zulassung für Rollstuhl- und Krankenfahrten. Die Fotos zeigen andere Orte: Bahnhof, Klinikum, Fest und Flughafen selbst fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `z_bahnhof` | Stefan Vibes | https://images.unsplash.com/photo-1790094180225-f455f922dce5 |
| `z_klinik` | National Cancer Institute | https://images.unsplash.com/photo-1586773860418-d37222d8fce3 |
| `z_fest` | Gabriel Sollmann | https://images.unsplash.com/photo-1557307444-559ecbfecee1 |
| `z_flug` | Rocker Sta | https://images.unsplash.com/photo-1542296332-2e4473faf563 |
| `schild` | Christian Lue | https://images.unsplash.com/photo-1624607391672-2b7d1bcafe7c |
| `reihe` | JavyGo | https://images.unsplash.com/photo-1610886023290-6ba32b20e354 |
| `nacht` | Frank Weichkopf | https://images.unsplash.com/photo-1609510889785-739484fab5f3 |

## Schriften

Michroma, Nunito, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
