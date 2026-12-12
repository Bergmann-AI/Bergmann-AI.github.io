# Vorlage „Soda“

Website-Grundgerüst für Lebensmittel und Getränke: 3D-Dose, die sich zur Maus neigt, schwebende Früchte, aufsteigende Blasen und ein Sortenwechsel mit Farbwechsel. Farbverlauf und Blasen bleiben beim Scrollen auf der ganzen Seite.
Reines HTML, CSS und JavaScript in `index.html`. GSAP und model-viewer kommen per CDN, die 3D-Modelle und Bilder von `api.getlayers.ai`.

## Aufbau der Seite

| Abschnitt | Inhalt |
|---|---|
| Start (`#home`) | 3D-Dose, Sortenkarten, „Null Zucker“, „Erfrischend klar“ |
| Sorten (`#shop`) | zwei Produktkacheln mit Preis, „In 3D ansehen“ wechselt die Dose oben |
| Zutaten (`#ingredients`) | vier Zutaten, Nährwerttabelle je 100 ml |
| Geschmack (`#taste`) | drei Tipps |
| Umwelt (`#eco`) | drei Felder |
| Bewertungen (`#reviews`) | drei leere Felder für echte Bewertungen |
| Kontakt (`#contact`) | E-Mail, Telefon, Adresse, Händler |
| Fußzeile | Links, Impressum, Datenschutz |

Bis 900 px Breite stehen alle Inhalte untereinander, die Navigation steckt hinter einem Menü-Knopf, und die Dose schwenkt am Handy von selbst.

## Für einen Kunden anpassen

1. **Platzhalter:** Jede rosa Zeile „Platzhalter: …“ nennt, was der Kunde liefern muss. Danach die Zeile löschen. Nichts erfinden: keine Bewertungen, Nährwerte, Umweltaussagen oder Auszeichnungen ohne Beleg.
2. **Auszeichnungen:** Die erfundene Auszeichnung aus dem ursprünglichen Entwurf ist entfernt. Nur echte Auszeichnungen mit Beleg ergänzen.
3. **Marke auf der Dose:** Das 3D-Modell und die Dosenbilder zeigen das Design einer echten Marke (Guaraná Antarctica). Vor einer Veröffentlichung durch eigene Modelle und Bilder des Kunden ersetzen.
4. **Preise und Angaben:** 2,99 € ist ein Beispielpreis aus dem Entwurf. Echten Endpreis inkl. MwSt. und den Grundpreis pro Liter eintragen (Preisangabenverordnung). „Ohne Zucker“ und „Null Zucker“ nur, wenn das Getränk höchstens 0,5 g Zucker pro 100 ml hat (Health-Claims-Verordnung).
5. **Datenschutz:** Schriften, Bibliotheken, Draco-Entpacker (`www.gstatic.com`) und Modelle laden von fremden Servern. Für eine echte Seite alles auf den eigenen Server legen.
6. **Impressum und Datenschutz:** `impressum.html` und `datenschutz.html` mit echten Angaben füllen.
7. **Suchmaschinen:** `noindex` im Kopf von `index.html` entfernen, sobald die Seite live gehen soll.

## Animationen

- Alle Bewegungen laufen zeitbasiert und sind bei 60 Hz, 120 Hz und nach einem langsamen Bild gleich schnell.
- Der Farbwechsel blendet zwei feste Verlaufsebenen über die Deckkraft über. Die Seite muss dabei nicht neu berechnet werden.
- Früchte und Blätter bewegen sich nur, solange der Startbereich zu sehen ist.
- Das zweite Fruchtmodell lädt schon beim Öffnen der Seite, damit es beim Wechsel sofort da ist.
- Bei „Bewegung reduzieren“ im Betriebssystem stehen Früchte und Blasen still.

