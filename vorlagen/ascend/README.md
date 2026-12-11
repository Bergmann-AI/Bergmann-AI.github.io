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

Die Szene ist three.js r143 (fest, die Shader hängen an dieser Version), Lenis für weiches Scrollen. Beides kommt per CDN (unpkg), der Draco-Decoder von gstatic, Schrift Inter von Google Fonts, die drei 3D-Dateien vom getlayers-Speicher.

## Wo vom Wortlaut der Vorgabe abgewichen wurde

- **Ebenen der Szene** (in der Vorgabe offen): Planet, Wolken und Halo im Hauptdurchgang. Sterne, goldene Marker und Staub laufen durch die Glow-Kette mit Gamma vor dem Glow. In der Kette mit Glow vor Gamma bilden dunkle Verläufe in 8 Bit Treppenstufen und Kästen um jeden Punkt. Der Planet liegt zusätzlich unbeleuchtet in der Glow-Kette: Er verdeckt dort die Sterne hinter sich, und sein Rand leuchtet.
- Der Schlussdurchgang liest pro Bild den Puffer, in dem jede Kette wirklich fertig ist. Die Glow-Kette wechselt ihre Puffer jedes Bild, ein fester `renderTarget1` würde flackern.
- Pixeldichte höchstens 2.
- Der Halo erscheint erst mit dem Planeten.
- Die Navigation liegt über dem nach oben verschobenen Hero-Block, sonst ließen sich die Links nicht anklicken.
- Die Balken im Dashboard wachsen, sobald das Dashboard ins Bild kommt, nicht schon beim Laden.
- Fußzeile mit leichtem Textschatten, damit sie über dem hellen Planeten lesbar bleibt.

## Vor einem echten Einsatz

- Für eine deutsche Kundenseite Schrift, three.js, Lenis und Decoder selbst hosten. Laden von fremden Servern ohne Einwilligung ist nach DSGVO heikel. Dazu Impressum und Datenschutz ergänzen.
- `<meta name="robots" content="noindex, nofollow">` entfernen, wenn die Seite gefunden werden soll.
- Kleine graue Schrift (`--muted-2`, Logo-Leiste, Copyright) liegt mit etwa 4,4 : 1 knapp unter 4,5 : 1.
- Die Texturen im Planetenmodell sind 6000 × 6000 Pixel groß. WebGL 1 verkleinert sie beim Laden auf 4096, das kostet kurz Rechenzeit.

## Neu: Chat (11.12.2026)

- Unten rechts der Knopf „Ask a question“ (Ascend Assistant). „Talk to Sales“ öffnet denselben Chat.
- **Er arbeitet mit der Seite:** „What can Ascend do for me?“ fragt, was der Besucher verbessern will (Abläufe automatisieren, mehr
  Leads, Zahlen live, mehrere Länder, Sicherheit), und markiert die passenden Karten unter Features mit „Matches your goal“.
  Per Link: `?goal=Seamless%20leads` (Überschriften der Karten, mit Komma mehrere).
- **Kein Formular auf der Seite:** Offene Fragen, Preis-Anfragen und „Start free“ gehen per E-Mail (`mailto:` mit der Frage im Text).
  `hello@example.com` durch die echte Adresse ersetzen. Preise stehen nicht auf der Seite, das sagt der Chat auch so.
- Die Kennzahlen der Seite (11k+ Teams, $2.1B) nennt der Chat bewusst nicht: Sie stammen aus der Vorgabe und sind nicht echt.

Code: `assets/js/berater.js` und `assets/css/berater.css` (in allen Vorlagen gleich), Farben über die Variablen `--berater-*`
im `<style>` der Seite. Was der Chat sagt, steht nur im Block `<script type="application/json" id="berater-daten">`, hier auf
Englisch wie die Seite. Die festen Wörter der Oberfläche stehen dort unter `"texte"`. Ohne `"endpoint"` antwortet er nur mit Angaben
der Seite und sagt, dass er keine KI ist; mit `"endpoint"` (n8n-Webhook oder Cloudflare Worker) fragt er eine KI. Mehr dazu:
`vorlagen/luxus-scroll/README.md`, Abschnitt „Neu: Chat „Concierge““. Öffnen per Link: `#berater` oder `?berater`.

Noch offen (schon vorher so): Privacy, Terms und Security in der Fußzeile zeigen auf `#top`. Für einen echten Einsatz Impressum und
Datenschutz ergänzen.
