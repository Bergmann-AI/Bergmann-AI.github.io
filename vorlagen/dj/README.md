# Vorlage „DJ“

Startseite für DJs, Bands und Veranstaltungstechnik, dazu Impressum und Datenschutz.
Fantasie-Marke „Halb Acht DJ-Team“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | DJ-Pult in Schwarz-Weiß im Vollbild |
| 2 | Takt bauen | Raster mit vier Klängen und acht Schlägen, je Anlass ein Foto der Tanzfläche, Ton auf Wunsch |
| 3 | Preise | fünf Pauschalen neben Foto |
| 4 | Der Abend | drei Schritte vor Foto im Vollbild |
| 5 | Datum anfragen | Formular mit Wunschlied und Verbotslied |

Am Handy steht unten immer die Leiste „Anrufen“ und „Datum anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Halb Acht DJ-Team“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Den Ton bitte einmal anhören, die Klänge sind im Browser erzeugt und wurden nur technisch geprüft. Preise, Kilometerpauschale und Antwortzeit abgleichen. Öffentliche Feiern muss der Veranstalter bei der GEMA anmelden. Die Fotos der Feiern sind Beispiele: eigene Bilder nehmen, mit Erlaubnis der Gäste. Auf den Fotos sind Gerätehersteller zu erkennen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `a_hochzeit` | Mitchell Orr | https://images.unsplash.com/photo-1482575832494-771f74bf6857 |
| `a_geburtstag` | Abhimanyu Jhingan | https://images.unsplash.com/photo-1655459765544-39065b741a9e |
| `a_firma` | Filip Rankovic Grobgaard | https://images.unsplash.com/photo-1768508950790-3bbdfe3973c1 |
| `pult` | Sergey Zigle | https://images.unsplash.com/photo-1648738673511-16dd92b30d3b |
| `laptop` | Kofi Nuamah Barden | https://images.unsplash.com/photo-1571266028243-d220c6a7edbf |
| `regler` | Krys Amon | https://images.unsplash.com/photo-1544785349-c4a5301826fd |

## Schriften

Staatliches, Rosario, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
