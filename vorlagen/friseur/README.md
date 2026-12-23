# Vorlage „Friseursalon“

Startseite für Friseursalons, dazu Impressum und Datenschutz.
Fantasie-Marke „Dutt Friseure“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Haarknoten im Vollbild, der Pinsel trägt Farbe auf, fünf Töne, auch gemischt |
| 2 | Preise | Haarlänge wählen, Leistungen anhaken, Summe und Dauer |
| 3 | Wann wieder? | Balken zeigen, wie lange was hält |
| 4 | Allergietest | 48 Stunden vor der ersten Farbe |
| 5 | Salon | Raumfoto mit Zeiten und Anfahrt |
| 6 | Anfrage | Formular, die Auswahl ist eingetragen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Dutt Friseure“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise, Dauer, Zeiten, Altersgrenze und Ablauf beim Allergietest. Die Haarfarben sind aus einem Foto errechnet und zeigen kein Kundenergebnis: durch eigene Fotos ersetzen oder so benennen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `natur` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `kupfer` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `kirsche` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `platin` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `espresso` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `mint` | Kasia Serbin | https://images.unsplash.com/photo-1588075438444-11018654f08d |
| `waschen` | Lindsay Cash | https://images.unsplash.com/photo-1634449571010-02389ed0f9b0 |
| `foehnen` | Adam Winger | https://images.unsplash.com/photo-1580618672591-eb180b1a973f |
| `salon` | Benyamin Bohlouli | https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6 |

## Schriften

Gloock, Ysabeau, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
