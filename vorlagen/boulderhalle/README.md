# Vorlage „Boulderhalle und Kletterhalle“

Startseite für Boulder- und Kletterhallen, dazu Impressum und Datenschutz.
Fantasie-Marke „Magnesia Boulderhalle“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Boulderwand im Vollbild: Farbe wählen, nur diese Route bleibt bunt |
| 2 | Eintritt | Preise und Zeiten |
| 3 | Erstes Mal | vier Regeln im Vollbild |
| 4 | Kinder | Geburtstagspreis per Regler, feste Gruppen |
| 5 | Anfrage | Kurs, Gruppe, Geburtstag, Firma |

Am Handy steht unten immer die Leiste „Anrufen“ und „Kurs anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Magnesia Boulderhalle“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Zeiten, Kurse, Altersgrenzen, Farbsystem der Schwierigkeit (jede Halle hat ein eigenes). Am Wandfoto ist die Marke „Cheeta“ auf den Griffen lesbar.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `wand` | Nathan Cima | https://images.unsplash.com/photo-1696105539018-a73a53770934 |
| `gelb` | Nathan Cima | https://images.unsplash.com/photo-1696105539018-a73a53770934 |
| `gruen` | Nathan Cima | https://images.unsplash.com/photo-1696105539018-a73a53770934 |
| `rot` | Nathan Cima | https://images.unsplash.com/photo-1696105539018-a73a53770934 |
| `braun` | Nathan Cima | https://images.unsplash.com/photo-1696105539018-a73a53770934 |
| `ueberhang` | Yns Plt | https://images.unsplash.com/photo-1564769662533-4f00a87b4056 |
| `kinder` | Quan Jing | https://images.unsplash.com/photo-1776081696967-57bc9eaac5ce |

## Schriften

Unbounded, Manrope, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
