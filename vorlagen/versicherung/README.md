# Vorlage „Versicherungsmakler“

Startseite für Versicherungsmakler und Finanzberater, dazu Impressum und Datenschutz.
Fantasie-Marke „Schirmherr Versicherungsmakler“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Mensch mit Schirm im Regen im Vollbild |
| 2 | Schirm prüfen | acht Versicherungen zum Antippen, das Foto zeigt, was ohne passiert, dazu ein Satz Rat |
| 3 | Was es kostet | ehrliche Angaben zu Courtage und Grenzen neben Foto |
| 4 | Im Schaden | drei Schritte vor Foto im Vollbild |
| 5 | Ordner prüfen lassen | Formular, die offenen Themen werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Ordner prüfen lassen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Schirmherr Versicherungsmakler“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Erstinformation nach § 15 VersVermV, Registernummer, IHK, Berufshaftpflicht und Schlichtungsstellen im Impressum ergänzen. Die Reihenfolge der Versicherungen ist eine allgemeine Einschätzung und keine Beratung, der Betrieb muss sie freigeben. Die Fotos sind Beispiele.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `x_haus` | Roger Starnes Sr | https://images.unsplash.com/photo-1761959166803-ed952543eeae |
| `x_haft` | Jilbert Ebrahimi | https://images.unsplash.com/photo-1441804238730-210ce1c2cc00 |
| `x_beruf` | Tom Claes | https://images.unsplash.com/photo-1706777236442-d9cec401baab |
| `x_hausrat` | Wes Warren | https://images.unsplash.com/photo-1657069343971-1276c3b175e1 |
| `x_auto` | bruno neurath-wilson | https://images.unsplash.com/photo-1785678015288-98381ecba85a |
| `x_unfall` | Dariusz Czapski | https://images.unsplash.com/photo-1559123633-d373e3384f08 |
| `x_recht` | Gabrielle Henderson | https://images.unsplash.com/photo-1562564055-71e051d33c19 |
| `x_zahn` | Caroline LM | https://images.unsplash.com/photo-1606811971618-4486d14f3f99 |
| `x_alle` | IGOR LOLATTO | https://images.unsplash.com/photo-1758227365187-016878604d94 |
| `strasse` | Osman Rana | https://images.unsplash.com/photo-1519692933481-e162a57d6721 |
| `tropfen` | freddie marriage | https://images.unsplash.com/photo-1485797460056-2310c82d1213 |
| `fenster` | Gil Ribeiro | https://images.unsplash.com/photo-1576514864427-f0809d2b66eb |

## Schriften

Comfortaa, Cairo, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
