# Vorlage „Luxus-Scroll“

Premium-Website mit Scroll-Erzählung, nachgebaut nach dem Referenzvideo (Privatjet-Seite), ohne Markennamen und ohne Sprecher, komplett auf Deutsch.
Reines HTML, CSS und JavaScript. Keine Bibliothek, kein Build-Schritt.

**Ansehen:** Ordner über einen lokalen Server öffnen, z. B. `python3 -m http.server` im Ordner `vorlagen/luxus-scroll` und dann `http://localhost:8000`.
(Direkt per Doppelklick geht der Globus nicht, weil der Browser die Punkte-Datei dann nicht laden darf.)

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Fenster-Hero „Mehr als Luxus.“ (Fensterfoto) | Rollo fährt beim Laden in der Scheibe hoch, Licht fällt in die Kabine |
| 2 | Zoom ans Fenster, „Das Erlebnis“ | Scrollen zoomt nah ans Fenster heran, der Rahmen bleibt am Rand sichtbar. Ab „Die Welt gehört Ihnen“ steigt das helle Braun mit weichem Rand über das Foto, der Text hellt sich Wort für Wort auf |
| 3 | „Fliegen mit Klasse.“ | Jet fliegt über die Überschrift, Datenblatt erscheint, Jet wird zum Sitzplan |
| 4 | „Leben an Bord“ | Akkordeon, jedes Thema zeigt ein eigenes Bild |
| 5 | „Ihre Welt“ | Punkt-Globus mit Flugrouten, Städte-Laufband, Bordkarte |
| 6 | „Stimmen unserer Gäste“ | drei laufende Spalten mit Kundenstimmen (am Handy zum Wischen) |
| 7 | „Machen Sie sie außergewöhnlich.“ | Abschluss mit Flugplaner: Bordkarte und Kabinenplan füllen sich beim Ausfüllen (neu, siehe unten) |

Unten in der Mitte schwebt immer der Button „Flug planen“. Unten links sitzt ein kleiner Schalter, der alle Bewegungen anhält.

## Für einen neuen Kunden anpassen

1. **Markenname:** In `index.html` überall `MARKE` ersetzen (Logo, Bordkarte, Datenblatt, Fußzeile). Den `<title>` anpassen.
2. **Farben und Schriften:** nur im `:root`-Block oben in `assets/css/style.css`.
3. **Texte:** direkt in `index.html`. Die Sätze sind Beispieltexte für einen Privatjet-Anbieter.
4. **Bilder** in `assets/img` (alles bis 4K, der Browser lädt automatisch die passende Größe):
   - `fenster-foto-2944/2208/1472/736.webp`: das Fensterfoto im Hero (hochkant, größte Fassung 2944 x 5252).
     Beim Scrollen wird bis in die Scheibe gezoomt. Wer ein anderes Foto nimmt, zeichnet die Glasfläche neu:
     `fenster-glas.svg` (Maske für das Rollo) und dieselben Punkte als `GLASS` oben in `assets/js/main.js`
     (Pixel des Originalfotos). `FOCUS_DESK` und `FOCUS_MOBILE` legen fest, welcher Bildpunkt am Ende in der Mitte steht.
     Neue Fassungen in derselben Benennung ablegen und in `SIZES` in `main.js` eintragen. Die Kopfzeile misst selbst,
     wie hell das Foto unter ihr ist, und wechselt dort auf dunkle Schrift. Dafür ist nichts einzustellen.
   - `kabine-1` bis `kabine-4`, je in `-3840`, `-2400`, `-1600`, `-800`: ein Bild pro Akkordeon-Thema, 4:3 (4K = 3840 x 2880).
     Eigene Fotos am besten in 3840 x 2880 liefern und in die vier Größen verkleinern.
   - `jet-1250/2000/3000/4000.webp`: der Jet in Draufsicht mit transparentem Hintergrund (4K = 3200 x 4000), dazu `jet-schatten.webp`.
   - `sitzplan.svg`: der passende Sitzplan. Er nutzt dieselben Koordinaten wie das Jet-Bild und muss deckungsgleich bleiben.
