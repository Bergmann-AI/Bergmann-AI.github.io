# Vorlage „Buchhandlung“

Startseite für Buchhandlungen, dazu Impressum und Datenschutz.
Fantasie-Marke „Buchhandlung Leseband“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Bücherwand mit Leiter im Vollbild |
| 2 | Erster Satz | zehn erste Sätze vor dem Bücherregal, Autor raten, danach bestellen |
| 3 | Bestellen | vier Schritte vor Foto im Vollbild |
| 4 | Im Laden | Vorlesen, Lesekreis, Lesung |
| 5 | Buch bestellen | Formular, erkannte Bücher sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Buch bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Buchhandlung Leseband“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Die ersten Sätze stammen aus gemeinfreien Werken und sind aus dem Kopf zitiert, bitte vor dem Einsatz mit einer Ausgabe vergleichen. Bestellzeiten und Termine.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `wand` | Pierre Bamin | https://images.unsplash.com/photo-1642160428828-334bf07023ec |
| `regal` | Taylor | https://images.unsplash.com/photo-1536965764833-5971e0abed7c |
| `laden` | Christopher Stites | https://images.unsplash.com/photo-1774070231417-4bf4d2025878 |
| `seiten` | Patrick Tomasso | https://images.unsplash.com/photo-1457369804613-52c61a468e7d |
| `rot` | Hoang Dang Khoa | https://images.unsplash.com/photo-1778585914908-c968c0a7dacd |

## Schriften

Vollkorn, Fira Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
