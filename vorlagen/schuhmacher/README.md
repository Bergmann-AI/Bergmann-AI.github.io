# Vorlage „Schuhmacher“

Startseite für Schuhmacher und Schuhreparatur, dazu Impressum und Datenschutz.
Fantasie-Marke „Schuhmacherei Rahmennaht“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände am Leder im Vollbild |
| 2 | Polieren | matte Schuhe mit dem Tuch blank wischen |
| 3 | Preise | fünf Stellen am Schuh antippen, Preis und Dauer |
| 4 | Ablauf | vier Schritte vor altem Werkstattfoto |
| 5 | Anfrage | Formular, die angetippte Reparatur wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Reparatur anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schuhmacherei Rahmennaht“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Dauer, Zeiten. Der matte Zustand der Schuhe ist am Computer aus dem Foto gerechnet, kein echtes Vorher-Bild. In der Innensohle ist ein Markenname zu sehen, für Kunden ein eigenes Foto nehmen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `haende` | Cohen Berg | https://images.unsplash.com/photo-1787005241178-c9006ea9610b |
| `blank` | Noah Smith | https://images.unsplash.com/photo-1616406432452-07bc5938759d |
| `matt` | Noah Smith | https://images.unsplash.com/photo-1616406432452-07bc5938759d |
| `schuh` | Monaal Garg | https://images.unsplash.com/photo-1603191659812-ee978eeeef76 |
| `laden` | Marshall Public Library | https://images.unsplash.com/photo-1759662232622-6c0754a379f4 |
| `braun` | Noah Smith | https://images.unsplash.com/photo-1614253429340-98120bd6d753 |

## Schriften

DM Serif Display, Outfit, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
