# Vorlage „Zahnarzt“

Startseite für eine Zahnarztpraxis, dazu Impressum und Datenschutz.
Fantasie-Marke „Zahnarztpraxis Weißdorn“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Foto im Vollbild, Text auf einer hellen Karte, zweiter Button für Schmerzen |
| 2 | Weshalb möchten Sie kommen? | Fächer mit vier Fotos: Schmerzen, erster Besuch, Zahnreinigung, Angst. Die offene Tafel sagt, was passiert |
| 3 | Was im Zahn passiert | fünf Fotos zum Umschalten: Loch, Füllung, Wurzelbehandlung, Krone, Implantat, je mit kurzer Erklärung |
| 4 | Behandlungen | sechs Punkte neben einem Foto |
| 5 | Praxis | drei Räume, Lage |
| 6 | Kosten | Fragen zu Kasse, Zahnersatz und Raten |
| 7 | Termin | Rückruf anfragen, Sprechzeiten, Adresse, Notdienst |

Am Handy steht unten immer die Leiste „Anrufen“ und „Termin anfragen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Zahnarztpraxis Weißdorn“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Die fünf kurzen Erklärungen unter „Was im Zahn passiert“ fachlich freigeben (Fotos sind Beispiele von Modellen), Behandlungen, Ablauf bei Angst und bei Schmerzen, Aufzug, Ratenzahlung, Antworten unter „Kosten“ und der Hinweis zum Notdienst (zuständige Kammer). Für Heilberufe gilt das Heilmittelwerbegesetz: keine Erfolgsversprechen, keine Vorher-nachher-Bilder von Eingriffen.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `z_loch` | TDG Philippines | https://images.unsplash.com/photo-1777793389944-f7165259a05c |
| `z_fuellung` | Caroline LM | https://images.unsplash.com/photo-1606811971618-4486d14f3f99 |
| `z_wurzel` | Jonathan Borba | https://images.unsplash.com/photo-1588776814546-1ffcf47267a5 |
| `z_krone` | TDG Philippines | https://images.unsplash.com/photo-1777445826358-f95518f49b44 |
| `z_implantat` | TDG Philippines | https://images.unsplash.com/photo-1777444270707-850bfe730c10 |
| `held` | D Dental Office | https://images.unsplash.com/photo-1663755787934-3742b0f5983a |
| `schmerz` | Caroline LM | https://images.unsplash.com/photo-1606811841689-23dfddce3e95 |
| `neu` | Caroline LM | https://images.unsplash.com/photo-1606811842243-af7e16970c1f |
| `reinigung` | Lesly Juarez | https://images.unsplash.com/photo-1489278353717-f64c6ee8a4d2 |
| `ruhe` | Zulfugar Karimov | https://images.unsplash.com/photo-1762341116682-cef250137a24 |
| `modell` | D Dental Office | https://images.unsplash.com/photo-1663755489920-5e09f66d011a |
| `raum` | Benyamin Bohlouli | https://images.unsplash.com/photo-1629909613654-28e377c37b09 |
| `glas` | Jose Vazquez | https://images.unsplash.com/photo-1609207825181-52d3214556dd |
| `scan` | Quang Tri NGUYEN | https://images.unsplash.com/photo-1600170311833-c2cf5280ce49 |

## Schriften

Schibsted Grotesk, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