5. **Kundenstimmen:** Abschnitt `#stimmen`. Dort stehen nur Platzhalter. Nur echte Stimmen mit Erlaubnis eintragen, Initialen oder echtes Foto in `voice__avatar`. Die Zeile „Beispielplätze …“ danach löschen.
6. **Kontakt:** Im Flugplaner (`<form data-planer>` im Abschnitt `#anfrage`) `data-mail="anfrage@example.com"` durch die echte Adresse ersetzen. Sobald es einen Webhook gibt (z. B. n8n), seine Adresse in `data-endpoint` eintragen: Dann gehen die Angaben direkt dorthin, ohne E-Mail-Programm.
7. **Impressum und Datenschutz:** Links in der Fußzeile auf die echten Seiten setzen.
8. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live gehen soll.
9. **Globus-Routen:** oben in `assets/js/globe.js` (Städte und Verbindungen).
10. **Scroll-Längen und Zoom:** in `assets/css/style.css` bei `.sky__spacer` (Fenster-Zoom bis zum Hellbraun) und `.flight` (Jet und Sitzplan). Wie stark ins Fenster gezoomt wird, steht oben in `assets/js/main.js` als `ZOOM` (1 = bis die Scheibe den ganzen Bildschirm füllt, jetzt 0,7), die Strecke dafür als `ZOOM_LEN`.

## Neu: Seite richtet sich nach dem Reiseanlass, Flugplaner (10.12.2026)

Erster Schritt der neuen Ausrichtung „Next Generation Websites“ (`STRATEGIE.md` im Hauptordner). Alles läuft im Browser,
ohne Server, ohne KI-Konto und ohne Cookies. Code: `assets/js/planer.js`, Gestaltung: Abschnitt 8 am Ende von `assets/css/style.css`.

**Wofür reisen Sie?** (am Ende von „Das Erlebnis“): vier Knöpfe, Geschäftlich, Urlaub, Mit Familie oder Freunden, Ein besonderer Anlass.
Die Wahl
- öffnet unter „Leben an Bord“ das passende Thema (Geschäftlich: „Ganz nach Ihrem Zeitplan“, Urlaub: „Eine Welt ohne Eile“,
  Familie: „Ein Raum nur für Sie“, Anlass: „Bis ins Detail durchdacht“),
- ändert die Zeile über „Machen Sie sie außergewöhnlich.“ (z. B. „Wohin geht der nächste Termin?“),
- bereitet den Flugplaner vor (Anlass, Zahl der Gäste, „Was ist Ihnen wichtig?“), solange der Besucher diese Felder noch nicht selbst geändert hat.
Ein Satz unter den Knöpfen sagt dem Besucher, was sich geändert hat. Die Wahl gilt nur in diesem Browser-Tab (`sessionStorage`),
nichts geht an einen Server. Auch per Link möglich, z. B. für Werbung oder Mails: `?anlass=geschaeft`, `urlaub`, `familie` oder `feier`.
Texte und Zuordnung stehen oben in `planer.js` (`ANLASS`).

**Flugplaner** (Abschnitt `#anfrage`): Anlass, Von/Nach (Vorschläge aus dem Städte-Laufband), Nur Hinflug oder Hin und zurück,
Daten, Gäste (1 bis 12, wie im Datenblatt), was wichtig ist, Name, E-Mail, Telefon und Nachricht. Rechts (am Handy darunter)
füllt sich eine Bordkarte live, und im Kabinenplan werden so viele Sessel besetzt, wie Gäste gewählt sind.
- Senden ohne `data-endpoint`: Das E-Mail-Programm öffnet sich mit allen Angaben, gesendet wird erst dort. Der Satz unter dem Knopf sagt das.
- Senden mit `data-endpoint`: Die Angaben gehen als JSON per POST an diese Adresse (Felder: anlass, von, nach, weg, abflug, rueckflug,
  gaeste, wichtig, name, email, telefon, nachricht, quelle). Dann steht unter dem Knopf ein Hinweis mit Link zum Datenschutz.
- Name und E-Mail sind Pflicht, Fehler stehen am Feld, nachdem man es verlassen hat.
- Solange der Planer zu sehen ist, treten der schwebende Button „Flug planen“ und der Anruf-Knopf zurück.
- Die Antwortmöglichkeiten unter „Was ist Ihnen wichtig?“ und die Texte der Anlässe sind Beispieltexte wie der Rest der Vorlage. Für Kunden anpassen.

