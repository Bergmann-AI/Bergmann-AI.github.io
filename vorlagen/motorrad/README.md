# Vorlage „Motorradwerkstatt“

Startseite für Motorradwerkstätten, dazu Impressum und Datenschutz.
Fantasie-Marke „Motorradwerkstatt Kaltstart“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Schrauben bei Nacht im Vollbild |
| 2 | Fehlersuche | vier Lagen von Leerlauf bis Vollgas, je ein Foto, Ursache und Preis |
| 3 | Inspektion | Kilometerzähler mit Walzen, fällige Teile und Summe |
| 4 | Preise | sechs Preise vor Foto im Vollbild |
| 5 | Termin | Formular, Kilometerstand und Teile werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Motorradwerkstatt Kaltstart“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Intervalle nach Herstellerangabe, Zeiten. Der Rechner nutzt Durchschnittswerte. Auf zwei Fotos sind Markennamen am Motorrad zu sehen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `g_uhren` | Ronnzy Moto | https://images.unsplash.com/photo-1783791088629-4416996e69d7 |
| `g_lenker` | Ronnzy Moto | https://images.unsplash.com/photo-1769539228491-a9b9f5508fe8 |
| `g_strasse` | Gijs Coolen | https://images.unsplash.com/photo-1588756681780-9d5859fc2ca0 |
| `g_fahrt` | Gerhard Siebert | https://images.unsplash.com/photo-1598548841213-9cdbcdf8ec47 |
| `schrauben` | Angry._.Kat | https://images.unsplash.com/photo-1636761358757-0a616eb9e17e |
| `halle` | Mick Haupt | https://images.unsplash.com/photo-1650569663338-f6921d483868 |
| `zylinder` | Mufid Majnun | https://images.unsplash.com/photo-1623220940666-f4bcc07aaed9 |

## Schriften

Fugaz One, Chivo, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
