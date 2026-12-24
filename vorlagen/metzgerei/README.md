# Vorlage „Metzgerei“

Startseite für eine Metzgerei, dazu Impressum und Datenschutz.
Fantasie-Marke „Metzgerei Wetzstein“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Theke mit rosa Kacheln, Foto im Vollbild |
| 2 | Waage | Sechs Waren mit Foto, Gewicht und Preis wie an der Theke, Zettel für die Vorbestellung |
| 3 | Mittagstisch | vier Tage im Vollbild |
| 4 | Herkunft | Höfe und Wurstküche |
| 5 | Partyservice | vier Angebote je Person |
| 6 | Vorbestellen | Formular und Zeiten |

Am Handy steht unten immer die Leiste „Anrufen“ und „Vorbestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Metzgerei Wetzstein“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Die Fotos über der Waage sind Beispiele, eigene Ware fotografieren. Preise, Höfe und Entfernungen, Haltung, Alter der Tiere, Wursttage, Mittagstisch, Bestellfristen. Allergene und Zusatzstoffe zum Mittagstisch ergänzen (Pflicht).
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `w_schinken` | Сергей Орловский | https://images.unsplash.com/photo-1524438418049-ab2acb7aa48f |
| `w_salami` | Marshalok Brend | https://images.unsplash.com/photo-1769772619357-216a3085f718 |
| `w_hack` | Andreas Conrad | https://images.unsplash.com/photo-1797674100246-16d03d015dcc |
| `w_rind` | Jonathan Borba | https://images.unsplash.com/photo-1783632666647-8ef115891f69 |
| `w_wurst` | Kelsey Todd | https://images.unsplash.com/photo-1695089028198-80245e2f5d06 |
| `w_schnitzel` | myeong Jan | https://images.unsplash.com/photo-1796224895052-4247681d9175 |
| `held` | Otto Freijser | https://images.unsplash.com/photo-1777799095908-978e9f70a872 |
| `theke` | Dhiemas Afif Febriyan | https://images.unsplash.com/photo-1784807739590-ddb4704d30dc |
| `schneiden` | Iñigo De la Maza | https://images.unsplash.com/photo-1560166444-441876015a70 |
| `schinken` | Jolien Coryn | https://images.unsplash.com/photo-1740586222627-48338edac67d |

## Schriften

Truculenta, Kumbh Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
