# Vorlage „Eisdiele“

Startseite für eine Eisdiele, dazu Impressum und Datenschutz.
Fantasie-Marke „Eisdiele Zwei Kugeln“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Eistheke im Vollbild |
| 2 | Sorten | zehn Sorten antippen, das Foto der Sorte wischt herein, die Kugeln und die Schokosoße werden zusammengerechnet |
| 3 | Becher | drei Becher mit Foto und Preis |
| 4 | Zeiten | Eis vor blauem Himmel im Vollbild |
| 5 | Eiswagen | Anfrage für Feste |

Am Handy steht unten immer die Leiste „Anrufen“ und „Eiswagen anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Eisdiele Zwei Kugeln“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Sorten, Kennzeichnung vegan und Nüsse, Zutaten- und Allergenliste nach LMIV, Kugelpreis (`KUGEL` in `assets/js/main.js` und in der Hauptzeile), Soßenpreis, Becher und Preise, Saison, Bedingungen des Eiswagens. „Eigene Herstellung“ nur, wenn es stimmt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `mango` | Prchi Palwe | https://images.unsplash.com/photo-1591677445540-08028eeb3021 |
| `vanille` | Vendela Larsson | https://images.unsplash.com/photo-1568903880699-b53f3e0c2b96 |
| `schokolade` | David Trinks | https://images.unsplash.com/photo-1761281116743-f5112b4c5219 |
| `erdbeer` | Elena Oparina | https://images.unsplash.com/photo-1566746878854-d4f4fbd11941 |
| `pistazie` | Jason Richard | https://images.unsplash.com/photo-1603736029103-dafad0eb0906 |
| `minze` | 一宿秋 moira | https://images.unsplash.com/photo-1562812018-e84e725bc968 |
| `nuss` | Liana S | https://images.unsplash.com/photo-1773694725698-89c5a0b2ae1b |
| `zitrone` | Liana S | https://images.unsplash.com/photo-1787307320279-75d6d58c0748 |
| `heidel` | Elena Leya | https://images.unsplash.com/photo-1684135347630-82c37ed5c7b8 |
| `strazia` | Krisztina Papp | https://images.unsplash.com/photo-1561845730-208ad5910553 |
| `held` | wu yi | https://images.unsplash.com/photo-1717853411695-c9f844e1df46 |
| `himmel` | An Shved | https://images.unsplash.com/photo-1782381513962-6395e8ea4de1 |
| `coupe` | Sebastian Coman Photography | https://images.unsplash.com/photo-1579954115567-dff2eeb6fdeb |
| `schoko` | Oddfellows Ice Cream | https://images.unsplash.com/photo-1636696301991-3e176a6b77dc |
| `waffel` | Crystal Stone | https://images.unsplash.com/photo-1782861162217-a69b974cacb6 |
| `huetchen` | Candy Zimmermann | https://images.unsplash.com/photo-1589378884250-431463f05637 |

## Schriften

Shrikhand, Urbanist, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
