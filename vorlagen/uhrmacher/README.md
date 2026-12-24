# Vorlage „Uhrmacher“

Startseite für Uhrmacher und Juweliere mit Werkstatt, dazu Impressum und Datenschutz.
Fantasie-Marke „Uhrmacherei Unruh“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Uhrwerk im Vollbild, eine Lupe wandert darüber und folgt Maus oder Finger |
| 2 | Was fehlt der Uhr? | fünf Fehler mit Foto, Preis und Dauer |
| 3 | Werkstatt | vier Schritte vor dem Uhrmacher im Vollbild |
| 4 | Preise | acht Preise |
| 5 | Anmeldung | Formular, Fehler ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Uhr anmelden“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Uhrmacherei Unruh“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Dauer, Garantie, Zeiten.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `u_werk` | Lukas Tennie | https://images.unsplash.com/photo-1633451238042-85d93d267866 |
| `u_glas` | Darshan Bhanushali | https://images.unsplash.com/photo-1610435883879-06a09cc1e45b |
| `u_zeiger` | Agê Barros | https://images.unsplash.com/photo-1508962914676-134849a727f0 |
| `u_blatt` | Олександр К | https://images.unsplash.com/photo-1720496074567-73e8ce14d5f9 |
| `u_boden` | Joey Zhou | https://images.unsplash.com/photo-1764429601437-85ad5745f0b7 |
| `werk` | Ruben Caldera | https://images.unsplash.com/photo-1731446451263-fc3881d4973d |
| `meister` | Vanishing Point Images | https://images.unsplash.com/photo-1788125856699-aee0e94d9150 |
| `werkzeug` | Ryan Ashby | https://images.unsplash.com/photo-1786501135828-6927a8612593 |

## Schriften

Forum, Radio Canada, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
