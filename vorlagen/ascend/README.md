# Vorlage „Ascend“

SaaS-Landingpage für ein ausgedachtes Produkt „Ascend“, nachgebaut nach einer genauen Vorgabe (Dezember 2026). Eine einzige Datei `index.html`, kein Build-Schritt. Englische Texte, Inhalte und Zahlen stammen wörtlich aus der Vorgabe und sind nicht echt.

**Ansehen:** über einen Server öffnen, z. B. `python3 -m http.server` im Repo-Ordner und dann `http://localhost:8000/vorlagen/ascend/`. Per Doppelklick lädt die 3D-Szene nicht, weil der Browser Module nur über einen Server lädt.

## Aufbau

| Nr. | Abschnitt | Planet dahinter |
|---|---|---|
| 1 | Hero „Scale Smarter, Not Harder“ mit Logo-Leiste | riesig und tief, steigt nach dem Laden einmal auf |
| 2 | Features, sechs Glas-Karten | zoomt heraus, schwenkt nach links |
| 3 | Dashboard und vier Kennzahlen | schwenkt nach rechts |
| 4 | Abschluss-Karte und Fußzeile | kommt mittig zur Ruhe |

Die Szene ist three.js r143 (fest, die Shader hängen an dieser Version), Lenis für weiches Scrollen. Beides kommt per CDN (unpkg), Schrift Inter von Google Fonts. Die 3D-Dateien liegen in `assets/`.

## Wo vom Wortlaut der Vorgabe abgewichen wurde

- **Ebenen der Szene** (in der Vorgabe offen): Planet, Wolken und Halo im Hauptdurchgang. Sterne, goldene Marker und Staub laufen durch die Glow-Kette mit Gamma vor dem Glow. In der Kette mit Glow vor Gamma bilden dunkle Verläufe in 8 Bit Treppenstufen und Kästen um jeden Punkt. Der Planet liegt zusätzlich unbeleuchtet in der Glow-Kette: Er verdeckt dort die Sterne hinter sich, und sein Rand leuchtet.
- Der Schlussdurchgang liest pro Bild den Puffer, in dem jede Kette wirklich fertig ist. Die Glow-Kette wechselt ihre Puffer jedes Bild, ein fester `renderTarget1` würde flackern.
- Pixeldichte höchstens 2.
- Der Halo erscheint erst mit dem Planeten.
- **3D-Dateien selbst gehostet und verkleinert:** Die Originale vom getlayers-Speicher haben drei Texturen mit je 6000 × 6000 Pixeln. Die Seite brauchte beim Laden rund 1,3 GB Speicher, Handys stürzten ab. Jetzt liegen in `assets/` dieselben Modelle ohne Draco-Komprimierung: `planet-4k.glb` für den Desktop (4096, so viel zeigte WebGL 1 vorher ohnehin), `planet-2k.glb` für Handys und Tablets (2048), dazu `planet-lights-2k.glb` und `planet-clouds.png`. Der Planet braucht jetzt rund 260 MB statt rund 1100 MB. Erzeugt mit gltf-transform (`textureCompress`, WebP, Lanczos).
- Verliert das Handy die 3D-Grafik trotzdem, blendet die Seite den Planeten aus und bleibt bedienbar.
- Die Navigation liegt über dem nach oben verschobenen Hero-Block, sonst ließen sich die Links nicht anklicken.
- Die Balken im Dashboard wachsen, sobald das Dashboard ins Bild kommt, nicht schon beim Laden.
- Fußzeile mit leichtem Textschatten, damit sie über dem hellen Planeten lesbar bleibt.

## Vor einem echten Einsatz

- Für eine deutsche Kundenseite Schrift, three.js, Lenis und Decoder selbst hosten. Laden von fremden Servern ohne Einwilligung ist nach DSGVO heikel. Dazu Impressum und Datenschutz ergänzen.
- `<meta name="robots" content="noindex, nofollow">` entfernen, wenn die Seite gefunden werden soll.
- Kleine graue Schrift (`--muted-2`, Logo-Leiste, Copyright) liegt mit etwa 4,4 : 1 knapp unter 4,5 : 1.