**Kabinenplan:** `_werkzeuge/kabine_svg.py` zeichnet den Sitzplan quer und setzt ihn zwischen `KABINE START` und `KABINE ENDE`
in `index.html` ein (die zwölf Gästesessel tragen `data-seat="1"` bis `"12"`). Nach Änderungen an `sitzplan_svg.py` einfach neu ausführen.

## Neu: Chat „Concierge“ (11.12.2026)

Unten rechts sitzt in jeder Ansicht ein Chat-Knopf (vorher nur in der Handy-Ansicht). Er öffnet den Berater, einen kleinen
Chat-Assistenten. Code: `assets/js/berater.js` und `assets/css/berater.css`. Beide Dateien sind in allen Vorlagen gleich, die Farben
kommen aus den Variablen `--berater-*` im `:root` von `style.css`.

- **Was er sagt, steht nur in `index.html`** im Block `<script type="application/json" id="berater-daten">`. Jedes Thema hat
  `frage` (Knopf im Chat), `stichworte` (Wortanfänge, klein, Umlaute als ae, oe, ue, ss), `antwort` und optional `aktionen`
  (Knöpfe: zu einem Abschnitt springen, ein Feld fokussieren, einen Link öffnen) und `weiter` (die nächsten Knöpfe).
  Die Antworten nehmen nur Angaben, die auf der Seite stehen. Keine Preise, Zusagen oder Zeiten, die der Kunde nicht geliefert hat.
- **Ohne KI (jetzt):** `"endpoint": ""`. Er findet die Antwort über Stichworte und sagt in der Begrüßung, dass er keine KI ist.
  Nichts verlässt den Browser. Was er nicht weiß, beantwortet er nicht: Er bietet an, die Frage ins Nachrichtenfeld des Flugplaners
  zu übernehmen (`frage_feld`), damit das Team antwortet.
- **Er arbeitet mit der Seite:** Die Knöpfe Geschäftlich, Urlaub, Familie und Anlass im Chat stellen die Seite genauso ein wie
  „Wofür reisen Sie?“ (Ereignis `berater:aktion`, in `planer.js` empfangen).
- **Mit KI (später):** In `"endpoint"` die Adresse einer Zwischenstelle eintragen (n8n-Webhook oder Cloudflare Worker). Freie Fragen gehen
  dann als JSON per POST dorthin: `frage`, `verlauf` (die letzten Nachrichten), `wissen` (alle Fragen und Antworten aus dem Block),
  `seite`, `titel`. Die Zwischenstelle fragt die KI (Schlüssel nur dort, nie im Browser) und antwortet mit `{"antwort": "…"}`,
  optional `"weitergeben": true` (dann zeigt der Chat den Knopf „Frage in die Anfrage übernehmen“). Die Begrüßung sagt dann, dass es
  eine KI ist (Pflicht seit 2. August 2026), und unten steht ein Hinweis mit Link zum Datenschutz. In die Datenschutzerklärung
  gehört dann der KI-Dienst. Ist die Zwischenstelle nicht erreichbar, antworten die festen Texte.
- Öffnen per Link: `#berater` oder `?berater`. Escape schließt, der Fokus geht zurück zum Knopf.

## Handy-Ansicht für die Seite /websites/ (`?handy=1`)

Die Seite `/websites/` zeigt diese Vorlage in einem Handy und verspricht daneben: große Schrift statt Zoomen, einen
Knopf zum Anrufen, eine kurze Ladezeit und einen Chatbot. Damit das im Handy stimmt, lädt sie die Vorlage mit
`?handy=1` (Wunsch des Inhabers, 25.11.2026). Dann gilt:

- Lesetext 16px, Beschriftungen ab 12px (nur die Zeile unten auf der Bordkarte hat 10,5px), Knöpfe und Links
  mindestens 44px hoch. Die Schriftarten bleiben.
- Neben „Flug planen“ steht ein Anruf-Knopf (`tel:000000`, für Kunden die echte Nummer eintragen), unten rechts ein
  runder Chat-Knopf. Die Begrüßung des Chatbots zeichnet die Seite `/websites/` darüber.
