# Bergmann AI Website

Strategie und nächste Schritte: zuerst `STRATEGIE.md` lesen (neue Ausrichtung „Next Generation Websites“ vom 10.12.2026, mit Reihenfolge: Konzept erst auf eine Website, Funktionen prüfen, dann auf alle Vorlagen). Sie ist Richtung, kein Auftrag für eine Plattform oder ein Framework.

Website-Arbeit (bauen, umbauen, polieren, prüfen): zuerst den Skill `website-regie` laden, im Skill-Tool z. B. als `anthropic-skills:website-regie`. Er regelt, wie impeccable, taste-skill und 3d-website zusammenarbeiten.

Texte (schreiben, umschreiben, kürzen, prüfen, auch einzelne Buttons, Überschriften, FAQ, Meta-Texte): zusätzlich den Skill `website-texte` laden (liegt in `.claude/skills/website-texte/`, nach dem Hochladen in claude.ai z. B. als `anthropic-skills:website-texte`). Prüfskript: `python3 .claude/skills/website-texte/scripts/texte_pruefen.py index.html --anrede sie`. Überschriften-Gerüst: `--gliederung`. Varianten für H1, Buttons und Kernsätze vorsortieren: `--varianten varianten.txt --art h1`.
