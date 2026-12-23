# Vorlage „Zimmerei“

Startseite für Zimmerei und Holzbau, dazu Impressum und Datenschutz.
Fantasie-Marke „Zimmerei Richtkranz“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Dachbalken vor blauem Himmel im Vollbild |
| 2 | Dachstuhl | Form, Breite, Länge und Neigung einstellen, das Foto zeigt die Dachform, Fläche, Holz und Preisrahmen rechnen mit |
| 3 | Leistungen | fünf Vorhaben mit Preis, füllen das Formular vor |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Anfrage | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Vorhaben anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Zimmerei Richtkranz“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je m² (js/main.js, SATZ) und Leistungen. Fläche, Holz und Zahl der Balken sind überschlagen, das ist keine Statik.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `d_sattel` | Troy Mortier | https://images.unsplash.com/photo-1676802037786-3697d60497ae |
| `d_walm` | Troy Mortier | https://images.unsplash.com/photo-1676802865175-d13cbd7f57d1 |
| `d_pult` | Troy Mortier | https://images.unsplash.com/photo-1690719095815-549c60090c9f |
| `sparren` | Troy Mortier | https://images.unsplash.com/photo-1676802540678-2dceb1820113 |
| `vordach` | Eli Chamoun | https://images.unsplash.com/photo-1787491581026-15ddb380d4a2 |
| `balken` | Alexander von Schulz | https://images.unsplash.com/photo-1772920908982-7c6e630f668b |
| `abend` | Troy Mortier | https://images.unsplash.com/photo-1786859864972-fbae6f040d48 |

## Schriften

Passion One, Libre Franklin, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
