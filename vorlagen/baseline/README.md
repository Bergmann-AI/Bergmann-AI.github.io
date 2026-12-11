# Vorlage „Baseline“ (Tennisclub & Akademie)

Landingpage für einen Tennisclub, nachgebaut nach einer genauen Vorgabe (Layout, Farben, Texte, Bilder und Bewegungen waren festgelegt). Sprache der Seite: Englisch, wie in der Vorgabe.
Eine einzige Datei `index.html`: reines HTML, CSS und JavaScript, kein Build-Schritt. Einzige Bibliothek: Lenis (weiches Scrollen) über ein CDN.

**Ansehen:** `python3 -m http.server` im Ordner `vorlagen/baseline`, dann `http://localhost:8000`.

## Aufbau der Seite

| Nr. | Abschnitt | Bewegung |
|---|---|---|
| 0 | Ladebildschirm (Navy, Wortmarke, Ladebalken) | fährt nach oben weg, dann startet der Hero |
| 1 | Hero „Own The Court“ mit Foto, Slogan, Kollektions-Karte, Mitglieder-Karte | Wörter gleiten aus einer Maske, Foto mit Parallax, Karte wechselt alle 3,8 s |
| 2 | „Trusted by serious players“ mit großen Hintergrundwörtern und Trainer-Karte | 3 Trainer, Pfeile und Punkte, Wörter und Foto wechseln mit |
| 3 | Trainingsprogramme (4 Zeilen) | Pfeil rückt beim Darüberfahren nach rechts |
| 4 | Plätze (zwei Fotokarten) | Karten steigen versetzt auf, Foto zoomt leicht |
| 5 | Zahlen (Navy) | Zellen steigen nacheinander auf |
| 6 | Stimmen (3 Karten) | Karte hebt sich beim Darüberfahren |
| 7 | Fußzeile mit „Book a Visit“ | |
| – | Menü (Vollbild) und Buchungs-Fenster | Esc schließt, Tastatur bleibt im Fenster |

Alle Zeiten, Federwerte und Abstände stehen als feste Werte in der Datei (Abschnitt `<script type="module">`).

## Kleine Abweichungen von der Vorgabe (bewusst)

- **Titel „Own The Court“:** Grundgröße 12,5vw wie vorgegeben. Mit der Schrift Onest wäre er aber breiter als der Hero (das T fiel ab). Er wird deshalb nur so weit verkleinert, dass er genau passt.
- **Große Hintergrundwörter:** Höchstbreite 88rem wie vorgegeben. Ist ein Wortpaar breiter (Folie 3 ab 1920 px), darf die Zeile bis zur Abschnittsbreite wachsen, damit sich die Wörter nicht berühren.
- **Kollektions-Karte:** wechselt nicht, solange Maus oder Tastatur darauf ist (Barrierefreiheit), und bei „Bewegung reduzieren“ gar nicht.
- **Bewegung reduzieren** (Systemeinstellung): alle Einblendungen sofort fertig, kein Parallax, Ladebildschirm kurz.
- **Formularfelder am Handy** 16 px statt 14 px, sonst zoomt das iPhone beim Antippen hinein.

## Vor dem Einsatz bei einem Kunden

1. **Inhalte sind Beispiele aus der Vorgabe:** Texte, Zahlen (24 Trainer, 9K+ Mitglieder …), die drei Stimmen, Namen der Trainer, Adresse, Telefon und E-Mail. Alles durch echte Angaben des Kunden ersetzen. Erfundene Bewertungen sind in Deutschland verboten (UWG).
2. **Bilder:** liegen auf einem fremden Server (getlayers.ai) und wirken KI-erzeugt. Durch echte Fotos des Clubs ersetzen, selbst hosten, in passenden Größen (die Vorgabe lädt für kleine Vorschaubilder die vollen 2752-px-Dateien).
3. **Schrift und Lenis** kommen von Google Fonts und jsDelivr. Für eine deutsche Seite selbst hosten (Datenschutz: nichts von fremden Servern vor Einwilligung).
4. **Impressum und Datenschutz** fehlen noch, ebenso echte Ziele für die Links (`#junior`, `#shop` …).
5. **Formular** ist eine Attrappe: es zeigt nur die Bestätigung und sendet nichts. Für echten Betrieb an ein Formular-Ziel anschließen (z. B. n8n-Webhook).
6. **Kontrast:** Das vorgegebene Grau `#717784` liegt auf Weiß bei 4,49:1 und auf `#f4f4f4` bei 4,08:1, die Spaltenüberschriften der Fußzeile (Weiß 50 % auf Navy) bei 4,41:1. Ziel ist 4,5:1. Wenn gewünscht: Grau auf etwa `#686e7a` und die Überschriften auf Weiß 55 % anheben.

## Neu: Programm finden und Chat (11.12.2026)

- Unten rechts der Knopf „Ask a question“ (Baseline Assistant). Er liegt unter Menü und Buchungsfenster.
- **Er arbeitet mit der Seite:** „Which program fits me?“ fragt, für wen es ist (Kind 6–14, Turnierspieler, Erwachsene in der
  Gruppe, Einzeltraining). Das passende Programm unter „Training programs“ bekommt „Your match“. Per Link: `?program=Adult%20Clinics`.
- **Buchung:** „Book a visit for …“ schließt den Chat, öffnet das Buchungsfenster und schreibt „I'd like to try …“ in die Nachricht.
  Offene Fragen (z. B. Preise, die nicht auf der Seite stehen) übernimmt er ins Nachrichtenfeld des Fensters.
- Erfundene Zahlen und Stimmen der Seite nennt der Chat nicht. Trainer, Plätze, Adresse und Telefon nimmt er aus der Seite.
  Statt der E-Mail-Adresse der Seite nutzt er das Buchungsfenster (die Domain in `play@baseline.club` vor einem Einsatz prüfen
  und durch die echte Adresse ersetzen).

Code: `assets/js/berater.js` und `assets/css/berater.css` (in allen Vorlagen gleich), Farben über die Variablen `--berater-*`
im `<style>` der Seite. Was der Chat sagt, steht nur im Block `<script type="application/json" id="berater-daten">`, hier auf
Englisch wie die Seite. Die festen Wörter der Oberfläche stehen dort unter `"texte"`. Ohne `"endpoint"` antwortet er nur mit Angaben
der Seite und sagt, dass er keine KI ist; mit `"endpoint"` (n8n-Webhook oder Cloudflare Worker) fragt er eine KI. Mehr dazu:
`vorlagen/luxus-scroll/README.md`, Abschnitt „Neu: Chat „Concierge““. Öffnen per Link: `#berater` oder `?berater`.
