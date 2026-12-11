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

## Handy-Fassung (unter 640 px)

Am Desktop bleibt alles wie vorgegeben. Auf dem Handy:

- **Hero:** Titel auf zwei Zeilen („Own The“ / „Court“) über die ganze Breite, Fotoausschnitt so, dass der Spieler rechts neben dem Slogan steht.
- **Trainer-Abschnitt:** große Wörter einzeln untereinander, abwechselnd links und rechts; Trainer-Karte lässt sich zur Seite wischen.
- **Plätze und Stimmen:** als Wischreihe, die nächste Karte schaut am Rand hervor.
- **Buchen-Knopf:** schwebt unten in Daumenhöhe, sobald der Hero vorbei ist; verschwindet an der Fußzeile und unter Menü oder Buchungs-Fenster.
- **Fußzeile:** Linkspalten nebeneinander statt untereinander.
- **Lesbarkeit und Bedienung:** kleine Beschriftungen mindestens 11 px, Punkte-Knöpfe mindestens 24 px, Abstand zu Notch und Home-Balken beim iPhone.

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
