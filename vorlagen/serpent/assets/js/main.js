/* Bedienung der Seite: Scrollen, Farben, Ansichten, Filter, Tasche, Kasse. Die 3D-Szene liegt in assets/3d/szene.js. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, ruhig = html.classList.contains('rm'), statisch = navigator.webdriver || /[?&]statisch\b/.test(location.search);
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hoch = matchMedia('(max-aspect-ratio: 95/100), (max-width: 760px) and (min-height: 561px)'), film = $('.film'), buehne = $('.buehne'), kopf = $('.kopf');
const teile = { held: $('[data-teil="held"]'), hand: $('[data-teil="hand"]'), ansicht: $('[data-teil="ansicht"]') }, wort = $('.wort');
let szene = null, W = innerWidth, H = innerHeight, weg = 1, S = 0, ziel = 0, ohne3d = html.classList.contains('no-3d');

/* ---------- Farben und Namen ---------- */
const METALL = { gelb: '18k yellow gold', weiss: '18k white gold', rose: '18k rose gold' }, STEIN = { smaragd: 'Emerald', rubin: 'Ruby', diamant: 'Diamond' };
const wahl = { metall: 'gelb', stein: 'smaragd', groesse: 'M' };
const geld = n => '$' + n.toLocaleString('en-US');

function gruppe(root, attr, tu) {                                          // Auswahlgruppe mit Pfeiltasten
  const k = $$(`[data-${attr}]`, root);
  k.forEach((b, i) => {
    b.addEventListener('click', () => tu(b.dataset[attr]));
    b.addEventListener('keydown', e => { const r = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!r) return; e.preventDefault(); const n = k[(i + r + k.length) % k.length]; n.focus(); tu(n.dataset[attr]); });
  });
}
const markiere = (attr, wert) => $$(`[role="radio"][data-${attr}]`).forEach(b => { const an = b.dataset[attr] === wert; b.setAttribute('aria-checked', an); b.tabIndex = an ? 0 : -1; });
function setzeStein(s) { wahl.stein = s; markiere('stein', s); $$('[data-stein-name]').forEach(e => { e.textContent = STEIN[s]; }); $('[data-stein-klein]').textContent = STEIN[s].toLowerCase(); szene?.steinWahl(s); }
function setzeMetall(m) { wahl.metall = m; markiere('metall', m); $('[data-metall-name]').textContent = METALL[m]; szene?.metallWahl(m); }
function setzeGroesse(g) { wahl.groesse = g; markiere('groesse', g); if (szene) szene.z.zoomZ = zoomStufe * GROESSE[g]; }
$$('.steine').forEach(g => gruppe(g, 'stein', setzeStein)); gruppe($('.metalle'), 'metall', setzeMetall); gruppe($('.groessen'), 'groesse', setzeGroesse);

