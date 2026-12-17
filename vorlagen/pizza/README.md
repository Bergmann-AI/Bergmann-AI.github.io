# Vorlage „Pizza“

Dunkle, edle Seite für eine Pizzeria mit Steinofen. Feuerrot als einzige Akzentfarbe, zwei Videos ohne Ton, keine Scroll-Animationen.
Fantasie-Marke „Fiamma“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg „Neapolitanische Pizza aus dem Steinofen.“ | Video „Käsezug“ im Vollbild: Ein Stück wird herausgezogen, bleibt kurz stehen, blendet über Schwarz und beginnt von vorn. Pause-Knopf unten rechts. „Heute geöffnet bis …“ rechnet die Seite selbst aus. |
| 2 | „Frisch aus dem Steinofen“ | Text links, Video „Aus dem Ofen“ rechts. Es läuft einmal ab, sobald es zu sehen ist, und beim nächsten Hinsehen wieder von vorn. |
| 3 | Speisekarte | Reiter „Pizza“ und „Antipasti & Dolci“ (gleitende Markierung), Foto mit drei Pizzen rechts |
| 4 | „Abholen oder liefern lassen“ | Abholzeit, Liefergebiet, Lieferkosten, Lieferzeiten, Buttons „Online bestellen“ und „Anrufen“, Foto Pizzakarton rechts |
| 5 | „Tisch reservieren“ | Adresse groß gesetzt, „Route planen“, Reservieren per Telefon, Öffnungszeiten (der heutige Tag ist markiert) |

Am Desktop passt jeder Abschnitt genau auf einen Bildschirm (1440 × 900). Text steht immer links, Bild rechts, auf demselben Raster.
Am Handy steht unten immer die Leiste „Anrufen“ und „Pizza bestellen“.
Bei „Bewegung reduzieren“ (Systemeinstellung) laufen keine Videos von selbst, es stehen Standbilder da. Die Play-Knöpfe starten sie auf Wunsch.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Fiamma“ ersetzen (Logo `marke__wort`, `<title>`, Beschreibung, Fußzeile). Logo als SVG an die Stelle von `marke__wort` setzen, wenn der Kunde eins hat. `assets/img/favicon.svg` ersetzen.
2. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
3. **Bestellen:** `https://bestellen.example/fiamma` durch den echten Bestell-Link ersetzen (Lieferdienst, eigener Shop). Gibt es keinen, den Button „Online bestellen“ löschen und „Pizza bestellen“ (Kopf, Einstieg, Handy-Leiste) auf `tel:` setzen.
4. **Öffnungszeiten:** an zwei Stellen gleich halten:
   - in `index.html` im Block `#besuch` (Liste) und im Einstieg (`data-heute`, Text ohne JavaScript),
   - in `assets/js/main.js` oben in `ZEITEN` (0 = Sonntag, `null` = Ruhetag). Daraus rechnet die Seite „Heute geöffnet bis …“ und markiert den heutigen Tag.
5. **Liefern:** Abholzeit, Liefergebiet, Mindestbestellwert, Lieferkosten und Lieferzeiten in `#liefern` nur mit Angaben des Kunden füllen. Liefert der Betrieb nicht, den Abschnitt zu „Abholen“ kürzen.
6. **Adresse:** Straße und Ortsteil in Einstieg, `#besuch` und Fußzeile. Den Link „Route planen“ auf die echte Adresse setzen.
7. **Gerichte und Preise:** in `index.html` im Abschnitt `#karte`. Preise immer als Endpreis mit Mehrwertsteuer. Vegetarisch oder vegan mit `etikett` markieren. Bei mehr als sechs Pizzen passt die Karte nicht mehr auf einen Bildschirm: dann einen dritten Reiter anlegen (z. B. „Pizza bianca“) statt die Liste zu verlängern.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis` (Speisekarte, Liefern, Fußzeile).
9. **Impressum und Datenschutz:** mit den echten Angaben füllen. Kommt ein Dienst dazu (Karte, Chat, Bestell-Widget), die Datenschutzerklärung anpassen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Bilder und Videos

Alles Material stammt aus dem Briefing (Kling-Videos und zwei ChatGPT-Bilder). Für einen echten Kunden durch eigene Fotos und Videos ersetzen,
mit denselben Dateinamen.

| Datei | Herkunft | Wo |
|---|---|---|
| `held-1920.mp4`, `held-1920-av1.mp4` | Video „Käsezug“, 1920 × 1080, ohne Ton | Einstieg, Bildschirme ab 601 px |
| `held-hoch-864.mp4`, `held-hoch-864-av1.mp4` | derselbe Film, hochkant geschnitten | Einstieg am Handy |
| `ofen-1920.mp4`, `ofen-1920-av1.mp4` | Video „Aus dem Ofen“, 1920 × 1080, ohne Ton | Steinofen ab 601 px |
| `ofen-quadrat-864.mp4` | derselbe Film, quadratisch | Steinofen am Handy |
| `karte-pizzen-*` | Bild „drei Pizzen“ (Margherita, Salame, Funghi), quadratisch geschnitten | Speisekarte |
| `liefern-karton-*` | Bild „Pizza im Karton vor dem Ofen“ | Liefern |

Die Standbilder (`held-start`, `held-ende`, `ofen-start`, `ofen-ende` und die Handy-Schnitte) sind Bilder aus den Videos und stehen da, bis das Video läuft.
Neue Videos: ohne Tonspur, H.264 mit `-movflags +faststart`, dazu eine AV1-Fassung (die Seite nimmt sie nur, wo das Gerät sie sparsam abspielt).

Neue Fotos immer über website-bilder erzeugen, z. B.:

```bash
python3 -I <website-bilder>/scripts/bilder.py machen foto.jpg --slot halb --name karte-pizzen \
  --ziel vorlagen/pizza/assets/img --format 1:1 --alt "Drei Pizzen auf dem Tisch"
```

**Bildschärfe:** Videos 1080p und Bilder mit 1024 bzw. 1536 px reichen für Handy und normale Bildschirme. Auf großen Bildschirmen mit doppelter Pixeldichte wirken sie leicht weich. Mit Originalen ab 2560 px (Fotos) bzw. 4K (Videos) wird die Seite schärfer.

## Farben und Schriften

Farben nur als Rollen im `:root`-Block von `assets/css/style.css` (Grund, Fläche, Linie, Text, Nebentext, Link, Akzent). Für einen Kunden nur diesen Block anpassen und mit `farben.py pruefen --css` prüfen.
Ein Formular gibt es nicht. Kommt eins dazu, eine Fehlerfarbe ergänzen, die sich vom Link unterscheidet.

Bodoni Moda (Überschriften) und Schibsted Grotesk (Text), beide unter SIL Open Font License, selbst gehostet in `assets/fonts`.
