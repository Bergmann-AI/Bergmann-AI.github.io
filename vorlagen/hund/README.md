# Vorlage „Hundesalon“

Startseite für einen Hundesalon, dazu Impressum und Datenschutz.
Fantasie-Marke „Fellow Hundesalon“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hundeporträt vor rosa Wand im Vollbild |
| 2 | Preise | Reiter nach Größe des Hundes |
| 3 | Fellpflege | vier Fellarten im Vollbild mit Pflegerat |
| 4 | Erster Besuch | drei Schritte, drei Fotos |
| 5 | Zeiten | rennender Hund im Vollbild |
| 6 | Termin | Anfrage mit Angaben zum Hund |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Fellow Hundesalon“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise und Dauer, „ein Hund zur Zeit“, Kennenlernen für Welpen kostenlos, Samstag ohne Termin, Sachkundenachweis nach § 11 Tierschutzgesetz, falls Hunde betreut werden.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `f_kurz` | Max | https://images.unsplash.com/photo-1604966747909-b6cd4489e025 |
| `f_lang` | Illia Bondar | https://images.unsplash.com/photo-1794123879942-8b472d993cca |
| `f_lockig` | Helena Lopes | https://images.unsplash.com/photo-1789846999981-0c38152e9b00 |
| `f_rau` | Isaac E. Quezada | https://images.unsplash.com/photo-1711945495723-a9c6bc09f549 |
| `held` | Victor G | https://images.unsplash.com/photo-1561037404-61cd46aa615b |
| `schere` | Buddy AN | https://images.unsplash.com/photo-1719464454959-9cf304ef4774 |
| `handtuch` | Hayffield L | https://images.unsplash.com/photo-1611173622933-91942d394b04 |
| `wanne` | benjamin lehman | https://images.unsplash.com/photo-1597603413826-cd1c06b05222 |
| `corgi` | Alvan Nee | https://images.unsplash.com/photo-1554692918-08fa0fdc9db3 |
| `lauf` | Joe Caione | https://images.unsplash.com/photo-1534361960057-19889db9621e |

## Schriften

Poetsen One, Reddit Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
