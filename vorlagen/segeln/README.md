# Vorlage „Segelschule“

Startseite für Segelschulen und Bootsverleihe, dazu Impressum und Datenschutz.
Fantasie-Marke „Segelschule Halbwind“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Segelboot im Vollbild |
| 2 | Selbst segeln | Kurs und Schot einstellen, Foto, Tempo in Knoten und Tipp wechseln |
| 3 | Kurse | fünf Angebote mit Preis neben Foto |
| 4 | Schnuppertag | Ablauf vor Foto im Vollbild |
| 5 | Platz sichern | Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Platz sichern“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Segelschule Halbwind“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Kurse, Preise, Saison, Mindestalter, Prüfungsgebühr. Welche Scheine auf dem See nötig sind, bestätigt die Schule. Die Segelphysik ist vereinfacht und kein Unterricht. Die Fotos zeigen andere Reviere und Boote und werden durch eigene ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `s_halb` | Karla Car | https://images.unsplash.com/photo-1501771924607-209f42a6e7e4 |
| `s_im` | Lazarescu Alexandra | https://images.unsplash.com/photo-1613578699399-82ae71be53a3 |
| `s_am` | Jay Alexander | https://images.unsplash.com/photo-1717054373388-b405bfd27707 |
| `s_raum` | Jeremy Boley | https://images.unsplash.com/photo-1633832577983-b66b281f879c |
| `s_vor` | Erwan Martin | https://images.unsplash.com/photo-1786718915228-767631820632 |
| `boot` | Jeremy Bishop | https://images.unsplash.com/photo-1503634192480-e77a6436f075 |
| `deck` | Markos Mant | https://images.unsplash.com/photo-1526761122248-c31c93f8b2b9 |
| `schoner` | Arno Senoner | https://images.unsplash.com/photo-1758576122353-937c44be1e63 |

## Schriften

El Messiri, Questrial, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
