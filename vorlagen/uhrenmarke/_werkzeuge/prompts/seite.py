"""Baut aus prompts.py eine Seite mit Kopier-Knöpfen:  python seite.py ordner/   (die Bilder uhr-*.jpg müssen daneben liegen)"""
import html, os, sys
from prompts import BILDER, HOCH, CLIPS
e = html.escape

def karte(p, art):
    zeilen = [('Startbild hochladen', p['start'])] if art == 'clip' else [('Anhängen', p['anhang'])]
    if art == 'clip': zeilen.append(('Länge', p['sek'] + ' Sekunden, höchste Auflösung'))
    zeilen.append(('Dateiname', p['datei']))
    dl = ''.join(f'<div><dt>{a}</dt><dd>{e(b)}</dd></div>' for a, b in zeilen)
    ziel = f'<p>{e(p["ziel"])}</p>' if p['ziel'] else ''
    return f'''<article id="{p['id']}">
<header><h3>{e(p['titel'])}</h3><label class="ok"><input type="checkbox" id="ok-{p['id']}"> Fertig</label></header>
{ziel}<dl>{dl}</dl>
<div class="prompt zu" id="t-{p['id']}" lang="en">{e(p['text'])}</div>
<div class="knoepfe"><button class="kopie" data-t="t-{p['id']}">Prompt kopieren</button><button class="mehr" data-t="t-{p['id']}" aria-expanded="false">Ganz anzeigen</button></div>
</article>'''

