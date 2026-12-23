# Vorlage „Fahrschule“

Startseite für eine Fahrschule, dazu Impressum und Datenschutz.
Fantasie-Marke „Fahrschule Ortsausgang“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Blick vom Fahrersitz auf die Allee, Foto im Vollbild |
| 2 | Vorfahrt | drei Kreuzungen von oben: Fahrzeuge in der richtigen Reihenfolge antippen |
| 3 | Ablauf | Pflichtstunden als Wegweiser |
| 4 | Kosten | Regler für Übungsstunden, alle Posten einzeln |
| 5 | Theorie | Termine, Bürozeiten |
| 6 | Anmelden | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Anmelden“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Fahrschule Ortsausgang“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise (Aushang nach Fahrlehrergesetz und Preisangabenverordnung), Theorietermine, angebotene Klassen. Die Pflichtstunden (14 Doppelstunden Theorie, 5 Überland, 4 Autobahn, 3 Nacht für Klasse B) entsprechen dem Stand Dezember 2026; eine Reform der Ausbildung ist im Gespräch, also vor Einsatz prüfen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Alexander Lunyov | https://images.unsplash.com/photo-1778360508660-c82873a72cd0 |
| `stunde` | David Emrich | https://images.unsplash.com/photo-1537211790624-e6f568af4b13 |
| `nacht` | why kei | https://images.unsplash.com/photo-1449965408869-eaa3f722e40d |
| `platz` | Bas Peperzak | https://images.unsplash.com/photo-1630406144797-821be1f35d75 |

## Schriften

Overpass, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
