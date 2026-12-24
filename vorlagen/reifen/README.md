# Vorlage „Reifenservice“

Startseite für Reifenservice und Räderwechsel, dazu Impressum und Datenschutz.
Fantasie-Marke „Reifenservice Haftgrund“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Reifenwand im Vollbild |
| 2 | Bremsprobe | Profiltiefe per Regler mit Foto, Vollbremsung mit Metern und Restgeschwindigkeit |
| 3 | Preise | sechs Leistungen für vier Räder |
| 4 | Reifen lesen | vier Prüfungen für zu Hause vor Foto im Vollbild |
| 5 | Termin | Formular, das eingestellte Profil wird mitgeschickt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Reifenservice Haftgrund“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Zeiten. Der Bremsweg ist ein Rechenmodell nach Testwerten (42 m bei 8 mm, 61 m bei 1,6 mm, nasse Straße, 80 km/h) und gilt nicht für jeden Reifen. Die Reifenfotos sind Beispiele und zeigen nicht die eingestellte Tiefe auf den Millimeter.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `t_neu` | Rob Wingate | https://images.unsplash.com/photo-1753030148904-16130157a3e5 |
| `t_alt` | Giorgio Trovato | https://images.unsplash.com/photo-1772058527315-babac9ca2654 |
| `stapel` | Imthaz Ahamed | https://images.unsplash.com/photo-1477823986828-5aff156284aa |
| `profil` | Yvette S | https://images.unsplash.com/photo-1657307913178-97cb5a4d0cd7 |
| `nah` | fr0ggy5 | https://images.unsplash.com/photo-1730514782439-cd0e4b763483 |

## Schriften

Rubik Mono One, Exo 2, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
