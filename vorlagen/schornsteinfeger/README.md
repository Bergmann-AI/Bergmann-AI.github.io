# Vorlage „Schornsteinfeger“

Startseite für Schornsteinfeger, dazu Impressum und Datenschutz.
Fantasie-Marke „Rußwerk Schornsteinfeger“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Arbeit auf dem Dach im Vollbild |
| 2 | Ins Haus schauen | Trockenes oder feuchtes Holz mit je einem Foto, Wochen-Regler und Knopf „Jetzt kehren“, der Text sagt, was im Schornstein passiert |
| 3 | Leistungen | fünf Arbeiten neben Foto |
| 4 | Ihr Termin | drei Schritte vor Foto im Vollbild |
| 5 | Termin anfragen | Formular mit Heizungsart |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Rußwerk Schornsteinfeger“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Alle Preise, Kehrabstände und Texte von Betrieb und Innung bestätigen lassen: Wie oft gekehrt werden muss, steht im Feuerstättenbescheid und nicht im Regler auf der Seite. Wer als bevollmächtigter Bezirksschornsteinfeger arbeitet, muss hoheitliche Arbeiten und freie Leistungen getrennt nennen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `k_feucht` | Daniel Miksha | https://images.unsplash.com/photo-1786175652677-d4de6d9be43b |
| `k_trocken` | Sandra Grünewald | https://images.unsplash.com/photo-1606681569280-e9c33d57c204 |
| `dach` | Waldemar Brandt | https://images.unsplash.com/photo-1594560225349-7d4541d32e87 |
| `leiter` | Martin Martz | https://images.unsplash.com/photo-1685537711146-d6c29e41eeb6 |
| `toepfe` | Baptiste Lioi | https://images.unsplash.com/photo-1562774909-a67585efb8b4 |

## Schriften

Bevan, Scada, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
