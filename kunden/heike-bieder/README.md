# Heike Bieder – Mobile Fußpflege, Steinhagen (Westf.)

Private Demo-Website für die mobile Fußpflege von Heike Bieder. Reines HTML, CSS und JavaScript, kein Build-Schritt. Nichts lädt von fremden Servern (Schriften liegen im Ordner, keine Karte, kein Video, kein Chat).

Stand: 17.12.2026, **Entwurf**. Alle Seiten stehen auf `noindex, nofollow`. Nicht verlinken, nicht an die Kundin schicken, bevor Shawn es freigibt.

## Für wen

Seniorinnen und Senioren in Steinhagen und ihre Angehörigen, die eine Fußpflege für zu Hause suchen. Darum: Grundschrift 20 px, Text mit mindestens 7:1 Kontrast, einfache Sätze, Sie-Anrede in Ich-Form (wie Frau Bieder selbst schreibt), ein einziger Weg zum Ziel: anrufen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite: Einstieg · Was ich anbiete · So läuft ein Hausbesuch ab · Einsatzgebiet · Über mich · Kontakt |
| `impressum.html`, `datenschutz.html` | Entwürfe mit gelb markierten Lücken, muss Frau Bieder bestätigen (kein Rechtsrat) |
| `assets/css/style.css` | Farben als Tokens oben in `:root`, Layout, Bewegung |
| `assets/js/main.js` | Menü, sanftes Einblenden, Handy-Leiste, aktiver Menüpunkt |
| `assets/img/` | Logo und Fußabdrücke (beide **Platzhalter** von Gelbe Seiten), Favicon, Vorschaubild |
| `assets/fonts/` | Atkinson Hyperlegible Next (Text, entwickelt für Menschen mit Sehschwäche) und Literata (Überschriften), WOFF2, OFL-Lizenzen liegen dabei |
| `recherche/` | Steckbrief mit Quellen, Medien-Inventar, Fragen für den Anruf, Foto-Shooting-Liste |

## Gestaltung

- **Farben** aus dem Logo (Grün #095f2b), für die Seite ruhiger: Akzent #2f623c, Grund fast Weiß mit einer Spur Grün (#f8faf7). Rot vom Marienkäfer nur im Logo. Gelb (#fbe7a8) heißt auf dieser Seite immer: **fehlt noch**.
- **Anruf** ist die einzige Aktion: Button „05204 3453 anrufen“ im Einstieg, im Menü, im Kontakt und am Handy als feste Leiste unten. Kein Termin-Button, weil Termine nur am Telefon vereinbart werden.
- **Fotos** fehlen ganz. An ihrer Stelle stehen Rahmen mit „Foto folgt“ und dem geplanten Motiv (siehe `recherche/foto-shooting.md`).
- **Adresse** steht nirgends sichtbar, nur „Steinhagen“. Im Impressum ist sie ein Platzhalter.

## Offene Platzhalter (gelb auf der Seite)

Startseite:
- Was genau zu Fußpflege und Pediküre gehört
- Ausbildung und Berufsbezeichnung für „medizinische Fußpflege“ und „Fußpflege bei Diabetes“
- Preise: „[Preise folgen nach Absprache]“
- Was beim Hausbesuch bereitstehen soll, Dauer, Bezahlung
- Ob Angehörige für jemanden einen Termin ausmachen können
- Ortsteile und Nachbarorte im Einsatzgebiet
- Ein paar Sätze über sie (seit wann, Ausbildung, was ihr wichtig ist)
- Erreichbarkeit am Telefon, Anrufbeantworter

Impressum und Datenschutz: Anschrift, E-Mail, Berufsangaben, ggf. USt-ID, Hoster, Speicherdauer, Datum.

Bilder: Logo als SVG, Herkunft und Rechte am Fußabdruck-Bild, alle Fotos.

## Prüfung (17.12.2026)

| Bereich | Ergebnis |
|---|---|
| Kontrast (`farben.py pruefen`) | 0 FAIL, 0 WARN. Text 16,4:1, Nebentext 8,8:1, Buttons über 5,6:1 |
| Barrierefreiheit (axe-core, WCAG 2.2 AA, 1440 und 390) | keine Verstöße auf allen drei Seiten. Tastatur: alles erreichbar, Fokusring sichtbar, Menü schließt mit Escape, Fokus kehrt zurück. Keine Klickfläche unter 24 px |
| Tempo (`perf.mjs`) | 0 FAIL. Ganze Seite 119 KB, Layout-Verschiebung 0,000, keine langen Aufgaben |
| Bilder (`messen.mjs`, `bilder.py seite`) | 0 FAIL, 0 WARN |
| Texte (`texte_pruefen.py --anrede sie`) | 0 Fehler, 0 Warnungen |
| Design-Detektor (impeccable) | 0 Funde nach der Farbumstellung, außer „Bounce easing“ (Hinweis, siehe unten) |
| Handy-Leiste | verdeckt keine Fußzeile, gleitet einmal herein |

Bewusste Abweichungen (begründet):
- **taste-Regel „ein Abschnitt pro Bildschirm“** (section-height, one-section, hero-screen, container-edges): nicht umgesetzt. Feste Bildschirmhöhen passen nicht zu großer Schrift und zum Vergrößern im Browser, das ältere Menschen oft nutzen (WCAG 1.4.4 und 1.4.10). Die Abschnitte wachsen mit ihrem Inhalt.
- **Echte Telefonnummer** auf einer Demo (taste-Regel 9): ausdrücklicher Wunsch von Shawn, die Nummer ist öffentlich.
- **Sichtbare Platzhalter** (taste: keine Platzhalter): ausdrücklicher Wunsch von Shawn.
- **Überschriften „Was ich anbiete“, „Über mich“** (taste copy-headings): von Shawn so vorgegeben.
- **Leichtes Nachfedern beim Klick** (Detektor-Hinweis „bounce easing“): Hausregel H1.
- **Einblenden beim Scrollen**: Hausregel H4. Hauptüberschrift und erster Absatz stehen sofort.