- Ladezeit am Handy (390px breit, gemessen am 25.11.2026): rund 340 KB, das erste Bild steht sofort.

Ohne `?handy=1` sieht die Vorlage aus wie das Original. Die Regeln stehen am Ende von `assets/css/style.css`
(Abschnitt „Handy-Ansicht“), die beiden Knöpfe vor den Skripten am Ende von `index.html`.

## Woher die Bilder kommen

- **Fensterfoto (Hero):** vom Inhaber geliefert (`_werkzeuge/quellen/fenster-original.jpg`, 736 x 1313). Für 4K mit Real-ESRGAN viermal vergrößert (`_werkzeuge/hochskalieren.py`). Mehr Schärfe als das Original hergibt, ist so nicht möglich: Auf 4K-Bildschirmen wirkt der voll gezoomte Blick etwas weich. Für echte 4K-Schärfe das Foto in mindestens 3000 x 5300 Pixeln besorgen. **Vor dem Einsatz für Kunden klären, dass die Nutzungsrechte an dem Foto vorliegen.**
- **Kabine:** eigene 3D-Szene (Distanzfelder: Sessel, Tische, Fenster mit gerendertem Wolkenhimmel), gerendert und nachbearbeitet. Das sind Visualisierungen. Für echte Kunden besser echte Fotos einsetzen.
- **Jet:** eigenes 3D-Modell (Rumpf, gepfeilte Flügel mit Winglets, Hecktriebwerke, T-Leitwerk) als Shader, in 6000 px Höhe gerendert und für das Web verkleinert. Hochglanz-Schwarz mit Lichtkanten wie im Referenzvideo.
- **Sitzplan, Bordkarte:** eigene Vektorgrafiken.
- **Globus:** Landpunkte aus Natural-Earth-Daten (Paket `world-atlas`, gemeinfrei).
- **Symbole:** eigene Linien-Symbole, das Flugzeug-Symbol aus Lucide (ISC-Lizenz).
- **Schriften:** Cormorant Garamond und Manrope, beide SIL Open Font License (Lizenztexte in `assets/fonts`).

Die Werkzeuge zum Neu-Erzeugen liegen in `_werkzeuge/`:
`hochskalieren.py` (Fensterfoto 4x), `sitzplan_svg.py` (Sitzplan), `render/jet.frag` mit `render/jet.json` und `render/jet_post.py` (Jet rendern und in Web-Größen samt Schatten umwandeln), `render/clouds.frag` (Wolkenhimmel für die Kabinenfenster) und `render/cabin.frag` (Shader), `render/render.cjs` (rendert per Playwright), `render/noise3d.py` (Rauschtextur), `render/post_4k.py` (macht aus den 4K-Renders die Web-Bilder in allen Größen). Die Einstellungen der fertigen Bilder stehen in den `.json`-Dateien daneben. Gerendert wird 1,5-fach größer als 4K und dann verkleinert, damit Kanten sauber sind.

## Technik in Kürze

- `assets/js/main.js` berechnet alle Zustände (Fenster-Zoom, Jet-Flug, Sitzplan-Wischen, Wort-Aufhellen) direkt aus der echten Scrollposition, ohne Nachlauf. So steht man immer genau dort, wo man hingescrollt hat. Weiches Scrollen übernimmt der Browser selbst.
- Abschnitte 1 bis 3 sind „angeheftet“ (`position: sticky`), damit die Szene stehen bleibt, während gescrollt wird. Diese Bühnen sind so hoch wie der Bildschirm bei eingeklappter Adressleiste (`lvh`). Texte und Knöpfe stehen in der kleinen Höhe (`svh`). So bleibt am Handy unten kein dunkler Streifen, und nichts verschwindet hinter der Leiste.
- Der Fenster-Zoom zeichnet das Foto als Textur auf der Grafikkarte (`assets/js/fenster.js`, WebGL2). Er nimmt die kleinste Fassung, die für den stärksten Zoom reicht, am Handy höchstens 2208 x 3939 (Speicher). Ohne WebGL2 übernimmt das `<img>` mit CSS dieselbe Bewegung.
- Die Kopfzeile bekommt einen weichen Hintergrund, wo Text unter ihr durchläuft. Über dem gezoomten Foto liegt ein sanfter dunkler Schleier hinter ihr. Sobald es dort hell wird, wechselt sie auf dunkle Schrift mit hellbraunem Dunst. Gemessen wird an einer winzigen Graustufen-Kopie des Fotos. Die Stufen des hellbraunen Verlaufs stehen zweimal: in `.sky__band::before` (CSS) und als `BAND` in `main.js`. Bei Änderungen beide anpassen.
- Der Globus zeichnet mit der Grafikkarte (WebGL, ohne Bibliothek). Ohne WebGL zeichnet er denselben Globus als Canvas 2D. Er läuft nur, wenn er sichtbar ist.
- Auf sehr großen Bildschirmen (4K ohne Skalierung) wachsen Überschriften, Abstände und kleine Schrift mit.
- Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, bekommt ruhige Überblendungen statt Zoom und Flug.