SEITE = f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Prompts für die Uhren-Website</title>
<meta name="claude:search" content="Arbeitsliste mit fertigen Prompts zum Kopieren für eine Uhren-Website mit Scroll-Film: Bilder in ChatGPT, Clips in Grok, dazu Vorlagenbilder der 3D-Uhr, eine Prüfliste und Dateinamen. Petrolfarbener Kopf mit Stahluhr, Karten mit Kopier-Knopf und Häkchen.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Forum&family=Jost:wght@400;500;600&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0c1517);--ink:light-dark(#10191b,#e9efef);--leise:light-dark(#4d5b5e,#a5b4b6);--petrol:#06363f;--feld:light-dark(#eceeed,#142124);--linie:light-dark(#cfd5d5,#2c3d41);--akz:#d6571f;--knopf:light-dark(#06363f,#e9efef);--knopft:light-dark(#fff,#0c1517)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
html{{scroll-padding-top:20px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Jost,"Century Gothic",Futura,sans-serif;overflow-x:clip}}
.w{{max-width:1120px;margin:auto;padding:0 20px}}
.kopf{{background:var(--petrol);color:#fff}}
.kopf .w{{display:grid;grid-template-columns:1.1fr .9fr;gap:32px;align-items:center;min-height:520px}}
.kopf img{{width:100%;height:520px;object-fit:cover;object-position:50% 45%;display:block}}
h1,h2,h3{{font-family:Forum,"Times New Roman",serif;font-weight:400;line-height:1.08;margin:0;text-wrap:balance}}
h1{{font-size:clamp(36px,6vw,52px)}}h2{{font-size:clamp(30px,4.5vw,40px)}}h3{{font-size:26px}}
.kopf p{{font-size:19px;max-width:34ch;margin:18px 0 26px}}
.weg{{display:flex;flex-wrap:wrap;gap:10px}}.weg a{{color:#fff;border:1px solid #7fa3a9;border-radius:4px;padding:10px 16px;min-height:44px;text-decoration:none}}.weg a:hover{{background:#fff;color:var(--petrol)}}
section{{padding:64px 0 0}}section>.w>p{{max-width:62ch;color:var(--leise);margin:12px 0 0}}
.refs{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:24px}}.refs img{{width:100%;height:auto;display:block;border-radius:4px}}.refs figure{{margin:0}}.refs figcaption{{font-size:15px;color:var(--leise);padding-top:6px}}
.karten{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:28px}}
article{{background:var(--feld);border-radius:6px;padding:22px;display:flex;flex-direction:column}}
article header{{display:flex;justify-content:space-between;gap:12px;align-items:start}}
article p{{margin:8px 0 0;color:var(--leise)}}
article:has(.ok input:checked){{opacity:.6}}
.ok{{display:flex;align-items:center;gap:8px;min-height:44px;margin-top:-8px;font-size:16px;cursor:pointer;flex:none}}.ok input{{width:22px;height:22px;accent-color:var(--akz)}}
dl{{margin:14px 0;font-size:16px}}dl div{{display:grid;grid-template-columns:8.2em 1fr;gap:8px;padding:5px 0;border-top:1px solid var(--linie)}}dt{{color:var(--leise)}}dd{{margin:0;font-weight:500;overflow-wrap:anywhere}}
.prompt{{white-space:pre-line;font-size:15px;line-height:1.5;background:var(--bg);border-radius:4px;padding:14px;flex:1}}
.prompt.zu{{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;padding-bottom:0;border-bottom:14px solid var(--bg);flex:none}}
.knoepfe{{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}}
button{{font:500 16px/1 Jost,sans-serif;min-height:48px;border-radius:4px;padding:0 18px;cursor:pointer;border:1px solid var(--linie);background:none;color:var(--ink);transition:transform .12s}}
button:active{{transform:scale(.97)}}.kopie{{background:var(--knopf);color:var(--knopft);border-color:transparent;flex:1 1 auto}}.kopie.da{{background:#b3440f;color:#fff}}
:focus-visible{{outline:3px solid var(--akz);outline-offset:3px}}
ol,ul{{padding-left:1.2em;margin:18px 0 0;max-width:66ch}}li{{margin:8px 0;padding-left:4px}}
.zwei{{display:grid;grid-template-columns:1fr 1fr;gap:40px}}
.ende{{margin-top:72px;background:var(--petrol);color:#fff;padding:52px 0 60px}}
@media(max-width:760px){{.kopf .w{{grid-template-columns:1fr;padding-top:40px;gap:20px}}.kopf img{{height:340px}}.karten,.zwei{{grid-template-columns:minmax(0,1fr)}}.zwei{{gap:32px}}article{{padding:18px}}section{{padding-top:52px}}dl div{{grid-template-columns:7.4em 1fr}}}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
</style></head><body>
<div class="kopf"><div class="w"><div><h1>Prompts für die Uhren-Website</h1>
<p>{len(BILDER)} Bilder in ChatGPT, {len(CLIPS)} Clips in Grok. Danach die Handy-Fassung. Den Rest mache ich.</p>
<nav class="weg" aria-label="Abschnitte"><a href="#uhr">Uhr</a><a href="#bilder">Bilder</a><a href="#clips">Clips</a><a href="#handy">Handy</a><a href="#pruefen">Prüfen</a></nav></div>
<img src="uhr-kopf.jpg" alt="3D-Modell der Stahluhr mit petrolfarbenem Zifferblatt" width="900" height="1040"></div></div>

<section id="uhr"><div class="w"><h2>Zuerst: die Uhr hochladen</h2>
<p>Das ist unsere eigene Uhr aus Blender. Lade die ersten zwei Bilder in ChatGPT hoch, bevor du den ersten Prompt schickst. So sieht die Uhr überall gleich aus. Zum Speichern lange auf das Bild drücken, die Dateien liegen auch im Chat mit Claude.</p>
<div class="refs"><figure><img src="uhr-vorne.jpg" alt="Uhr von vorne" width="1200" height="1500"><figcaption>Vorne</figcaption></figure><figure><img src="uhr-schraeg.jpg" alt="Uhr schräg von links" width="1200" height="1500"><figcaption>Schräg</figcaption></figure><figure><img src="uhr-seite.jpg" alt="Uhr von der Seite mit Krone" width="1200" height="1500"><figcaption>Seite</figcaption></figure></div></div></section>

<section id="bilder"><div class="w"><h2>Bilder in ChatGPT</h2>
<p>Alles in einem einzigen Chat und in dieser Reihenfolge, dann bleibt der Mann derselbe. Gefällt dir ein Bild nicht, schreib „Noch einmal, gleicher Prompt“ und ändere nur eine Sache.</p>
<div class="karten">{''.join(karte(p, 'bild') for p in BILDER)}</div></div></section>

<section id="clips"><div class="w"><h2>Clips in Grok</h2>
<p>Bild als Startbild hochladen, Prompt einfügen, längste und schärfste Einstellung wählen. Ton ist egal, den entferne ich. Mach von jedem Clip zwei bis drei Versuche und schick mir den besten.</p>
<div class="karten">{''.join(karte(p, 'clip') for p in CLIPS)}</div></div></section>

<section id="handy"><div class="w"><h2>Danach: Handy-Fassung</h2>
<p>Erst anfangen, wenn dir die Bilder im Querformat gefallen. Danach machst du die fünf Clips noch einmal mit denselben Clip-Prompts, aber mit diesen Hochformat-Bildern als Start. An den Dateinamen hängst du „-hoch“.</p>
<div class="karten">{''.join(karte(p, 'bild') for p in HOCH)}</div></div></section>

<section id="pruefen"><div class="w zwei"><div><h2>Kurz prüfen</h2>
<ul><li>Hände: fünf Finger, nichts verdreht?</li><li>Uhr: Petrol, weiße Striche, oranger Sekundenzeiger?</li><li>Mann: in jedem Bild dasselbe Gesicht?</li><li>Stadt: kein bekanntes Gebäude zu erkennen?</li><li>Clip: kein Schnitt, kein Wackeln, erstes Bild wie dein Startbild?</li></ul>
<p>Ist nur die Schrift auf dem Zifferblatt krumm, macht das nichts. Die setze ich mit der echten 3D-Uhr sauber darüber.</p></div>
<div><h2>So schickst du es mir</h2>
<ul><li>Originaldatei herunterladen, kein Screenshot, nicht über WhatsApp.</li><li>Hier in den Chat hochladen oder in einen Google-Drive-Ordner „Uhrenmarke“ legen.</li><li>Schick mir zuerst nur Bild 1. Wenn es passt, machst du den Rest.</li></ul></div></div></section>

<div class="ende"><div class="w"><h2>Das mache ich</h2>
<ul><li>3D-Uhr zum Drehen und Zerlegen, mit Uhrwerk und drei Zifferblättern</li><li>Scroll-Film aus deinen Clips, der Sturz läuft rückwärts</li><li>Kollektion, Gravur, Größen-Check, Warenkorb mit Anfrage, Chat-Beratung</li><li>Alle deutschen Texte, Hinweis „mit KI erstellt“, Impressum und Datenschutz als Vorlage</li></ul></div></div>
<script>{{
const $=i=>document.getElementById(i);
document.addEventListener('click',async ev=>{{const b=ev.target.closest('button');if(!b)return;const t=$(b.dataset.t);
 if(b.classList.contains('mehr')){{const zu=t.classList.toggle('zu');b.textContent=zu?'Ganz anzeigen':'Weniger';b.setAttribute('aria-expanded',!zu);return}}
 let ok=true;try{{await navigator.clipboard.writeText(t.textContent)}}catch{{ok=false;t.classList.remove('zu');const r=document.createRange();r.selectNodeContents(t);const s=getSelection();s.removeAllRanges();s.addRange(r)}}
 b.textContent=ok?'Kopiert':'Markiert, jetzt kopieren';b.classList.add('da');setTimeout(()=>{{b.textContent='Prompt kopieren';b.classList.remove('da')}},2200)}});
let st={{}};try{{st=JSON.parse(localStorage.getItem('uhr-prompts')||'{{}}')}}catch{{}}
for(const c of document.querySelectorAll('.ok input')){{c.checked=!!st[c.id];c.addEventListener('change',()=>{{st[c.id]=c.checked;try{{localStorage.setItem('uhr-prompts',JSON.stringify(st))}}catch{{}}}})}}
}}</script></body></html>'''
ziel = sys.argv[1] if len(sys.argv) > 1 else '.'
open(os.path.join(ziel, 'index.html'), 'w').write(SEITE)
