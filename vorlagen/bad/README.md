# Vorlage „Bad und Heizung“

Startseite für einen Sanitär- und Heizungsbetrieb, dazu Impressum und Datenschutz.
Fantasie-Marke „Kesselhaus Bad und Heizung“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, Text rechts |
| 2 | Bad | drei Fotos in verschiedenen Größen |
| 3 | Badplaner | Größe und Wünsche einstellen, ein Grundriss zeichnet sich neu und sagt, ob es passt |
| 4 | Heizung | Foto aus dem Heizungskeller im Vollbild mit vier Leistungen |
| 5 | Ablauf | Umbau nach Tagen |
| 6 | Anfrage | Notfall-Knopf und Formular |

Am Handy steht unten immer die Leiste „Anrufen“ und „Anfrage stellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Kesselhaus Bad und Heizung“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Leistungen, Bauzeit von 15 Tagen, Ersatztoilette, Notdienst nur für Wartungskunden, Möbelmaße im Planer (`MOEBEL` in `assets/js/main.js`), Aussage zur Förderung. Die Fotos zeigen fremde Bäder: durch eigene ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Jared Rice | https://images.unsplash.com/photo-1507652313519-d4e9174996dd |
| `dusche` | Clay Banks | https://images.unsplash.com/photo-1696987007764-7f8b85dd3033 |
| `hell` | Clay Banks | https://images.unsplash.com/photo-1771681278369-e2a5480b8c29 |
| `gruen` | Zac Gudakov | https://images.unsplash.com/photo-1682888818696-906287d759f5 |
| `rohre` | Immo Wegmann | https://images.unsplash.com/photo-1650551182991-b07558247564 |
| `siphon` | Timur Shakerzianov | https://images.unsplash.com/photo-1676210134188-4c05dd172f89 |

## Schriften

Familjen Grotesk, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
