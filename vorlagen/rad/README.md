# Vorlage „Fahrradladen und Werkstatt“

Startseite für einen Fahrradladen mit Werkstatt, dazu Impressum und Datenschutz.
Fantasie-Marke „Speiche 32“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Mechaniker bei der Arbeit, Foto im Vollbild |
| 2 | Werkstatt | Preise und Dauer je Reparatur |
| 3 | Selbst prüfen | vier Handgriffe, die Stelle am gezeichneten Rad leuchtet auf, der Termin wird vorausgefüllt |
| 4 | Räder | drei Gruppen mit Preis ab |
| 5 | Laden | Werkzeugwand im Vollbild mit Zeiten |
| 6 | Termin | Anfrage mit Auswahl der Reparaturen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Werkstatt-Termin“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Speiche 32“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Festpreise und Dauer, Zahl der Prüfpunkte, Räder und Preise, Bedingungen der Probefahrt, Luftsäule draußen, Gewährleistung bei Gebrauchten. Auf zwei Fotos ist ein fremdes Logo auf der Schürze zu sehen: durch eigene Fotos ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `pruefrad` | Teo Zac | https://images.unsplash.com/photo-1721121245175-430dc6d0f66b |
| `held` | pony | https://images.unsplash.com/photo-1791897754238-2101fc07f26d |
| `griff` | pony | https://images.unsplash.com/photo-1791897754268-a6c76a628808 |
| `wand` | camera obscura | https://images.unsplash.com/photo-1760310936486-4dd450aab2a8 |
| `schaltung` | streetsh | https://images.unsplash.com/photo-1617307326578-58d7d5eafa45 |
| `rot` | Wayne Bishop | https://images.unsplash.com/photo-1421429167374-8fc8ab6d0f66 |
| `kette` | Mathias Reding | https://images.unsplash.com/photo-1661763003322-00155a9ce6d6 |

## Schriften

Anybody, Commissioner, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