/* ---------- Scrollen ---------- */
const teil = $('[data-wahl]'), nach = $('[data-nach]');
function umbau() { if (hoch.matches) { if (teil.parentNode !== nach) nach.append(teil); } else if (teil.parentNode !== teile.ansicht) teile.ansicht.append(teil); }
function messen() {
  umbau(); W = buehne.clientWidth; H = buehne.clientHeight; const lang = hoch.matches ? innerHeight * 6.4 : film.offsetHeight; weg = Math.max(1, lang - H);
  szene?.groesse(W, H); lies(); strich();
}
function lies() {
  const y = scrollY - film.offsetTop; ziel = klemm(y / weg); const unten = $('#collection').getBoundingClientRect().top;
  kopf.classList.toggle('fest', unten < 70); if (ohne3d) kopf.classList.toggle('hell', teile.ansicht.getBoundingClientRect().top < 40);
  $('.nav__k').classList.toggle('an', unten < innerHeight * .5);
}
const zeige = (e, a) => { e.style.opacity = a.toFixed(3); const v = a > .02 ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; e.inert = a < .5; };
let gezeigt = -1;                                                          // Stand, den die Oberflaeche gerade zeigt
function oberflaeche() {
  if (ohne3d) return; gezeigt = S;
  const a = 1 - weich(.004, .05, S); zeige(teile.held, a); wort.style.opacity = (1 - weich(.012, .085, S)).toFixed(3); wort.style.transform = `translate3d(0,${(-S * 260).toFixed(1)}px,0)`;
  zeige(teile.hand, weich(.435, .475, S) * (1 - weich(.535, .57, S))); zeige(teile.ansicht, weich(.905, .965, S)); [.783, .792, .818].forEach((g, i) => kopf.classList.toggle('h' + (i + 1), S > g));
}
let fahrt = null;
function fahre(y, dauer = 900) {                                          // sanfte Fahrt, die jede eigene Bewegung sofort abbricht
  cancelAnimationFrame(fahrt); if (ruhig || statisch) { scrollTo(0, y); return; }
  const von = scrollY, t0 = performance.now(), s = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const lauf = t => { const k = klemm((t - t0) / dauer); scrollTo(0, von + (y - von) * s(k)); if (k < 1) fahrt = requestAnimationFrame(lauf); }; fahrt = requestAnimationFrame(lauf);
}
['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => cancelAnimationFrame(fahrt), { passive: true }));
const beiS = s => film.offsetTop + weg * s;
const zuSzene = (s, d) => ohne3d ? fahre((s < .7 ? teile.hand : teile.ansicht).offsetTop + film.offsetTop, 700) : fahre(beiS(s), d);
$$('[data-story]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); menue(false); if (!ohne3d && ziel > .4) { scrollTo(0, 0); S = 0; } zuSzene(.5, 7200); }));
$$('[data-anfang], .logo[href="#top"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); menue(false); fahre(0, 1600); }));
$('[data-personalize]').addEventListener('click', () => zuSzene(1, 5200));
$('[data-viper]').addEventListener('click', e => { e.preventDefault(); zuSzene(1, 1100); });

/* ---------- Menue am Handy ---------- */
const mk = $('.menue-knopf'), mn = $('#menue');
function menue(auf) { mn.hidden = !auf; mk.setAttribute('aria-expanded', auf); html.style.overflow = auf ? 'hidden' : ''; kopf.classList.toggle('im-menue', auf); kopf.style.color = auf ? 'var(--hell)' : ''; kopf.style.backgroundColor = auf ? 'transparent' : ''; }
mk.addEventListener('click', () => menue(mn.hidden)); addEventListener('keydown', e => { if (e.key === 'Escape') { if (!mn.hidden) { menue(false); mk.focus(); } else if (gross) grossAnsicht(false); } });

/* ---------- Kollektion ---------- */
const reiter = $('.reiter'), rs = $('.reiter__strich'); let art = 'all', edel = 'all';
function strich() { const b = $('button[aria-pressed="true"]', reiter); if (b) rs.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})`; }
function filtern() {
  let n = 0; $$('.karte').forEach(k => { const an = (art === 'all' || k.dataset.art === art) && (edel === 'all' || k.dataset.edelstein === edel); k.hidden = !an; n += an; });
  $('[data-leer]').hidden = n > 0; $$('button[data-filter]', reiter).forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === art)); $$('[data-edel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.edel === edel)); strich();
}
$$('[data-filter]').forEach(b => b.addEventListener('click', e => { art = b.dataset.filter; if (b.closest('[data-leer]')) edel = 'all'; filtern(); if (b.tagName === 'A') { e.preventDefault(); menue(false); const y = $('#collection').offsetTop; if (Math.abs(scrollY - y) > H * 1.6 && !ohne3d) { sprung(y); } else fahre(y, 900); } }));
$$('[data-edel]').forEach(b => b.addEventListener('click', () => { edel = b.dataset.edel; filtern(); }));
$('.reiter__mehr').addEventListener('click', e => { const f = $('#filter'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); });
function sprung(y) {                                                        // weite Wege nicht durch den ganzen Film spulen
  if (ruhig || statisch) { scrollTo(0, y); return; } const m = $('#inhalt'); m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(a => { scrollTo(0, y); lies(); S = ziel; m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); a.cancel(); });
}

/* ---------- Ansicht zum Drehen ---------- */
const dreh = $('[data-dreh]'), GROESSE = { S: .95, M: 1, L: 1.05 }; let zoomStufe = 1, gross = false, zieht = null;
const SICHT = { front: [0, 0, 0], side: [-1.12, .10, 0], back: [Math.PI, .06, 0], gem: [.30, .12, 1] };
const sichtKnopf = n => $$('[data-sicht]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sicht === n));
function sicht(n) { if (!szene) return; const [y, x, g] = SICHT[n], z = szene.z, u = Math.PI * 2; z.yawZ = y + Math.round((z.yaw - y) / u) * u; z.nickZ = x; z.nahZ = g; sichtKnopf(n); }
$$('[data-sicht]').forEach(b => b.addEventListener('click', () => sicht(b.dataset.sicht)));
function zoom(r) { zoomStufe = klemm(zoomStufe * (r > 0 ? 1.16 : 1 / 1.16), .74, 1.56); if (szene) szene.z.zoomZ = zoomStufe * GROESSE[wahl.groesse]; }
$$('[data-zoom]').forEach(b => b.addEventListener('click', () => zoom(+b.dataset.zoom)));
function grossAnsicht(an) { gross = an; const b = $('[data-voll]'); teile.ansicht.classList.toggle('gross', an); b.setAttribute('aria-pressed', an); b.setAttribute('aria-label', an ? 'Close large view' : 'Large view'); if (szene) szene.z.vollZ = an ? 1 : 0; teil.inert = an && !hoch.matches; }
$('[data-voll]').addEventListener('click', () => grossAnsicht(!gross));
function drehe(dx, dy) { const z = szene.z; z.yawZ += dx; z.nickZ = klemm(z.nickZ + dy, -.95, .95); sichtKnopf(''); }
dreh.addEventListener('pointerdown', e => { if (!szene || e.button) return; zieht = { x: e.clientX, y: e.clientY, vx: 0, t: performance.now() }; dreh.setPointerCapture(e.pointerId); dreh.classList.add('zieht'); });
dreh.addEventListener('pointermove', e => { if (!zieht) return; const dx = (e.clientX - zieht.x) * .0085, dy = (e.clientY - zieht.y) * .006, t = performance.now(); drehe(dx, e.pointerType === 'touch' ? dy * .5 : dy); zieht.vx = dx / Math.max(8, t - zieht.t); Object.assign(zieht, { x: e.clientX, y: e.clientY, t }); });
const los = () => { if (!zieht) return; if (performance.now() - zieht.t < 60) szene.z.yawZ += klemm(zieht.vx * 170, -1.3, 1.3); zieht = null; dreh.classList.remove('zieht'); };
dreh.addEventListener('pointerup', los); dreh.addEventListener('pointercancel', los);
dreh.addEventListener('keydown', e => { const r = { ArrowLeft: [-.26, 0], ArrowRight: [.26, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }[e.key]; if (r && szene) { e.preventDefault(); drehe(...r); } });
$('.wahl__hilfe').addEventListener('click', e => { const m = $('#groessen'); m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', !m.hidden); });

/* ---------- Tasche ---------- */
const RING = { venna: { name: 'Venna ring', text: 'Ruby', preis: 1650, bild: 'karte-venna-560.webp' }, coil: { name: 'Coil ring', text: 'Emerald', preis: 2100, bild: 'karte-coil-560.webp' } };
let stuecke = []; try { stuecke = JSON.parse(sessionStorage.getItem('serpent-bag') || '[]'); } catch { /* ohne Speicher geht es auch */ }
const beutel = $('#bag'), kasse = $('#checkout');
const el = (t, x, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; return e; };
function taschen() {
  try { sessionStorage.setItem('serpent-bag', JSON.stringify(stuecke)); } catch { /* s. o. */ }
  const n = stuecke.length, sum = stuecke.reduce((a, s) => a + s.preis, 0); $$('[data-zahl]').forEach(e => { e.textContent = n; }); $$('[data-summe]').forEach(e => { e.textContent = geld(sum); });
  $('[data-stueck]').textContent = n + (n === 1 ? ' piece' : ' pieces'); $('[data-beutel-leer]').hidden = n > 0; $('[data-summe-zeile]').hidden = !n; $('[data-kasse]').hidden = !n; $('[data-weiter]').hidden = n > 0;
  $('[data-liste]').replaceChildren(...stuecke.map((s, i) => { const li = el('li', [s.name, ...s.text.split(' · '), s.groesse, geld(s.preis)].filter(Boolean).join('\u00a0· ')), b = el('button', 'Remove'); b.type = 'button'; b.setAttribute('aria-label', 'Remove ' + s.name); b.addEventListener('click', () => { stuecke.splice(i, 1); taschen(); (n > 1 ? $('[data-kasse]') : $('[data-weiter]')).focus(); }); li.append(b); return li; }));
  $('[data-kassenliste]').replaceChildren(...stuecke.map(s => { const li = el('li'), im = new Image(), d = el('div'); im.src = 'assets/img/' + s.bild; im.alt = ''; im.width = 98; im.height = 112; const p = el('p', s.text); if (s.groesse) p.append(document.createElement('br'), 'Size ' + s.groesse); d.append(el('h3', s.name), p); li.append(im, d, el('strong', geld(s.preis))); return li; }));
}
function dazu(s) { stuecke.push(s); taschen(); const b = $('.tasche-knopf'); b.classList.remove('huepf'); void b.offsetWidth; b.classList.add('huepf'); }
$('[data-wahl]').addEventListener('submit', e => {
  e.preventDefault(); const b = $('.wahl__los'), t = $('[data-los]'); if (b.getAttribute('aria-busy') === 'true') return; b.setAttribute('aria-busy', 'true'); t.textContent = 'Adding to bag';
  setTimeout(() => { dazu({ name: 'Viper cuff', text: METALL[wahl.metall] + ' · ' + STEIN[wahl.stein], groesse: wahl.groesse, preis: 4800, bild: 'karte-viper-560.webp' }); t.textContent = 'Added to bag'; b.setAttribute('aria-busy', 'false'); setTimeout(() => { if (b.getAttribute('aria-busy') !== 'true') t.textContent = 'Add to bag'; }, 1800); }, ruhig ? 0 : 850);
});
$$('[data-ring]').forEach(b => b.addEventListener('click', () => { const r = RING[b.dataset.ring]; dazu({ ...r }); b.textContent = 'Added to bag'; setTimeout(() => { b.textContent = 'Add to bag'; }, 1600); }));
const oeffne = d => { if (!d.open) d.showModal(); };
$('[data-bag]').addEventListener('click', () => { menue(false); oeffne(beutel); });
$$('[data-zu]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
beutel.addEventListener('click', e => { if (e.target === beutel) { const r = beutel.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) beutel.close(); } });
const HINWEIS = $('[data-hinweis]').textContent;
$('[data-kasse]').addEventListener('click', () => { beutel.close(); $('[data-hinweis]').textContent = HINWEIS; oeffne(kasse); });
$('[data-weiter]').addEventListener('click', () => { beutel.close(); const y = $('#collection').offsetTop; if (Math.abs(scrollY - y) > 40) sprung(y); });
$('[data-zum-beutel]').addEventListener('click', () => { kasse.close(); oeffne(beutel); });
$('[data-pruefen]').addEventListener('click', () => { $('[data-hinweis]').textContent = 'This is a preview. Nothing was ordered and nothing was sent.'; });
$('[data-gruss]').addEventListener('click', e => { const g = $('#gruss'); g.hidden = !g.hidden; e.currentTarget.setAttribute('aria-expanded', !g.hidden); if (!g.hidden) $('#gruss-text').focus(); else $('[data-gruss-text]').textContent = $('#gruss-text').value.trim() ? 'Gift message added' : 'Add a gift message'; });
taschen(); filtern();

/* ---------- Start ---------- */
addEventListener('scroll', lies, { passive: true }); new ResizeObserver(messen).observe(buehne); hoch.addEventListener('change', messen); document.fonts?.ready.then(strich); messen(); oberflaeche();
let sichtbar = true, zuletzt = 0, maus = 0; new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; }, { rootMargin: '10%' }).observe(buehne);
const zeiger = e => { if (szene && S < .12) { const r = buehne.getBoundingClientRect(); szene.zeiger(e.clientX - r.left, e.clientY - r.top); maus = performance.now(); } };
if (!ruhig) { addEventListener('pointermove', zeiger, { passive: true }); addEventListener('pointerdown', zeiger, { passive: true }); document.addEventListener('pointerleave', () => { szene?.z.blickZ.set(0, 0); }); }

function takt(t) {
  requestAnimationFrame(takt); const dt = Math.min(.1, (t - zuletzt) / 1000 || .016); zuletzt = t; if (document.hidden) return;
  S = ruhig || statisch || Math.abs(ziel - S) < 1e-5 ? ziel : S + (ziel - S) * (1 - Math.exp(-dt * 7)); if (S !== gezeigt) oberflaeche();
  if (!szene || !sichtbar) return; szene.z.S = S; if (gross && S < .9) grossAnsicht(false);
  if (S < .12) { szene.leben(dt, t / 1000); if (!ruhig && t - maus > 3200) szene.z.blickZ.set(Math.sin(t / 2600) * .10, Math.sin(t / 3700) * .05); }
  szene.bild(dt, t / 1000);
}
async function los3d() {
  if (ohne3d) return; const c = $('.scene'), klein = hoch.matches || W * Math.min(devicePixelRatio, 2) < 1500, B = 'assets/img/';
  try {
    const { baueSzene } = await import('../3d/szene.js'); await document.fonts?.load?.('84px "Serpent Logo"').catch(() => {});
    szene = await baueSzene(c, { ruhig: ruhig || statisch, bilder: { schlange: `${B}schlange-${klein ? 1400 : 2400}.webp`, auge: `${B}augenmaske.webp`, arm: `${B}arm-${klein ? 1500 : 2599}.webp` } });
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); aufgeben(); }); szene.groesse(W, H); szene.steinWahl(wahl.stein, true); szene.metallWahl(wahl.metall, true); S = ziel; szene.z.S = S; szene.bild(1, 0); oberflaeche(); c.classList.add('da'); html.dataset.szene = 'da';
    window.__szene = { set: s => { scrollTo(0, beiS(s)); lies(); S = ziel; szene.z.S = S; oberflaeche(); szene.bild(1, 1); szene.neu(); szene.bild(1, 1); }, get: () => S, z: szene.z, s: szene };
  } catch (f) { console.warn('3D nicht verfuegbar, Standbilder uebernehmen.', f); aufgeben(); }
}
function aufgeben() { szene = null; ohne3d = true; html.classList.add('no-3d'); for (const e of [...Object.values(teile), wort]) { e.style.cssText = ''; e.inert = false; } messen(); }
requestAnimationFrame(takt); los3d();
