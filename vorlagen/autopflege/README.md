# Vorlage „Autopflege“

Startseite für Autopflege, Fahrzeugaufbereitung und Lackversiegelung, dazu Impressum und Datenschutz.
Fantasie-Marke „Autopflege Perlgrund“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Handwäsche mit Schaum im Vollbild |
| 2 | Regen | drei Fotos von nassem Lack: ohne Schutz, mit Wachs, mit Keramik |
| 3 | Preis | Fahrzeug und Arbeiten wählen, Summe und Dauer |
| 4 | Politur | vier Schritte vor Foto im Vollbild |
| 5 | Termin | Formular, Arbeiten sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Preis ausrechnen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Autopflege Perlgrund“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Stunden (data-euro und data-std in index.html), Haltbarkeit von Wachs und Keramik (js/main.js). Die drei Lackfotos zeigen fremde Autos, am besten eigene Proben fotografieren.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `ohne` | Tuomas Nylund | https://images.unsplash.com/photo-1550565076-b2371ea1a324 |
| `wachs` | Raimond Klavins | https://images.unsplash.com/photo-1614518652542-882ea0732846 |
| `keramik` | Pix Tresa | https://images.unsplash.com/photo-1734557280462-26eb09e1f6ea |
| `schaum` | Brad Starkey | https://images.unsplash.com/photo-1607860108855-64acf2078ed9 |
| `haube` | Luay Barani | https://images.unsplash.com/photo-1780558852670-3f49298ecc1f |
| `schwamm` | Nik | https://images.unsplash.com/photo-1694678505383-676d78ea3b96 |

## Schriften

Krona One, Barlow, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
