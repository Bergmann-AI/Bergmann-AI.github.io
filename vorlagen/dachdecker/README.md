# Vorlage „Dachdecker“

Startseite für einen Dachdeckerbetrieb, dazu Impressum und Datenschutz.
Fantasie-Marke „Grat und Kehle“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, Angebot und Ort, Hinweis „Heute geöffnet“ |
| 2 | Was ist mit Ihrem Dach? | Liste mit vier Lagen. Der gewählte Fall zeigt Bild, Hilfe und Link, der das Formular vorausfüllt |
| 3 | Leistungen | Steildach und Flachdach mit Foto, vier weitere als Liste |
| 4 | Material | Schiefer, Ton, glasierte Ziegel als große Nahaufnahmen |
| 5 | Ablauf | vier Schritte auf einem Foto im Vollbild |
| 6 | Fragen | zum Aufklappen |
| 7 | Kontakt | Formular, Bürozeiten, Werkstatt |

Am Handy steht unten immer die Leiste „Anrufen“ und „Besichtigung anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Grat und Kehle“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Einzugsgebiet, Leistungen, ob Sturmhilfe am Telefon angeboten wird, Material, ob Muster mitgegeben werden, Ablauf und alle Antworten unter „Fragen“. Die Antwort zur Dämmpflicht vor dem Start fachlich prüfen lassen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Sergej ***** | https://images.unsplash.com/photo-1763665814965-b5c4b3547908 |
| `schiefer` | DDP | https://images.unsplash.com/photo-1548254689-2d7a62331d96 |
| `ton` | ROCCO STOPPOLONI | https://images.unsplash.com/photo-1605450099279-533bd3ce379a |
| `glasur` | Michael Jasmund | https://images.unsplash.com/photo-1518736346281-76873166a64a |
| `fenster` | Jan Antonin Kolar | https://images.unsplash.com/photo-1557671009-600c3a1973ca |
| `haende` | Sergio Martins | https://images.unsplash.com/photo-1780445392484-5fb7d5610708 |
| `abdichten` | Raze Solar | https://images.unsplash.com/photo-1635424824800-692767998d07 |
| `zwei` | Raze Solar | https://images.unsplash.com/photo-1635424709870-cdc6e64f0e20 |
| `gaube` | T | https://images.unsplash.com/photo-1759329935140-86037c3beaa5 |
| `giebel` | Mark Stuckey | https://images.unsplash.com/photo-1789265176945-f8eda3e598a6 |

## Schriften

Sofia Sans Extra Condensed, Sofia Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
