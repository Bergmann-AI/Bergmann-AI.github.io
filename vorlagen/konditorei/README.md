# Vorlage „Konditorei“

Startseite für Konditoreien und Tortenbäcker, dazu Impressum und Datenschutz.
Fantasie-Marke „Konditorei Zuckerbäcker Lind“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Tortenstück im Vollbild |
| 2 | Torte bauen | Sorte und Etagen wählen, das Foto der Torte wechselt, Preis und Stückzahl rechnen mit |
| 3 | Aus der Theke | fünf Kuchen neben Foto |
| 4 | Bestellen | drei Schritte vor Foto im Vollbild |
| 5 | Torte bestellen | Formular, die gebaute Torte wird übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Torte bestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Konditorei Zuckerbäcker Lind“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Rezepte, Allergene (müssen im Laden ausliegen), Stückzahl je Etage, Preise und Bestellfristen. Schwarzwälder enthält Alkohol, der Hinweis steht dabei. Die Tortenfotos sind Beispiele und werden durch eigene Torten ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `t_kirsch` | Vasanth Kumar | https://images.unsplash.com/photo-1779282312464-d556d852daa4 |
| `t_himbeer` | Aneta Voborilova | https://images.unsplash.com/photo-1615735486329-c61cd40bfcc6 |
| `t_nuss` | Olga Petnyunene | https://images.unsplash.com/photo-1713274788200-3ebde5262387 |
| `t_zitrone` | Büşra Salkım | https://images.unsplash.com/photo-1710362778452-07fabf048bb1 |
| `stueck` | Crazy Cake | https://images.unsplash.com/photo-1615200961517-d347f6f919ef |
| `theke` | Jessie Maxwell | https://images.unsplash.com/photo-1762922425248-2ef724c3ceb0 |
| `kaese` | Liana S | https://images.unsplash.com/photo-1793301730147-116b6e33ed46 |

## Schriften

Josefin Slab, Alata, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
