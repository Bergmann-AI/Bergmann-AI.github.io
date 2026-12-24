# Vorlage „Personal Training“

Startseite für Personal Trainer und kleine Trainingsstudios, dazu Impressum und Datenschutz.
Fantasie-Marke „Anpacken Personal Training“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Training in der Halle im Vollbild |
| 2 | Der Plan | drei Übungen mit Foto, Regler für zwölf Wochen, Gewicht und Hinweis je Woche |
| 3 | Preise | fünf Angebote neben Foto |
| 4 | Erstes Training | drei Schritte vor Foto im Vollbild |
| 5 | Probetraining buchen | Formular, Übung und Gewicht werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probetraining buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Anpacken Personal Training“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Trainingsplan und Gewichte sind ein Beispiel für gesunde Anfänger, keine Empfehlung. Der Betrieb muss sie freigeben oder ersetzen. Keine Heilversprechen ergänzen. Preise, Gültigkeit der 10er-Karte und Rückrufzeit prüfen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `u_knie` | Vitaly Gariev | https://images.unsplash.com/photo-1758875568582-ec8a4229c2b0 |
| `u_bank` | Michael DeMoya | https://images.unsplash.com/photo-1652363722833-509b3aac287b |
| `u_heben` | Victor Freitas | https://images.unsplash.com/photo-1517836357463-d25dfeac3438 |
| `halle` | Vitaly Gariev | https://images.unsplash.com/photo-1758875569256-f37c438cac65 |
| `zwei` | Vitaly Gariev | https://images.unsplash.com/photo-1758875569334-27579a49ed0b |
| `scheiben` | Jakub Klucký | https://images.unsplash.com/photo-1745329532608-bbda3b742e00 |

## Schriften

Teko, Sintony, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
