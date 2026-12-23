# Vorlage „Nagelstudio“

Startseite für Nagelstudios, dazu Impressum und Datenschutz.
Fantasie-Marke „Lack & Laune Nagelstudio“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hand im Vollbild: die gewählte Farbe wird Nagel für Nagel aufgepinselt |
| 2 | Form und Preis | fünf Nagelformen als gerechneter Fächer in der gewählten Lackfarbe, drehbar, Leistung und Extras mit Preis und Dauer |
| 3 | Haltbarkeit | Tipps vor und nach dem Termin |
| 4 | Studio | Sauberkeit, Grenzen, Absagen |
| 5 | Anfrage | Termin, Farbe und Form sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Lack & Laune Nagelstudio“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Der Nagelfächer ist gerechnet, kein Foto. Preise, Dauer, Haltbarkeit, Absageregel, Hygieneangaben. Die Lackfarben sind in ein Foto hineingerechnet: für den Kunden eigene Arbeiten zeigen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `hand` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `kirsch` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `koralle` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `beere` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `nacht` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `minze` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `nude` | Stefan Lehner | https://images.unsplash.com/photo-1659391542239-9648f307c0b1 |
| `studio` | Giorgio Trovato | https://images.unsplash.com/photo-1632345031435-8727f6897d53 |

## Schriften

Smooch Sans, Nunito Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
