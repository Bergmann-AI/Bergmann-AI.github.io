# Vorlage „Brauhaus und Gasthausbrauerei“

Startseite für Brauhäuser und Gasthausbrauereien, dazu Impressum und Datenschutz.
Fantasie-Marke „Brauhaus Drei Kessel“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Theke im Vollbild, drei Biere mit Foto, Striche und Summe auf dem Deckel |
| 2 | Karte | Bier wählen, passende Teller werden markiert |
| 3 | Brautag | Kupferkessel im Vollbild mit fünf Uhrzeiten |
| 4 | Führung | Personen und Umfang, Preis für die Gruppe |
| 5 | Reservierung | Formular, Führung ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Tisch reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Brauhaus Drei Kessel“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Biere mit Alkoholgehalt, Preise, Speisen, Allergene, Führungszeiten und Mindestgröße, Zeiten. Bier darf erst ab 16 Jahren ausgeschenkt werden (Jugendschutzgesetz).
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `b_dunkel` | Boris Izmaylov | https://images.unsplash.com/photo-1732765224736-9620df5ac97c |
| `b_weizen` | Georg Pflueger | https://images.unsplash.com/photo-1592647416745-3db83f5590d7 |
| `hahn` | Amie Johnson | https://images.unsplash.com/photo-1546622891-02c72c1537b6 |
| `kessel` | Martin Martz | https://images.unsplash.com/photo-1445140463371-d8036feedc2f |
| `glas` | Gerrie van der Walt | https://images.unsplash.com/photo-1566633806327-68e152aaf26d |

## Schriften

Chonburi, Zilla Slab, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
