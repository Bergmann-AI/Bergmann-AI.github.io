# Studie „KIMI — GRIDO1 Racing Systems“

Nachbau einer bestehenden Fahrer-Seite über Kimi Antonelli, genau nach der Vorlage des Auftraggebers: Aufbau, Texte, Bilder, Bewegung und Bedienung. Alles steckt in einer einzigen Datei (`index.html`). Kein Build-Schritt, kein Framework.

**Wichtig:** Die Seite zeigt eine echte Person und echte Marken (Mercedes-AMG, Petronas). Sie ist eine Studie, keine Vorlage für Kunden. Bevor sie öffentlich auf bergmann-ai.github.io erscheint (das passiert beim Zusammenführen in `main`), Bild- und Markenrechte klären. Die Seite trägt deshalb `noindex`.

**Ansehen:** im Ordner `vorlagen/kimi-antonelli` einen lokalen Server starten, z. B. `python3 -m http.server`, dann `http://localhost:8000` öffnen. Per Doppelklick lädt die 3D-Szene nicht.

## Was von außen geladen wird

- **three.js 0.185 und Lenis 1.3.26** (weiches Scrollen) von cdn.jsdelivr.net, über eine Import-Map. Das sind die einzigen fremden Programmteile.
- **Bilder, 3D-Modell, Licht und Masken** von `storage.getlayers.ai/assets/kimi-04a9449ab2/` (eine Adresse in `ASSET_BASE_URL`).
- **Schriften** Oswald und Space Grotesk von Google Fonts.

Alles lädt sofort beim Öffnen, ohne Einwilligung. Für eine echte deutsche Seite müssten Schriften, three.js und Lenis auf den eigenen Server, sonst braucht es ein Einwilligungs-Banner.

Fehlt eine Datei, erscheint oben ein oranger Balken mit ihrer Adresse. Ohne WebGL steht statt der 3D-Szene ein Standbild.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| – | Ladeschleier | Helm-Silhouette füllt sich, dann hebt sich der Schleier |
| 1 | Startbild | 3D-Szene: Porträt mit Helm, der Helm brennt weg, danach zeigt die Maus ihn wieder |
| 2 | „The season so far“ | Weltkarte aus 8.004 Punkten, die Strecke wird in 6 Sekunden abgefahren, danach leuchtet ein Fadenkreuz unter der Maus |
| 3 | „From karts to F1“ | Zeitleiste mit sieben Bildern, Faden mit drehendem Quadrat |
| 4 | „From the paddock“ | Höhenlinien im Hintergrund, Zahlen, Rennkalender |
| 5 | „Keep pushing forward“ | Fußbereich mit Helm, Menü und Rechtslink |

Die ersten drei Blöcke liegen gestapelt: Der nächste schiebt sich über den vorigen, der dabei etwas kleiner und dunkler wird.

## Hinweise zum Code

- Der mitgelieferte Code (Szene, Geräte-Stufen, Kartendaten, Rundenanimation, Punkte-Effekt, Maße) steht wörtlich in der Datei, nur ohne TypeScript-Typen.
- Drei kleine Ergänzungen gegenüber der Vorlage: Ladefehler der Szene melden die Adresse, bei „Bewegung reduzieren“ stehen alle Einblendungen sofort, und die Kopfzeile trägt `noindex`.
- Der Prüfer meldet viele Layout-Berechnungen beim Scrollen. Das kommt von der Parallaxe über `top`, die die Vorlage ausdrücklich verlangt.

## Handy

Die Handy-Ansicht folgt der Vorlage (unter 640 px: Startbild untereinander, Zeitleiste als Spalte, Kalender mit drei Karten, Menü als Liste). Geprüft in 360, 375, 390 und 412 px Breite hochkant und 844 × 390 quer: nichts ragt seitlich heraus, keine Fehler in der Konsole.

Ergänzt gegenüber der Vorlage:

- Menü-Knopf und Social-Links haben eine Tippfläche von mindestens 24 × 24 px (WCAG 2.2), sichtbar ändert sich nichts.
- Die Social-Links im Fußbereich haben am Handy Abstand zueinander (vorher stand dort „INSTXYOUTUBE“).
- Handy quer (Bildschirm unter 500 px hoch): „The season so far“ passt auf einen Bildschirm, und „From the paddock“ ist mindestens so hoch, dass Zahlen und Text sich nicht überlappen.
