# Bergmann AI – Neue strategische Ausrichtung: Next Generation Websites

Vom Inhaber am 10.12.2026 vorgegeben. Das ist die Richtung und die langfristige Vision, **kein Auftrag**, eine Plattform, ein Framework oder eine komplette Softwarearchitektur zu programmieren. Die eigentliche Aufgabe bleibt die Entwicklung außergewöhnlicher, individueller Kundenwebsites.

In seinen Worten: „Bergmann AI soll Websites erstellen wie sonst niemand – das wird unser Markenzeichen.“

## Vorgehen (Reihenfolge vom Inhaber, 10.12.2026)

1. Das Konzept zuerst auf **eine** Website packen, mit allen neuen Funktionen.
2. Danach gemeinsam prüfen, ob alle Funktionen überhaupt nötig sind: welche bleiben, welche nicht.
3. Wenn das fertig ist, kommt das Konzept auf **alle Vorlagen-Websites** (`vorlagen/`).

Erste Website: die Vorlage **Luxus-Scroll (Privatjet)**, `vorlagen/luxus-scroll` (Entscheidung des Inhabers, 10.12.2026). Sie läuft auch im Handy auf der Unterseite `websites/`.

Stand 11.12.2026: Der Inhaber wollte das Konzept als Nächstes auf den anderen Vorlagen, „am besten alle mit Chatbot direkt“.
- Chat-Baustein für alle Vorlagen: `assets/js/berater.js` und `assets/css/berater.css` (in jeder Vorlage gleich), Antworten pro Seite im Block `berater-daten` in `index.html`. Ohne KI-Konto antwortet er nur mit Angaben der Seite und sagt, dass er keine KI ist; mit eingetragener Zwischenstelle (n8n oder Cloudflare Worker) wird er zur KI und sagt das.
- Privatjet: Chat „Concierge“. Parfum (`vorlagen/parfum`): Duftfinder, Reservierung mit Live-Vorschau, Chat „Duftberatung“.
- Auf Wunsch des Inhabers in diesen Zweig geholt (Pull Requests #35, #37, #38, #39) und mit Chat versehen: Solar (Chat kreuzt die Ausstattung in der Anfrage an, Paket zeigt „Ihre Auswahl“), Fitness (Ziel und Mitgliedschaft im Formular, passende Kurse im Kursplan markiert), Soda (Chat wechselt die Sorte, Handy scrollbar), Ascend (Chat markiert passende Funktionen), Baseline (Chat empfiehlt das Programm und öffnet das Buchungsfenster). Englische Seiten bekommen einen englischen Chat. Die KIMI-Studie (#40) bleibt außen vor.
- Offene Punkte aus dieser Runde: Soda zeigt auf Dose und Dosenbildern die Verpackung einer echten Marke, Soda, Ascend und Baseline laden von fremden Servern und haben kein Impressum und keinen Datenschutz. Vor einem Einsatz beheben (steht in den README der Vorlagen).

Stand 11.12.2026, Bestandteil A „Adaptive Websites“: Der Inhaber will Websites, die sich je nach Absicht des Besuchers selbst umbauen (Navigation, Aufbau, Funktionen), aus einer eigenen Engine mit geprüften Bausteinen statt frei erzeugtem Code. Entscheidungen aus dem Gespräch:
- Jede Branche soll es bekommen, mit einer Technik für alle. Pilot ist **Solar** (`vorlagen/solar`), danach prüfen und auf die anderen Vorlagen übertragen.
- Erkennen: Startfrage „Was führt Sie zu uns?“ mit großen Karten im Einstieg, dazu im Hintergrund Herkunft (Link, Werbung), Verhalten und Chat.
- Erst feste Regeln, KI später im selben Bauplan-Format (`window.adaptiv.plan`).
- Rahmen fest (Kopfzeile, Fußzeile, Impressum), Mitte frei.
- Klare Herkunft baut sofort um, mit Hinweis und „Ganze Seite ansehen“. Verhalten schlägt nur vor, die Seite springt nie von selbst.
- Sichtbarer Aufbau beim Umbau. Messen vorerst nicht. Anfragen erst per E-Mail, später über n8n.
- Solar-Wege: Anlage planen, Störung oder Service, Erst informieren, Nachrüsten. Neue Bausteine: Störungs-Assistent, Dach-Check, Lohnt-sich-Rechner (mit sichtbar markierten Beispielwerten), Wunschtermin.
- Nachtrag 11.12.2026 (Entwurf des Inhabers als Bild): Einstieg wie im Entwurf (Haus am Abend, „Ihre Solaranlage. Ihre Zukunft.“), Farben aus dem Foto (Nachtblau und Orange). Beim ersten Besuch endet die Seite mit den Karten, weiter geht es erst nach der Wahl (Schalter `"tor": true`). Nach dem Klick baut sich die Seite sichtbar in Stücken auf (Bauplan, dann fliegen die Teile an ihren Platz, überspringbar, aus bei „Weniger Bewegung“). Impressum und Datenschutz bleiben vor der Wahl erreichbar.
- Beschreibung und Einrichtung: `vorlagen/solar/README.md`, Abschnitt „Neu: Adaptive Seite“.

## 1. Vision

Bergmann AI soll sich zu einer Premium-Agentur entwickeln, die eine neue Generation von Unternehmenswebsites erschafft. Nicht einfach klassische Websites mit schönem Design: Die Art, wie Besucher mit Unternehmenswebsites interagieren, soll sich grundlegend weiterentwickeln. Websites sollen keine digitalen Visitenkarten mehr sein, sondern intelligente, interaktive und immersive digitale Erlebnisse.

Leitidee: **Websites, die nicht nur Informationen präsentieren, sondern Besucher begeistern, beraten und zu Kunden machen.**

## 2. Die fünf Bestandteile

**A. Adaptive Websites** – Die Website passt sich an Interessen und Absichten der Besucher an: unterschiedliche Besucher bekommen andere Inhalte, Empfehlungen oder Einstiege.

**B. Immersive 3D-Erlebnisse** – mit Three.js, WebGL und GSAP: realistische 3D-Szenen, flüssige scrollgesteuerte Animationen, interaktive Objekte, räumliche Produktpräsentationen, hochwertige Übergänge und Effekte. Maßstab: Award-Niveau.

**C. KI-Integration** – nicht nur ein gewöhnlicher Chatbot, sondern fester Teil des Erlebnisses: berät Besucher, beantwortet Fragen zum Unternehmen, erklärt Produkte und Leistungen, nimmt Anfragen auf, führt zu passenden Angeboten, löst festgelegte Abläufe aus. Die KI stützt sich nur auf verlässliche Unternehmensinformationen und erfindet keine Leistungen, Preise oder Informationen.

**D. Interaktive Produkt- und Serviceerlebnisse** – Besucher erleben und konfigurieren Produkte direkt auf der Website: Autos konfigurieren, Immobilien erkunden, Yachten individualisieren, Produkte von allen Seiten ansehen, eigene Projekte zusammenstellen.

**E. Intelligente Optimierung** – datenschutzkonforme Nutzungsanalyse: Interaktionen auswerten, Abbruchpunkte erkennen, häufig gefragte Inhalte finden, Conversion-Raten (Anteil der Besucher, die anfragen oder kaufen) untersuchen, Verbesserungen vorschlagen. Änderungen werden kontrolliert getestet, nie ungeprüft automatisch veröffentlicht.

## 3. Technik

HTML, CSS, JavaScript/TypeScript; Three.js und WebGL für 3D; GSAP für Animationen; React und Next.js, wenn es im Projekt sinnvoll ist; Node.js für Backend-Funktionen; KI-APIs; Datenbanken und Schnittstellen für Unternehmensinformationen und Automatisierungen. Vorhandenes, das funktioniert (z. B. n8n, Tidio, die bestehenden Vorlagen), wird möglichst weiterverwendet.

## 4. Arbeitsweise

- Keine öffentliche Website-Bauplattform, keine SaaS-Software zum Selbstbauen. **Bergmann AI bleibt eine Agentur.**
- Die Websites entwickelt Bergmann AI selbst, mit eigenen wiederverwendbaren Bausteinen: 3D-Szenen und Animationen, Interaktionssysteme, Designkomponenten, KI-Integrationen, adaptive Funktionen, wiederverwendbare technische Lösungen. Sie sparen Zeit und heben die Qualität.
- Jede Kundenwebsite ist individuell. Nicht jede braucht alle Technologien: Branche, Zielgruppe und Geschäftsziel entscheiden.

## 5. Zielgruppe

Grundsätzlich Unternehmen aller Branchen, z. B. Autohäuser, Immobilienunternehmen, Handwerksbetriebe, Luxusmarken, Yachtbauer, Onlineshops, Dienstleister, weitere mittelständische und größere Unternehmen. Besonders dort, wo eine gewöhnliche Website nicht reicht, um Produkte, Leistungen oder das Unternehmen überzeugend zu zeigen.

## 6. Positionierung

Bergmann AI ist keine gewöhnliche Webdesign-Agentur. **Bergmann AI entwickelt intelligente, immersive und individuell gestaltete digitale Erlebnisse für Unternehmen** und verbindet anspruchsvolles Webdesign, 3D, Animationen, KI und Automatisierungen zu einer einheitlichen Website-Erfahrung.

## 7. Qualitätsansprüche

Jede Website: hochwertiges, professionelles Design; flüssige, durchdachte Animationen; sehr gute Performance; vollständig fürs Handy optimiert; intuitiv bedienbar; technisch sauber; suchmaschinenfreundlich; datenschutzkonform; echter geschäftlicher Mehrwert.

**Effekte dürfen nie zulasten von Tempo, Bedienbarkeit oder Anfragen gehen.**

## 8. Langfristig

Eine eigene technische Arbeitsweise und ein internes Ökosystem für diese neue Website-Generation. Mit jeder Kundenwebsite werden Fähigkeiten, Bausteine und Technik besser. Ziel: Bergmann AI steht für eine neue Qualität von Unternehmenswebsites und unterscheidet sich deutlich von klassischen Agenturen.

## Laufende Kosten (grobe Schätzung, 10.12.2026)

- Kostenlos: Three.js, GSAP (seit 2025 mit allen Plugins frei, auch gewerblich), Blender, Hosting auf GitHub Pages / Cloudflare Pages, cookiefreie Besucherzählung mit Cloudflare Web Analytics, Anpassung an Besucher über deren eigene Auswahl (läuft im Browser).
- Kostet pro Nutzung: die KI-Antworten. Grobe Rechnung für ein Beratungsgespräch mit etwa 6 Fragen und Antworten: kleines Modell (Claude Haiku 5.5, 0,10 $ / 0,50 $ pro Million Wörterteile) unter 1 Cent pro Gespräch; stärkeres Modell (Claude Sonnet 5.5, 2 $ / 10 $) etwa 5 bis 15 Cent. Bei 1.000 Gesprächen im Monat also grob 1 bis 10 € bzw. 50 bis 150 €. Preise in Dollar, Stand der Anbieterliste vom 03.11.2026.
- Schutz: Ausgabenlimit beim KI-Anbieter und Höchstzahl an Nachrichten pro Besucher, damit niemand die Kosten in die Höhe treiben kann. Der Zugangsschlüssel liegt nie im Browser, sondern in n8n oder einem kostenlosen Cloudflare Worker.
- Größter Posten bleibt die eigene Arbeitszeit.

## Noch zu klären (Stand 10.12.2026)

Bis der Inhaber entscheidet, gelten die Angaben in `PRODUCT.md` weiter (Zielgruppe, Angebote, Texte der Live-Seiten).

Preise: Am 06.12.2026 schon angepasst (Pull Request #36, beim Schreiben noch nicht im Hauptstand): Premium-Website (Bewegung beim Scrollen und 3D-Szenen) 6.499 € mit Chatbot / 6.199 € ohne, Website 3.899 € / 3.599 €, KI-Website („zu 60 % mit KI gebaut“) 2.899 € / 2.599 €, Pflege 39,99 € mit Chatbot / 24,99 € ohne; Büro-Automatisierung 2.999 € + 79,99 €. Die Preise sind damit kein offener Punkt.

Offen sind unter anderem:

- Welche Website bekommt das Konzept zuerst?
- Die Grundregeln aus `PRODUCT.md` bleiben: nichts erfinden (keine Bewertungen, Zahlen, Preise, Öffnungszeiten), echte Fotos statt KI-Bilder, Glow und Glas nur auf ausdrücklichen Wunsch.
