# Vorlage „Stuckateur“

Startseite für Stuckateure und Verputzer, dazu Impressum und Datenschutz.
Fantasie-Marke „Stuckateurbetrieb Kellenschlag“. Reines HTML, CSS und JavaScript, keine Bibliothek, kein Build-Schritt, nichts lädt von fremden Servern.

## Aufbau der Seite

| Nr. | Abschnitt | Was passiert |
|---|---|---|
| 1 | Einstieg | Hände mit Spachteln im Vollbild |
| 2 | Putz wählen | vier Putzarten als Foto im Vollbild, vier Farben, Preis nach Fläche |
| 3 | Preise | fünf Leistungen neben Foto |
| 4 | Ablauf | vier Schritte vor Foto im Vollbild |
| 5 | Anfrage | Formular, Putz und Fläche werden übernommen |

Am Handy steht unten immer die Leiste „Anrufen“ und „Wand ansehen lassen“.
Mit `?statisch` hinter der Adresse sind alle Einblendungen aus (für Screenshots). „Bewegung reduzieren“ (Systemeinstellung) wird beachtet.

## Für einen Kunden anpassen

1. **Name und Logo:** in `index.html`, `impressum.html`, `datenschutz.html` überall „Stuckateurbetrieb Kellenschlag“ ersetzen, Logo als SVG in `.marke` setzen, `assets/img/favicon.svg` ersetzen.
2. **Farben und Schriften:** in `assets/css/style.css` ganz oben im Block `:root`, zuerst `--accent` (Buttons) und `--link` (Textlinks).
3. **Telefon:** `tel:+490000000000` überall durch die echte Nummer ersetzen (internationale Form, ohne Leerzeichen und ohne die 0 der Vorwahl).
4. **Formular:** `data-empfaenger` am `<form>` auf die echte E-Mail-Adresse setzen. Das Formular öffnet das E-Mail-Programm. Soll die Anfrage direkt ankommen, in `assets/js/main.js` bei `mailto:` den eigenen Dienst (zum Beispiel n8n) eintragen und die Datenschutzerklärung anpassen.
5. **Öffnungszeiten:** an zwei Stellen gleich halten: Liste in `index.html` und `ZEITEN` oben in `assets/js/main.js` (0 = Sonntag, `null` = geschlossen).
6. **Adresse:** Einstieg, Kontakt, Fußzeile und den Link „Route planen“.
7. **Beispielwerte, die der Kunde liefern oder bestätigen muss:** Preise je Quadratmeter stehen in main.js (PR) und in der Liste. Vorarbeiten wie Grundierung oder Gerüst klären. Die Fotos zeigen den Putz als Beispiel, der Farbton liegt nur darüber. Das Foto mit den Hohlblocksteinen zeigt Maurerarbeit und wird am besten durch ein eigenes Bild ersetzt.
8. **Hinweise löschen:** alle Elemente mit `vorlage-hinweis`.
9. **Impressum und Datenschutz:** mit den echten Angaben füllen.
10. **Suchmaschinen:** `<meta name="robots" content="noindex, nofollow">` entfernen, sobald die Seite live geht.

## Fotos

Freie Fotos von Unsplash (Unsplash-Lizenz, auch gewerblich, Nennung freiwillig; sie steht im Impressum). Für einen echten Kunden durch eigene Fotos ersetzen, mit denselben Dateinamen in `assets/img`.

| Datei | Fotograf | Quelle |
|---|---|---|
| `w_glatt` | thomas heintz | https://images.unsplash.com/photo-1533628635777-112b2239b1c7 |
| `w_reibe` | Bernard Hermant | https://images.unsplash.com/photo-1523878288860-7ad281611901 |
| `w_kelle` | Neven Krcmarek | https://images.unsplash.com/photo-1473230841016-ca42011196d0 |
| `w_lehm` | David Clode | https://images.unsplash.com/photo-1535077314744-096d66e1fba7 |
| `kelle` | Sasun Bughdaryan | https://images.unsplash.com/photo-1768839725085-829e6ac7ac26 |
| `alt` | Bashy | https://images.unsplash.com/photo-1760073643328-88547b90611a |
| `mauer` | Solømen | https://images.unsplash.com/photo-1701850009190-2859ba2aeea6 |

## Schriften

Philosopher, Tajawal, alle unter SIL Open Font License, selbst gehostet in `assets/fonts`. Symbole: Lucide, ISC-Lizenz.
