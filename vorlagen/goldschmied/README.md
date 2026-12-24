# Vorlage „Goldschmied“

Startseite für Goldschmieden und Juweliere mit Werkstatt, dazu Impressum und Datenschutz.
Fantasie-Marke „Goldschmiede Punze“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände am Werkbrett im Vollbild |
| 2 | Trauringe | Metall wählen, das Foto der Ringe wechselt, dazu Gravur, Oberfläche, Breite und Preis |
| 3 | Ringgröße | Münze und Ring auf den Bildschirm legen, Größe ablesen |
| 4 | Altes Gold | vier Schritte vor dem Goldschmied im Vollbild |
| 5 | Termin | Formular, Ring, Gravur und Größe sind eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Goldschmiede Punze“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise (js/main.js, PAAR), Dauer, Zeiten. Die Ringfotos sind Beispiele und werden durch eigene Stücke ersetzt. Das Ringmaß ist nur ein Anhalt, vor dem Schmieden in der Werkstatt messen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `r_gelb` | Adi Albulescu | https://images.unsplash.com/photo-1766963026693-e73b058176dd |
| `r_rose` | PRAHANT STUDIO | https://images.unsplash.com/photo-1720686615435-b7e7e67e9b4c |
| `r_weiss` | Siora Photography | https://images.unsplash.com/photo-1561995734-ef4b62bb6586 |
| `r_platin` | Lucas T Photography | https://images.unsplash.com/photo-1761115138039-ee9c0a42a843 |
| `r_silber` | Ryan Pouncy | https://images.unsplash.com/photo-1548649551-34b3862657b3 |
| `bank` | Hasan Mrad | https://images.unsplash.com/photo-1778077128762-594e292467a2 |
| `meister` | Caden Norcott | https://images.unsplash.com/photo-1772470091578-534d72103823 |
| `saege` | Spencer Liao | https://images.unsplash.com/photo-1786840320404-4c1c26980075 |

## Schriften

Italiana, Sarabun, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
