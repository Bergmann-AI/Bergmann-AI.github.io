# Vorlage „Kampfsport“

Startseite für Karate, Judo, Taekwondo und andere Kampfsportschulen, dazu Impressum und Datenschutz.
Fantasie-Marke „Karateschule Kihon“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Vollbild, der Gürtel im Foto läuft einmal von Weiß bis Schwarz, danach jede Farbe zum Antippen |
| 2 | Gruppen | Regler für das Alter zeigt Gruppe, Zeit und Beitrag |
| 3 | Erste Stunde | vier Schritte |
| 4 | Beitrag | vier Preise |
| 5 | Anmeldung | Formular, Gruppe ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Probetraining buchen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Karateschule Kihon“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Gruppen, Zeiten, Beiträge. Mindestzeiten bis zu den Gürteln nach der Prüfungsordnung des eigenen Verbands ändern (Liste GURTE in script.js). Die farbigen Gürtel sind gerechnet, das Originalfoto zeigt den schwarzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `gurt` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-weiss` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-gelb` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-orange` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-gruen` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-blau` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `gurt-braun` | Nguyen Hung | https://images.unsplash.com/photo-1656653121475-e33829581294 |
| `strand` | Thao LEE | https://images.unsplash.com/photo-1555597673-b21d5c935865 |
| `tritt` | Jason Briscoe | https://images.unsplash.com/photo-1476525223214-c31ff100e1ae |

## Schriften

Murecho, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
