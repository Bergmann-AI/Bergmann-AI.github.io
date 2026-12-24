# Vorlage „Pflasterbau und Außenanlagen“

Startseite für Pflasterer und Garten- und Landschaftsbauer, dazu Impressum und Datenschutz.
Fantasie-Marke „Pflasterbau Gummihammer“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Granitpflaster im Vollbild |
| 2 | Muster legen | fünf Muster mit Foto, vier Steine, Belastung und Fläche, Preis und Schotter |
| 3 | Kleine Arbeiten | fünf Preise neben Foto |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Anfrage | Formular, Muster und Fläche werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Aufmaß anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Pflasterbau Gummihammer“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Stein, Muster und Unterbau stehen in main.js (PS, PM, PL). Schichtdicken hängen vom Boden ab und werden beim Aufmaß festgelegt. Manche Städte verlangen bei versiegelten Flächen einen Abfluss auf dem eigenen Grundstück. Die Fotos zeigen das Muster, nicht jeden Stein, und sind keine eigenen Arbeiten.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `m_fisch` | Jannet Serhan | https://images.unsplash.com/photo-1599799394212-71860043b6d6 |
| `m_reihe` | Steven Thompson | https://images.unsplash.com/photo-1652096069725-b6ff1a3837d9 |
| `m_parkett` | Marek Lumi | https://images.unsplash.com/photo-1788099119933-4ceeabfed780 |
| `m_bogen` | Alexander Pell | https://images.unsplash.com/photo-1773920005580-f590d75fdfe5 |
| `m_rasen` | Kiran Naidu | https://images.unsplash.com/photo-1783295612722-24494caa298f |
| `granit` | William Ducret | https://images.unsplash.com/photo-1743802969597-cded1a7356bd |
| `fuge` | toinane | https://images.unsplash.com/photo-1551394846-d03c5a4bc4bc |
| `oben` | Fang Guo | https://images.unsplash.com/photo-1762033462515-82ef68f5841d |

## Schriften

Arvo, Merriweather Sans, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
