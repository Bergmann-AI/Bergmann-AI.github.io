# Vorlage „Tischlerei“

Startseite für eine Tischlerei, dazu Impressum und Datenschutz.
Fantasie-Marke „Tischlerei Kernholz“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, Text links |
| 2 | Arbeiten | drei hohe Fotos randlos nebeneinander: Küchen, Treppen, Einbauschränke. Klick füllt das Formular vor |
| 3 | Holz | Reiter mit vier Holzarten: Foto der Maserung, Eigenschaften, Einsatz |
| 4 | Regalplaner | Regal aus Formeln, drehbar: Breite, Höhe, Böden und Holz einstellen, Preisrahmen rechnet mit, die Maße stehen danach im Formular |
| 5 | Ablauf | vier Schritte mit Fotos aus der Werkstatt |
| 6 | Werkstatt | Foto im Vollbild, Zeiten, Route |
| 7 | Anfrage | Möbel, Holz, Maße und drei kurze Fragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Möbel anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Tischlerei Kernholz“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Regalplaner: Grundbetrag und Holzpreise (`GRUND`, `HOLZ` in `assets/js/main.js`) sind Beispielwerte, das Regal ist gerechnet. Leistungen, Holzarten und Aussagen dazu, fester Preis nach der Zeichnung, Ablauf, Zeiten. Die Fotos zeigen fremde Arbeiten: vor dem Start unbedingt durch eigene ersetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `r_eiche` | Pickawood | https://images.unsplash.com/photo-1593430980369-68efc5a5eb34 |
| `r_nuss` | Declan Sun | https://images.unsplash.com/photo-1730165867812-913d003b75c2 |
| `r_kiefer` | Pickawood | https://images.unsplash.com/photo-1594620302200-9a762244a156 |
| `r_ahorn` | Pickawood | https://images.unsplash.com/photo-1604062527894-55b0712bbee3 |
| `held` | Bailey Alexander | https://images.unsplash.com/photo-1631396326838-de37e5f8bcbc |
| `kueche` | GoodLifeConstruction | https://images.unsplash.com/photo-1771371282665-545256b20dca |
| `treppe` | Jones Lee | https://images.unsplash.com/photo-1777811146491-8b391f5e25ab |
| `schrank` | Frames For Your Heart | https://images.unsplash.com/photo-1512916194211-3f2b7f5f7de3 |
| `eiche` | Zoshua Colah | https://images.unsplash.com/photo-1763392199096-6efd9d28d8cc |
| `nussbaum` | Askara Svarga | https://images.unsplash.com/photo-1724918108497-160360dbedfe |
| `kiefer` | Stephanie Moody | https://images.unsplash.com/photo-1564512533667-015a90133f04 |
| `ahorn` | simon | https://images.unsplash.com/photo-1611072337226-1140ab367200 |
| `anreissen` | Craft Kitties | https://images.unsplash.com/photo-1659930087003-2d64e33181f7 |
| `hobel` | Mike Kenneally | https://images.unsplash.com/photo-1414497729697-b8555ba6c1cc |
| `stecheisen` | Dominik Scythe | https://images.unsplash.com/photo-1497219055242-93359eeed651 |
| `drehen` | Austin Ramsey | https://images.unsplash.com/photo-1611021061271-d13576f6bc34 |
| `werkstatt` | Adam Patterson | https://images.unsplash.com/photo-1590880795696-20c7dfadacde |

## Schriften

Bricolage Grotesque, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
