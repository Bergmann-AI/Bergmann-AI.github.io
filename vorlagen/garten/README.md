# Vorlage „Garten- und Landschaftsbau“

Startseite für einen Betrieb im Garten- und Landschaftsbau, dazu Impressum und Datenschutz.
Fantasie-Marke „Feldahorn Gärten“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild |
| 2 | Leistungen | vier Fotoflächen: Terrassen, Bepflanzung, Holz und Zaun, Pflege. Klick füllt das Formular vor |
| 3 | Gartenjahr | zwölf Monate zum Durchklicken, der aktuelle Monat ist beim Laden offen |
| 4 | Ablauf | vier Schritte |
| 5 | Fragen | vier Antworten zum Aufklappen |
| 6 | Anfrage | Formular auf Foto |

Am Handy steht unten immer die Leiste „Anrufen“ und „Garten anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Feldahorn Gärten“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Leistungen, Tipps im Gartenjahr, Aussagen zum Heckenschnitt (Bundesnaturschutzgesetz § 39: starker Rückschnitt nur 1. Oktober bis Ende Februar), Ablauf. Fotos durch eigene Gärten ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `held` | Declan Sun | https://images.unsplash.com/photo-1759390304699-5c389476ca80 |
| `terrasse` | Alen Rojnić | https://images.unsplash.com/photo-1623625434531-d130448273c1 |
| `weg` | Annie Tray-Gavin | https://images.unsplash.com/photo-1700689807667-82630348b301 |
| `hecke` | Haydon | https://images.unsplash.com/photo-1725630810343-b89b40e0079a |
| `holzdeck` | Point3D Commercial Imaging Ltd. | https://images.unsplash.com/photo-1656646549569-e3ad3ff8f9f9 |
| `fruehling` | Jonathan Kemper | https://images.unsplash.com/photo-1597868165956-03a6827955b1 |
| `sommer` | Annie Spratt | https://images.unsplash.com/photo-1621584283425-0bba91b3b192 |
| `herbst` | Sandie Clarke | https://images.unsplash.com/photo-1611843467160-25afb8df1074 |
| `winter` | Annie Spratt | https://images.unsplash.com/photo-1579847621287-31060b612d1d |
| `gaertner` | Noorulabdeen Ahmad | https://images.unsplash.com/photo-1637531347055-4fa8aa80c111 |

## Schriften

Gabarito, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
