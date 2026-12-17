# Vorlage „Soda“

Einseitige Landingpage für ein Getränk mit 3D-Dose und Sortenwechsel, nachgebaut nach einer genauen Vorgabe (10.12.2026).
Eine Datei `index.html`, englische Texte. GSAP, model-viewer, Schriften und alle 3D-Modelle und Bilder kommen von fremden Servern
(cdnjs, unpkg, Google Fonts, getlayers.ai).

## Neu: Chat und Sortenwechsel (11.12.2026)

- Unten rechts der Knopf „Ask a question“ (Soda Assistant). „Contact Us“ oben öffnet denselben Chat.
- **Er arbeitet mit der Seite:** „Show Diet Classic“ und „Show Zero Lime“ wechseln die Dose wie ein Klick auf die Karte.
  Per Link: `?flavor=blue` (wartet, bis die Dosen-Texturen geladen sind).
- **Keine Seite fürs Formular:** Offene Fragen gibt er per E-Mail weiter (`mailto:` mit der Frage im Text). `hello@example.com`
  durch die echte Adresse ersetzen.
- Zutaten, Kalorien und Shop stehen nicht auf der Seite. Darauf antwortet er ehrlich und bietet die E-Mail an.
- Die Karten sind jetzt mit der Tastatur erreichbar (Enter oder Leertaste).

Code: `assets/js/berater.js` und `assets/css/berater.css` (in allen Vorlagen gleich), Farben über die Variablen `--berater-*`
im `<style>` der Seite. Was der Chat sagt, steht nur im Block `<script type="application/json" id="berater-daten">`, hier auf
Englisch wie die Seite. Die festen Wörter der Oberfläche stehen dort unter `"texte"`. Ohne `"endpoint"` antwortet er nur mit Angaben
der Seite und sagt, dass er keine KI ist; mit `"endpoint"` (n8n-Webhook oder Cloudflare Worker) fragt er eine KI. Mehr dazu:
`vorlagen/luxus-scroll/README.md`, Abschnitt „Neu: Chat „Concierge““. Öffnen per Link: `#berater` oder `?berater`.

## Handy (11.12.2026)

Vorher war die Seite fest auf eine Bildschirmhöhe gesperrt: Am Handy war der untere Teil abgeschnitten, und Titel und Menüleiste
ragten seitlich heraus. Jetzt (bis 760 px Breite): senkrecht scrollbar, nie seitlich, Menüleiste ausgeblendet (ihre Links hatten
kein Ziel), Kopfzeile scrollt mit, Titel passen in die Breite.

## Vor einem Einsatz unbedingt

1. **Dose und Dosenbilder zeigen die Verpackung einer echten Marke** („Guaraná“, „Original do Brasil“, Logo mit roten Früchten).
   So darf die Vorlage keinem Kunden gezeigt und nicht veröffentlicht werden. Eigene Dose rendern (Blender) oder echte Fotos
   des Kunden nehmen.
2. „Design Awards · Premium Beverage 2025“ ist erfunden. Nur mit echter Auszeichnung des Kunden stehen lassen.
3. Alles von fremden Servern selbst hosten (Datenschutz). Impressum und Datenschutz fehlen.
4. Die Menülinks (Ingredients, Taste, Eco, Reviews) und „Shop Now“ haben noch kein Ziel.
