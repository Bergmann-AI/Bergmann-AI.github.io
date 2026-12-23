# Vorlage „Kfz-Werkstatt“

Startseite für eine freie Kfz-Werkstatt, dazu Impressum und Datenschutz.
Fantasie-Marke „Kolbenhof Ahlen“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände im Motorraum, Foto im Vollbild |
| 2 | HU | Kennzeichen mit Plakette: Monat und Jahr einstellen, sie dreht sich, nimmt die Jahresfarbe an und rechnet die Restzeit |
| 3 | Leistungen | drei Gruppen mit Foto und Preisen |
| 4 | Halle | Ablauf in vier Schritten im Vollbild |
| 5 | Termin | Anfrage, Zeiten, Schlüsselkasten |
| 6 | Werkzeug | Zangenwand als Abschluss |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kolbenhof Ahlen“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Prüftage und Prüforganisation (HU darf nur eine anerkannte Prüfstelle abnehmen, das Wort TÜV nur mit deren Erlaubnis), Ersatzwagen, Schlüsselkasten. Plakettenfarben laufen in sechs Jahren um: 2026 blau, 2027 gelb, 2028 braun, 2029 rosa, 2030 grün, 2031 orange. Auf zwei Fotos ist ein fremdes Markenlogo zu erkennen: durch eigene ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Christian Buehner | https://images.unsplash.com/photo-1619642751034-765dfdf7c58e |
| `halle` | Dextar Studio | https://images.unsplash.com/photo-1771340012319-0b4fca008b54 |
| `buehne` | SL Autowerkes | https://images.unsplash.com/photo-1791419542289-693087bd1044 |
| `elektrik` | Maxim Hopman | https://images.unsplash.com/photo-1632733711679-529326f6db12 |
| `oel` | Dextar Studio | https://images.unsplash.com/photo-1771340742493-52fbd5476ccb |
| `zangen` | Quilia | https://images.unsplash.com/photo-1530124566582-a618bc2615dc |

## Schriften

Saira, Golos Text, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
