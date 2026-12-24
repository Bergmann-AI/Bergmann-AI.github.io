# Vorlage „Bäckerei und Café“

Startseite für eine Bäckerei mit Café, dazu Impressum und Datenschutz.
Fantasie-Marke „Bäckerei Krume“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, „Heute geöffnet“, Altstadt |
| 2 | Aus dem Ofen | Uhrzeiten mit Gebäck. Während der Öffnungszeit steht am passenden Punkt „Jetzt frisch“ |
| 3 | Kruste | Regler von 24 bis 60 Minuten, vier echte Brote von hell bis sehr dunkel wischen ineinander. Der Wunsch steht danach im Formular |
| 4 | Brote | vier Sorten mit Plus und Minus, die Summe rechnet mit |
| 5 | Frühstück | kleine Karte mit Preisen |
| 6 | Besuch | Foto im Vollbild, blaues Schild mit Zeiten und Route |
| 7 | Vorbestellen | Formular, die Bestellung steht schon darin |

Am Handy steht unten immer die Leiste „Anrufen“ und „Brot vorbestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Bäckerei Krume“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Krustenregler (Minuten und Namen in `ST`, eigene Brote fotografieren; geht der Krustenwunsch wirklich?), Backzeiten, Brotsorten, Gewichte und Preise (Text und `data-preis`), Frühstückskarte, Zahl der Plätze, Bestellschluss, Aussagen wie „nur Butter“ und „vegan“, Hinweis zu Allergenen. Grundpreis je Kilogramm nach Preisangabenverordnung prüfen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.
11. **Ofenplan:** Die Uhrzeiten stehen in `index.html` an jeder Zeile zweimal: als Text und in `data-ab` (nur die Stunde).

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `gold` | Tommaso Urli | https://images.unsplash.com/photo-1586765501508-cffc1fe200c8 |
| `hell` | Laura Ockel | https://images.unsplash.com/photo-1592029780368-c1fff15bcfd5 |
| `kraeftig` | Sergio Arze | https://images.unsplash.com/photo-1586444248902-2f64eddc13df |
| `dunkel` | Jonathan Pielmayer | https://images.unsplash.com/photo-1511629036492-6c07153d3e83 |
| `held` | Intrepid | https://images.unsplash.com/photo-1763297014734-e2ac58a6f3c0 |
| `croissant` | Mae Mu | https://images.unsplash.com/photo-1555507036-ab1f4038808a |
| `sauerteig` | Intrepid | https://images.unsplash.com/photo-1763297014734-e2ac58a6f3c0 |
| `roggen` | Wesual Click | https://images.unsplash.com/photo-1509440159596-0249088772ff |
| `koerner` | Wesual Click | https://images.unsplash.com/photo-1509440159596-0249088772ff |
| `hoernchen` | Sandie Clarke | https://images.unsplash.com/photo-1698899720612-dcbf89481ace |
| `kaffee` | Christopher Chung | https://images.unsplash.com/photo-1763647872237-c76e660cf38b |
| `theke` | Elisha Terada | https://images.unsplash.com/photo-1711672284661-bd70e38f31b2 |
| `bar` | Nafinia Putra | https://images.unsplash.com/photo-1453614512568-c4024d13c247 |

## Schriften

Young Serif, Hanken Grotesk, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
