# Vorlage „Soda“

Website-Grundgerüst für Lebensmittel und Getränke: 3D-Dose, die sich zur Maus neigt, schwebende Früchte, aufsteigende Blasen und ein Sortenwechsel mit Farbwechsel. Farbverlauf und Blasen bleiben beim Scrollen auf der ganzen Seite.
Reines HTML, CSS und JavaScript in `index.html`. GSAP und model-viewer kommen per CDN, die 3D-Modelle und Bilder von `api.getlayers.ai`.

## Aufbau der Seite

| Abschnitt | Inhalt |
|---|---|
| Start (`#home`) | 3D-Dose, Sortenkarten, „Pure Zero“, „Refreshingly Clean“ |
| Sorten (`#shop`) | zwei Produktkacheln mit Preis, „See it in 3D“ wechselt die Dose oben |
| Zutaten (`#ingredients`) | vier Zutaten, Nährwerttabelle je 100 ml |
| Geschmack (`#taste`) | drei Tipps |
| Umwelt (`#eco`) | drei Felder |
| Bewertungen (`#reviews`) | drei leere Felder für echte Bewertungen |
| Kontakt (`#contact`) | E-Mail, Telefon, Adresse, Händler |
| Fußzeile | Links, Impressum, Datenschutz |

Bis 900 px Breite stehen alle Inhalte untereinander, die Navigation steckt hinter einem Menü-Knopf, und die Dose schwenkt am Handy von selbst.

## Für einen Kunden anpassen

1. **Platzhalter:** Jede rosa Zeile „Platzhalter: …“ nennt, was der Kunde liefern muss. Danach die Zeile löschen. Nichts erfinden: keine Bewertungen, Nährwerte, Umweltaussagen oder Auszeichnungen ohne Beleg.
2. **Auszeichnung im Start:** „DESIGN AWARDS – PREMIUM BEVERAGE 2025“ stammt aus der Vorlage und ist nicht echt. Ohne echte Auszeichnung entfernen.
3. **Marke auf der Dose:** Das 3D-Modell und die Dosenbilder zeigen das Design einer echten Marke (Guaraná Antarctica). Vor einer Veröffentlichung durch eigene Modelle und Bilder des Kunden ersetzen.
4. **Preise:** Bei Getränken gehört der Grundpreis pro Liter dazu (Preisangabenverordnung).
5. **Datenschutz:** Schriften, Bibliotheken, Draco-Entpacker (`www.gstatic.com`) und Modelle laden von fremden Servern. Für eine echte Seite alles auf den eigenen Server legen.
6. **Impressum und Datenschutz:** `impressum.html` und `datenschutz.html` mit echten Angaben füllen.
7. **Suchmaschinen:** `noindex` im Kopf von `index.html` entfernen, sobald die Seite live gehen soll.
