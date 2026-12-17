# Fatos Softa – Hair & Beauty Salon, Steinhagen

Website-Entwurf für den Salon (auch „Hairdesign Softa“, Planity-Name). Reines HTML, CSS und JavaScript, kein Build-Schritt, nichts wird von fremden Servern geladen (Schriften liegen im Ordner).

Stand: 17.12.2026, Entwurf. Die Seite steht auf `noindex`, bis der Kunde sie freigibt.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite (alle Abschnitte) |
| `impressum.html`, `datenschutz.html` | Entwürfe, gelb markierte Felder fehlen noch |
| `assets/css/style.css` | Farben (Tokens oben in `:root` und `.dunkel`), Layout, Bewegung |
| `assets/js/main.js` | Öffnungszeiten-Status, Menü, Handy-Leiste, Videos, Laser-Reiter |
| `assets/img/` | Fotos als AVIF und WebP in mehreren Größen, Favicon, OG-Bild |
| `assets/video/` | drei Videos aus den Bildschirmaufnahmen des Kunden (H.264, ohne Ton) |
| `assets/fonts/` | Playfair Display und Montserrat (WOFF2, OFL-Lizenz liegt dabei) |

Abschnitte der Startseite: Einstieg (PC: Foto vom Empfang, Handy: Video „Buch dein Termin“) · Öffnungszeiten und Kontakt · Leistungen · Looks · Gentlemen Headspa · Team · Laser-Preise · Weihnachts-Gutscheine · Abschluss.

## Pflege

**Öffnungszeiten ändern:** an zwei Stellen gleich halten.
1. `index.html`, Abschnitt `#besuch`: Tabelle „Normale Öffnungszeiten“ und der Kasten „Im Dezember länger geöffnet“.
2. `assets/js/main.js`, ganz oben: `NORMAL`, `DEZEMBER`, `DEZ_VON`, `DEZ_BIS` und `UNKLAR` (Tage, an denen kein „Jetzt geöffnet“ erscheinen soll, z. B. Feiertage).

**Nach dem Dezember:** Der Dezember-Kasten blendet sich nach `DEZ_BIS` selbst aus. Im Einstieg steht ohne JavaScript noch der Dezember-Text (`index.html`, `data-status`): im Januar durch die normalen Zeiten ersetzen.

**Gutscheine:** Der Abschnitt `#gutscheine` hat `data-bis="2026-12-31"` und verschwindet danach von selbst. Für eine neue Aktion Datum und Beträge anpassen.

**Laser-Preise:** stehen in `index.html` im Abschnitt `#laser` (Reiter Damen und Herren).

**Neue Fotos:** mit `bilder.py machen` aus dem Skill website-bilder erzeugen (AVIF und WebP, mehrere Breiten) und den ausgegebenen `<picture>`-Baustein einsetzen.

## Offene Punkte beim Kunden

- **Adresse** (Straße, PLZ) fehlt. Danach: Route-Link, JSON-LD, Impressum und Fußzeile ergänzen.
- **Impressum und Datenschutz:** Name der Inhaberin, Anschrift, E-Mail, USt-ID, Handwerkskammer, Hoster.
- **Zweiter Salon in Quelle** (0521 41775397): soll er auf die Seite?
- **Laser Damen, Paket 6:** In der Liste stand „Pofalte“ doppelt. Auf der Seite steht „Beine + Intim + Bikini + Pofalte + Achseln“ für 280,00 €. Bitte bestätigen. Gibt es Achseln einzeln auch für Damen?
- **Dezember-Zeiten:** gelten sie bis 31.12.? Wie sind 24., 25., 26. und 31.12. geregelt?
- **Gentlemen Headspa:** Preis und Dauer fehlen. Sind Headspa und Laser bei Planity buchbar? Die Termin-Buttons dort führen zu Planity.
- **Gutscheine:** stimmt „im Salon oder telefonisch“?
- **Team:** Die Steckbrief-Bilder enthalten Text und Alter. Sind alle einverstanden, dass sie öffentlich stehen? Ohne Text wären Porträts schöner (es gibt erst drei: Kathi, Giota, Despina; das von Yildiz steht beim Laser). „Gilntiz“ auf Planity ist als Yildiz angenommen, Rojin ist nicht auf der Seite.
- **Fotos:** Alle Bilder sind Handy-Kopien (etwa 830 px breit). Auf großen Bildschirmen wirken sie etwas weich. Bitte Originale schicken (per Mail „Originalgröße“ oder Cloud-Link, nicht per WhatsApp).
- **Logo als SVG:** gibt es eines? Bis dahin steht der Name als Schriftzug.

## Bilder und Videos

Alle Fotos und Videos stammen vom Kunden (Chat vom 17.12.2026). Aus dem Gruppenfoto ist oben der Fernseher abgeschnitten (dort stand privater Text). Das Foto von Yildiz im Laser-Abschnitt ist aus einem Instagram-Screenshot des Salons ausgeschnitten. Die Videos sind Ausschnitte aus Bildschirmaufnahmen, ohne Ton und ohne die schwarzen Ränder.
