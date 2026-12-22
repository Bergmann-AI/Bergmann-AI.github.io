# Vorlage „Autohaus hell“

Weiße, sehr ruhige Seite für einen Händler mit wenigen, teuren Autos. Sie nutzt denselben Seedance-Film wie die Vorlage „Autohaus“, aber auf weißem Grund.
Fantasie-Marke „Solitär Automobile“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

**Idee:** Ein Solitär ist der einzelne Stein im Ring. Hier ist es das Auto auf seiner Scheibe. Alles steht auf einer Mittelachse, Fotos öffnen sich von der Mitte aus.
Zurückhaltung nach dem Vorbild großer Luxusmarken: viel Weiß, wenige Farben, große Fotos, wenig Text.

**Ansehen:** über einen Server mit Range-Anfragen öffnen (GitHub Pages und Cloudflare Pages können das). Der einfache
`python3 -m http.server` kann es nicht: Dann bleibt der Film zum Scrollen auf dem ersten Bild stehen.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg „Ausgesuchte Automobile in Halle (Westf.)“ | Film „Aufbau“ auf Weiß: Das Auto setzt sich auf der Scheibe zusammen, bleibt sechs Sekunden stehen, blendet in die leere Scheibe und beginnt von vorn. Pause-Knopf. |
| 2 | „Sechs Autos in Weiß“ | Drei Namen links, drei rechts, das Foto in der Mitte. Klick oder Pfeiltasten wechseln das Auto. Am Handy stehen alle untereinander. |
| 3 | „Ansehen bei Tageslicht“ | Großes Foto, kurzer Text |
| 4 | „Nehmen Sie Platz zur Probefahrt“ | Runder Film folgt dem Scrollen, vom Heck bis hinter das Lenkrad. Der Messingreif schließt sich dabei. |
| 5 | „Service für Ihr Auto“ | Werkstatt, Einlagerung, Aufbereitung |
| 6 | „Kaufen und verkaufen“ | Sechs Punkte zum Aufklappen |
| 7 | „Termin vereinbaren“ | Formular, Zeiten, Adresse |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin“. Der Knopf „Frage stellen“ beantwortet feste Fragen (ohne KI, ohne fremden Dienst).
Bei „Bewegung reduzieren“ (Systemeinstellung) laufen keine Filme von selbst, es stehen Standbilder da.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Solitär“ ersetzen, dazu `assets/img/favicon.svg`.
2. **Farbe:** in `assets/css/style.css` oben im Block `:root`. Der Grund `--bg` muss reines Weiß bleiben, sonst sieht man die Kante des Films.
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **E-Mail:** `data-empfaenger` am `<main>` in `index.html` und die Adresse im Impressum. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Zeiten und Adresse:** im Abschnitt `#termin`, in der Fußzeile und im Block `#berater-daten` gleich halten.
6. **Autos:** im Abschnitt `#autos`. Zu jedem Auto gehören ein Knopf (Name) und eine Tafel (Foto, Daten). `aria-controls` am Knopf ist die `id` der Tafel. Die Aufteilung ist für sechs Autos gebaut, drei je Seite.
7. **Zusagen bestätigen lassen:** Alles, was die Seite verspricht, muss der Betrieb so anbieten: Suchauftrag, Einlagerung mit Batterie und Reifendruck, Werkstatt auch für fremde Autos, Lieferung im geschlossenen Anhänger, Gutachter mitbringen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht. Vorschaubild (1200 × 630) und Firmendaten (`AutoDealer`) erst mit echten Angaben ergänzen.

## Vor dem Start klären (keine Rechtsberatung)

- **Neuwagen:** Für neue Pkw gelten Pflichtangaben zu Verbrauch, CO₂ und Energieklasse (Pkw-EnVKV). Alle Beispiele hier sind Gebrauchte.
- **Finanzierung:** Wer Kredite vermittelt, braucht in der Regel eine Erlaubnis nach § 34c GewO. Ohne sie den Punkt „Finanzieren“ und die Chat-Antwort löschen.
- **Preise:** Endpreise mit Mehrwertsteuer. Bei Differenzbesteuerung (§ 25a UStG) darf keine Mehrwertsteuer ausgewiesen werden.
- **Automarken:** Im Film sind Ferrari-Zeichen zu sehen (Heck, Lenkrad), auf den Fotos weitere Marken. Namen und Fotos nur für Autos zeigen, die der Betrieb wirklich verkauft, und nicht wie ein Vertragshändler auftreten.

## Filme

Beide Filme stammen aus dem Seedance-Film des Inhabers (mit KI erzeugt, 720 × 1280), Bild für Bild auf 1080 Pixel Breite hochgerechnet (waifu2x, Foto-Modell).

| Datei | Inhalt |
|---|---|
| `aufbau.mp4` | 1080 × 1560, 60 Bilder pro Sekunde, 7,3 Sekunden. Der dunkle Raum rund um die Scheibe ist durch reines Weiß ersetzt, der Messingreif ist gezeichnet. |
| `rundgang.mp4` | 1080 × 1080, vom Heck ins Cockpit, jedes 2. Bild ein Schlüsselbild, damit das Scrollen nicht ruckelt. |

Neuer Film für den Rundgang (Quadrat, ohne Ton):

```bash
ffmpeg -i neu.mp4 -an -vf "crop=iw:iw,scale=1080:1080" -c:v libx264 -crf 24 -preset slow -g 2 -bf 0 -pix_fmt yuv420p -movflags +faststart rundgang.mp4
```

Ein neuer Film für den Einstieg braucht einen weißen Hintergrund. Danach die Standbilder ersetzen (`aufbau-start`, `aufbau-ende`, `rundgang-start`, `rundgang-ende`).

## Fotos

Alle von Unsplash (Unsplash-Lizenz, Nennung nicht Pflicht). Lesbare Kennzeichen sind neutral überdeckt oder abgeschnitten. Die Namen der Fotografen fehlen noch: auf der Fotoseite nachsehen und nachtragen.

| Datei | Foto-Nummer |
|---|---|
| `bugatti-chiron` | `1600712242805-5f78671b24da` |
| `rolls-royce-wraith` | `1631295868223-63265b40d9e4` |
| `mclaren-720s` | `1542362567-b07e54358753` |
| `aston-martin-vanquish-volante` | `1469285994282-454ceb49e63c` |
| `lamborghini-huracan` | `1580414057403-c5f451f30e1c` |
| `bmw-m5` | `1616455579100-2ceaa4eb2d37` |
| `haus` | `1583121274602-3e2820c69888` |
| `werkstatt` | `1595787142842-7404bc60470d` |
| `einlagerung` | `1526726538690-5cbf956ae2fd` |
| `aufbereitung` | `1520340356584-f9917d1eea6f` |

Fotos des Kunden: alle Autos am selben Platz, bei gleichem Licht, Querformat 3:2. Alle Größen erzeugt `bilder.py machen` aus dem Skill website-bilder.

## Schriften

Belleza für Überschriften, Hanken Grotesk für Text und Zahlen (beide SIL Open Font License), selbst gehostet in `assets/fonts`.