## Flüssiges Scrollen (so viele Bilder pro Sekunde wie möglich)

Die Seite ist darauf gebaut, dass die Grafikkarte die Bewegung übernimmt und der Prozessor kaum etwas tun muss:

- Beim Scrollen ändern sich nur Verschiebung, Größe und Deckkraft fertiger Ebenen. Nichts muss neu gezeichnet oder neu angeordnet werden.
- Der Fenster-Zoom läuft als Textur auf der Grafikkarte. Ein per CSS stark vergrößertes Foto müsste der Browser bei jeder Zoomstufe neu aufbereiten: Das Bild stand dabei bis zu 106 ms still und sprang dann. Jetzt ändern sich pro Bild nur vier Zahlen.
- Weiche Lichter und Schatten sind fertige Bilder statt Effekte, die der Browser in jedem Bild neu rechnen müsste.
- Der Wechsel Jet zu Sitzplan schiebt zwei feste Masken übereinander, statt sie in jedem Bild neu zu berechnen. Die Masken gibt es nur während des Wechsels. Sonst müsste die Grafikkarte den Jet in jedem Bild über ein Zwischenbild zeichnen.
- Beim wortweisen Aufhellen ist jedes Wort eine eigene kleine Ebene: Es ändert sich nur die Deckkraft, nichts wird neu gezeichnet. Die Deckkraft geht höchstens bis 0,999, denn ein Sprung auf genau 1 lässt den Browser alle Ebenen neu aufbauen.
- Die Hero-Schrift bewegt sich nur, solange sie zu sehen ist. Die Kundenstimmen blenden oben und unten mit zwei Farbverläufen aus statt mit einer Maske.
- Positionen der Abschnitte werden einmal gemessen (und bei Größenänderung neu), nie während des Scrollens.
- Globus, Städte-Laufband und Kundenstimmen laufen nur, solange sie zu sehen sind.
- Bildschirme mit 120 Hz bekommen automatisch 120 Bilder pro Sekunde.

Gemessen (Chrome, Rechenzeit pro Bild im Mittel, ohne echte Grafikkarte): Desktop 1440 px etwa 1 bis 2 ms,
Handy 390 px (3-fache Pixeldichte) etwa 1 bis 1,5 ms, 4K etwa 1 bis 2 ms. Für 120 Bilder pro Sekunde stehen 8,3 ms zur Verfügung.
Wartezeit, bis ein neues Bild angezeigt werden kann (95 % aller Bilder, ebenfalls ohne echte Grafikkarte): Fenster-Zoom etwa 6 bis 7 ms,
Jet etwa 4 bis 6 ms. Mit echter Grafikkarte ist beides deutlich kürzer.
Wie auf einem Mittelklasse-Handy (390 px, Prozessor vierfach gedrosselt): Bilder über 16 ms im Fenster-Abschnitt 4,5 % (vorher 7,7 %),
im Jet-Abschnitt 0 % (vorher 4,7 %).

**Beim Anpassen bitte beibehalten:** neue Bewegungen nur über `transform` und `opacity`, keine Filter, Schatten oder Masken,
die sich beim Scrollen ändern, und keine Messungen (`getBoundingClientRect`, `offsetHeight`) im Scroll-Ablauf.

