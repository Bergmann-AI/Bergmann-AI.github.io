# Vorlage „Hörakustiker“

Startseite für Hörakustiker, dazu Impressum und Datenschutz.
Fantasie-Marke „Hörakustik Leisetritt“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Anpassung am Ohr im Vollbild, dunkle Schrift auf hellem Studiogrund |
| 2 | Was fehlt | Regler lässt Buchstaben und Geräusche nach Tonhöhe verschwinden, Hörkurve in Rot, Ton dazu |
| 3 | Hörtest | vier Schritte vor Foto im Vollbild |
| 4 | Kosten | Eigenanteil nach Ohren, Befreiung und Geräteklasse |
| 5 | Termin | Formular, Antwort auch per SMS |

Am Handy steht unten immer die Leiste „Anrufen“ und „Hörtest vereinbaren“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Hörakustik Leisetritt“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Eigenanteil und Aufpreise (js/main.js und data-klasse), Probezeit, Nachsorge, Zuzahlung ab 2027. Tonhöhen und Lautstärken der Buchstaben sind vereinfacht, bitte fachlich gegenlesen. Die Geräusche kommen aus Tongeneratoren im Browser.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `profil` | GN Group | https://images.unsplash.com/photo-1709136494912-ab178d0d85c9 |
| `test` | Mark Paton | https://images.unsplash.com/photo-1781652458706-9576a77fa01a |

## Schriften

Alegreya Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
