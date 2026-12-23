# Vorlage „Kaffeerösterei und Café“

Startseite für Kaffeeröstereien mit Laden oder Café, dazu Impressum und Datenschutz.
Fantasie-Marke „Erster Knack Kaffeerösterei“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Kaffeebohnen im Vollbild: Röstgrad am Regler, beim ersten Knack ruckt das Bild |
| 2 | Bohnen | vier Sorten mit Kilopreis, Mengen gehen ins Formular |
| 3 | Zubereitung | Gramm, Wasser, Zeit und Mahlgrad je Methode und Tassenzahl |
| 4 | Röstkurs | Trommelröster im Vollbild |
| 5 | Laden | Vorbestellung und Öffnungszeiten |

Am Handy steht unten immer die Leiste „Anrufen“ und „Bohnen vorbestellen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Erster Knack Kaffeerösterei“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Sorten, Preise, Grundpreis je Kilo, Temperaturen und Minuten der eigenen Rösterei, Kurstermine. Die Farben der Röstgrade sind aus einem Foto gerechnet: am besten fünf eigene Fotos je Röstgrad einsetzen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `roh` | Alexas_Fotos | https://images.unsplash.com/photo-1785288661906-9c71358c5785 |
| `gelb` | Alexas_Fotos | https://images.unsplash.com/photo-1785288661906-9c71358c5785 |
| `hell` | Alexas_Fotos | https://images.unsplash.com/photo-1785288661906-9c71358c5785 |
| `mittel` | Alexas_Fotos | https://images.unsplash.com/photo-1785288661906-9c71358c5785 |
| `dunkel` | Alexas_Fotos | https://images.unsplash.com/photo-1785288661906-9c71358c5785 |
| `trommel` | Yanapi Senaud | https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb |
| `cafe` | Janosch Lino | https://images.unsplash.com/photo-1544031064-9de80864ade5 |

## Schriften

Stardos Stencil, Andada Pro, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
