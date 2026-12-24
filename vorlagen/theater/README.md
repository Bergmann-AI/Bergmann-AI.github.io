# Vorlage „Theater“

Startseite für Theater, Kleinkunst und Kulturhaus, dazu Impressum und Datenschutz.
Fantasie-Marke „Theater Flüsterkasten“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Theatersaal im Vollbild |
| 2 | Spielplan | vier Stücke mit Foto im Vollbild, Titel, Zeit und Dauer |
| 3 | Ihr Abend | vier Antworten für Erstbesucher vor Foto im Vollbild |
| 4 | Preise | vier Tarife |
| 5 | Karten | Reservierung, Stück ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Karten reservieren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Theater Flüsterkasten“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Spielplan, Zeiten, Preise und Platzzahl. Die Fotos zum Spielplan sind Stimmungsbilder, eigene Szenenfotos einsetzen. Aufführungsrechte für Übersetzungen klären.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `t_krug` | Juneta Jurgaityte | https://images.unsplash.com/photo-1778906770536-85d2dc8915d4 |
| `t_woyzeck` | Luis Morera | https://images.unsplash.com/photo-1615754890634-69ac8bca7189 |
| `t_traum` | Rain Wu | https://images.unsplash.com/photo-1763953239955-ff27e74e7e84 |
| `t_geiz` | Markus Kammermann | https://images.unsplash.com/photo-1769676391701-bb77f3b95686 |
| `saal` | Liam McGarry | https://images.unsplash.com/photo-1615414047026-802692414b79 |
| `reihen` | Peter Herrmann | https://images.unsplash.com/photo-1760170437237-a3654545ab4c |
| `sessel` | Richard Heinen | https://images.unsplash.com/photo-1713514116766-d9be318edaf8 |

## Schriften

Yeseva One, Martel Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
