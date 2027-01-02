/* Vorlage "Dach & Solar" – der Film beim Scrollen.
   Ein Wert u (gescrollte Bildschirmhöhen) steuert alles: die 3D-Szene (drehbuch.js, szene.js) und die Texte darüber.
   Dieselbe Szene ist weiter unten noch zweimal zu sehen: im Sturm und am Abend hinter der Anfrage. Es gibt nur eine Leinwand,
   sie liegt fest hinter der Seite. Die Abschnitte dazwischen decken sie zu.
   Ohne WebGL, mit ?statisch oder bei reduzierter Bewegung läuft nichts davon: Dann stehen dieselben Inhalte untereinander mit Bildern. */
const html = document.documentElement, $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
const ENDE = 6.85, SCHLUSS = 7.85;                       // ab ENDE steht das Haus still und lässt sich antippen, ab SCHLUSS schiebt sich der Dachplaner darüber
const kopf = $('[data-kopf]'), filmteil = $('[data-film]'), dunst = $('[data-schleier]'), weiter = $('[data-weiter]');

/* ---------- Kopf: Schriftfarbe und Grund richten sich nach dem, was gerade darunter liegt */
const BALKEN = { hell: '#9aadc7', dunkel: '#1b2333', fest: '#f4efe7', nacht: '#131a29' }, balken = $('meta[name="theme-color"]'), punkteMenue = $$('.nav a');
let filmTon = 'hell', imHaus = false, dicht = false, daemmer = false, gewaehlt = null, KH = 76, lagen = [], szenenLagen = [];
function merkeLagen() {
  const o = e => e.getBoundingClientRect().top + scrollY; KH = kopf.offsetHeight;
  lagen = $$('main > section, .fuss').map(el => ({ el, oben: o(el), tafel: el.dataset.fenster ? o($('.tafel', el)) : null }));
  szenenLagen = $$('[data-szene]').map(el => [el, o(el)]);
}
function kopfTon() {
  /* y: was gerade unter dem Kopf liegt (Farbe). mitte: was den Bildschirm füllt (Menüpunkt, Chat-Knopf). */
  const film = html.classList.contains('film-an'), y = scrollY + KH / 2, mitte = scrollY + innerHeight * .4, bei = p => { let l = lagen[0]; for (const x of lagen) if (x.oben <= p) l = x; return l; }, l = bei(y), m = bei(mitte);
  let ton = l.el.dataset.ton, fest = ton === 'fest' || ton === 'nacht', ort = '#' + m.el.id, schleier = false;
  if (m.el === filmteil) { if (film) { if (imHaus) ort = '#leistungen'; } else for (const [e, t] of szenenLagen) if (t <= mitte) ort = '#' + e.id; }
  if (!film) kopf.classList.toggle('ohne-marke', scrollY < innerHeight * .6);                                                    // am Anfang steht der Name groß im Bild
  if (l.el === filmteil) {
    if (film) { ton = filmTon; schleier = dicht || daemmer; }
    else { for (const [e, t] of szenenLagen) if (t <= y) ton = e.dataset.ton; fest = scrollY > 24; }
  } else if (l.tafel != null) { fest = l.tafel < scrollY + KH + 6; schleier = !fest; }                                            // die Tafel läuft unter den Kopf
  if (fest) ton = ton === 'dunkel' || ton === 'nacht' ? 'nacht' : 'fest';
  if (kopf.dataset.ton !== ton) { kopf.dataset.ton = ton; balken.content = BALKEN[ton]; }
  if (kopf._fest !== fest) { kopf._fest = fest; kopf.classList.toggle('ist-fest', fest); }
  const zweit = !!gewaehlt && ort === '#leistungen' || ort === '#dachplaner' || ort === '#sturm'; if (kopf._zweit !== zweit) { kopf._zweit = zweit; kopf.classList.toggle('zweite-wahl', zweit); }      // steht dort schon ein Haupt-Knopf, tritt der im Kopf zurück
  const an = !schleier ? '' : ton !== 'dunkel' ? 'hell' : l.el === filmteil && daemmer ? 'abend' : 'dunkel'; if (dunst._an !== an) { dunst._an = an; dunst.dataset.an = an; }
  if (kopf._ort !== ort) { kopf._ort = ort; kopf.dataset.ort = ort.slice(1); kopf.classList.toggle('am-ziel', ort === '#anfrage'); punkteMenue.forEach(a => a.getAttribute('href') === ort ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
}
document.addEventListener('haus:wahl', e => { gewaehlt = e.detail || null; if (!html.classList.contains('film-an')) kopfTon(); });
const ohneFilm = () => { merkeLagen(); kopfTon(); };
addEventListener('scroll', () => { if (!html.classList.contains('film-an')) kopfTon(); }, { passive: true });

async function film() {
  const buehne = $('[data-buehne]'), leinwand = $('[data-leinwand]'), stand = $('[data-standbild]'), lader = $('[data-lader]'), haus = $('[data-haus]');
  const hoch = innerWidth / innerHeight <= .8, sparsam = hoch || (navigator.deviceMemory || 8) <= 4, art = hoch ? 'hoch' : 'quer';
  let S = null, D = null, buch = null;                    // Szene, Drehbuch und der Ablauf für dieses Bildformat; bis sie da sind, laufen schon die Texte
  html.classList.add('wartet');

  /* Ohne 3D weiter: dieselbe Stelle in der ruhigen Fassung zeigen */
  function zurueck(grund) {
    console.warn('Film aus:', grund); const jetzt = scrollY < fenster[0].unten ? Object.keys(ZEIT).filter(n => ZEIT[n][0] <= u).pop() : null;
    const halt = jetzt ? null : lagen.filter(l => l.oben <= scrollY + H / 2).pop()?.el, vorher = halt ? halt.getBoundingClientRect().top : 0;
    html.classList.add('springt'); html.classList.remove('film-an', 'wartet'); html.classList.add('no-3d'); aus = true; stand.classList.remove('weg'); weiter.classList.remove('im-film'); $$('[data-szene] *, [data-szene]').forEach(e => { e.style.opacity = e.style.transform = ''; });
    if (jetzt && jetzt !== 'start') sz[jetzt].scrollIntoView(); else if (halt) scrollBy(0, halt.getBoundingClientRect().top - vorher);
    html.classList.remove('springt'); ohneFilm();
  }

  /* ----- Maße */
  const stab = buehne.appendChild(document.createElement('i')); stab.style.cssText = 'position:absolute;height:var(--fuss)';      // misst, wo laut style.css die Buchstaben im ersten Bild stehen
  let B = 1, H = 1, k = 1, dichte = 1, breit = 1, hoehe = 1, fenster = [{ art: 'film', oben: 0, unten: 1 }], aus = false;
  function messen() {
    merkeLagen(); B = buehne.clientWidth; H = buehne.clientHeight; k = parseFloat(getComputedStyle(html).getPropertyValue('--takt')) || 1; breit = leinwand.clientWidth; hoehe = leinwand.clientHeight;
    const o = s => lagen.find(l => l.el === $(s)), nach = s => lagen[lagen.findIndex(l => l.el === $(s)) + 1].oben;
    fenster = [{ art: 'film', oben: 0, unten: o('#dachplaner').oben }, { art: 'sturm', oben: o('#sturm').oben, unten: nach('#sturm') }, { art: 'abend', oben: o('#anfrage').oben, unten: nach('#anfrage') }];
  }
  const groesse = () => { S.groesse(breit, hoehe, dichte, stab.getBoundingClientRect().height / hoehe); buch = D.drehbuch(hoch, S.lage); gemalt = null; };
  const lage = () => scrollY / (k * H);

  /* ----- Texte über der Szene: Einblenden von, bis, Ausblenden von, bis.
     Zuerst kommt der Schleier, dann die Schrift darauf. Beim Gehen ist es umgekehrt. So steht nie Text auf Fenstern oder Ziegeln, egal wo jemand anhält. */
  const ZEIT = { start: [-2, -1, .10, .34], holz: [.86, 1.02, 1.26, 1.40], schichten: [1.38, 1.52, 2.18, 2.30], ziegel: [3.04, 3.18, 3.72, 3.83], sonne: [3.86, 4.01, 4.70, 4.84], amsel: [5.16, 5.32, 5.72, 5.86], abend: [6.10, 6.26, 6.64, 6.74], haus: [6.75, 6.92, 99, 100] };
  const sz = {}, inhalt = {}; $$('[data-szene]').forEach(e => { sz[e.dataset.szene] = e; inhalt[e.dataset.szene] = $('.szene__text, .s-start__text, .tafel', e); });
  const schichten = $$('[data-schicht]').map((e, i) => [e, [1.44, 1.58, 1.80, 1.96][i]]), zaehler = $('[data-zaehler]'), zeitBox = $('[data-tageszeit]'), sonne = $('[data-sonne]'), uhrText = $('[data-uhr]'), punkte = $('[data-punkte]');
  const setz = (e, t) => { if (e._t !== t) { e._t = t; e.style.transform = t; } }, zeige = (e, a) => { a = a < .004 ? 0 : a > .996 ? 1 : a; if (e._a !== a) { e._a = a; e.style.opacity = a; } };
  function szenen(u) {
    for (const n in ZEIT) {
      const [a, b, c, d] = ZEIT[n], paar = n !== 'start' && n !== 'haus', v = paar ? .38 * (b - a) : 0, w = paar ? .38 * (d - c) : 0, ein = weich(a + v, b, u), raus = weich(c, d - w, u), da = ein * (1 - raus), e = sz[n], an = da > .5;
      zeige(e, paar ? weich(a, b - v, u) * (1 - weich(c + w, d, u)) : da); if (paar && e._s !== da) { e._s = da; inhalt[n].style.setProperty('--da', da.toFixed(3)); } if (e._an !== an) { e._an = an; e.classList.toggle('ist-an', an); }
      setz(inhalt[n], n === 'start' ? `translate3d(0,${(-u * 30).toFixed(2)}svh,0)` : n === 'haus' ? (hoch ? `translate3d(0,${((1 - ein) * 40).toFixed(1)}px,0)` : `translate3d(${((ein - 1) * 28).toFixed(1)}px,0,0)`) : `translate3d(0,${((1 - ein) * 20 - raus * 20).toFixed(1)}px,0)`);
    }
    schichten.forEach(([e, t]) => { const an = u > t; if (e._an !== an) { e._an = an; e.classList.toggle('da', an); } });
    if (S && u > 2.5 && u < 4) { const n = S.fertigeZiegel(u); if (zaehler._n !== n) { zaehler._n = n; zaehler.textContent = n.toLocaleString('de-DE'); } }
    const lauf = weich(.5, .8, u) * (1 - weich(5.80, 5.94, u)), frei = 1 - weich(...(hoch ? [2.02, 2.13] : [2.2, 2.32]), u) * (1 - weich(...(hoch ? [3.74, 3.86] : [2.94, 3.06]), u)), naht = hoch ? 1 : 1 - weich(4.86, 4.94, u) * (1 - weich(5.14, 5.22, u)), ueber = hoch || H <= 540 ? lauf : lauf * frei * naht;      // ganz nah am Dach wären Uhr und Link nicht lesbar, kurz vor der Amsel zieht das Dach hinter dem Link vorbei (auf 4:3 auch hinter der Uhr); mit der Sonne geht auch die Sonnenuhr, der Abend gehört dem Haus
    zeige(zeitBox, lauf * frei * (breit / hoehe < 1.58 ? naht : 1)); if (weiter._a !== ueber) { weiter._a = ueber; weiter.style.setProperty('--sicht', ueber.toFixed(3)); weiter.classList.toggle('im-film', ueber > .02); }
    const om = u < .34; if (kopf._om !== om) { kopf._om = om; kopf.classList.toggle('ohne-marke', om); }
    imHaus = u > ZEIT.haus[0]; dicht = wahl ? 'SEL'.includes(wahl) : u > (hoch ? 1.6 : 2.12) && u < 3.84; const abends = u > 5.95; if (buehne._ab !== abends) { buehne._ab = abends; buehne.classList.toggle('ist-nacht', abends); lader.classList.toggle('ist-nacht', abends); if (!S) filmTon = abends ? 'dunkel' : 'hell'; }
  }
  /* Kleiner Sonnenbogen mit Uhrzeit: läuft mit der Sonne in der Szene */
  function uhr(h) {
    const m = Math.round(h * 60), t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); if (uhrText._t !== t) { uhrText._t = t; uhrText.textContent = t; }
    const p = (h - 6.45) / (18.62 - 6.45), w = Math.PI * p; sonne.setAttribute('cx', (60 - 54 * Math.cos(w)).toFixed(1)); sonne.setAttribute('cy', (46 - 36 * Math.sin(w)).toFixed(1)); sonne.style.opacity = klemm(Math.min(p, 1 - p) * 30 + .2);
    const nacht = h > 18.44; filmTon = nacht || wahl === 'S' ? 'dunkel' : 'hell'; daemmer = nacht && h < 18.82;      // Dämmerung: Der Himmel ist weder hell noch dunkel, darum liegt kurz ein dünner Schleier hinter dem Menü
  }

  /* ----- Das Haus zum Antippen: fünf Stellen, zu denen die Kamera fährt */
  const ORTE = { A: [-5.3, 6.3, 0], M: [-4.4, 8.75, .8], S: [-4.6, 4.2, 3.4], E: [3.75, 3.35, 4.1], L: [.7, 6.45, 1.6] };
  const knoepfe = Object.keys(ORTE).map(b => { const e = document.createElement('button'), [x, y, z] = ORTE[b]; e.type = 'button'; e.className = 'punkt'; e.tabIndex = -1; e.textContent = b; e.addEventListener('click', () => $('#k-' + b).click()); punkte.append(e); return [e, { x, y, z }]; });
  let wahl = null, von = null, fahrt = 1, dauer = 1.5, gezeigt = null;                      // fahrt 0 bis 1: Übergang von "von" zum neuen Ziel
  document.addEventListener('haus:wahl', e => { const n = e.detail || null; if (n === wahl) return; dauer = n === 'A' || wahl === 'A' ? 2.3 : 1.5; wahl = n; wach = Math.max(wach, RUHE); uTexte = -1; if (gezeigt) { von = { ...gezeigt, kam: [...gezeigt.kam], nebel: [...gezeigt.nebel], an: [...gezeigt.an] }; fahrt = 0; } los(); });
  function filmBild(dt) {
    const ziel = wahl ? { ...D.DETAIL[wahl], kam: D.DETAIL[wahl][art] } : buch(Math.min(u, ENDE)); if (fahrt >= 1) return ziel;
    fahrt = Math.min(1, fahrt + dt / dauer); return fahrt < 1 ? D.mische(von, ziel, weich(0, 1, fahrt)) : ziel;
  }
  function setzePunkte() {
    const da = !!S && imHaus && !wahl && fahrt >= 1 && u > ENDE - .03 && scrollY < k * H * SCHLUSS + H * .12; if (punkte._da !== da) { punkte._da = da; punkte.classList.toggle('da', da); }
    if (da) for (const [e, o] of knoepfe) { const v = S.projiziere(o); setz(e, `translate3d(${((v.x + 1) / 2 * breit).toFixed(1)}px,${((1 - v.y) / 2 * hoehe).toFixed(1)}px,0)`); }
  }

  /* ----- Sturm und Abend weiter unten */
  function sturmBild(f) { const p = klemm((scrollY + H - f.oben) / (f.unten - f.oben + H)), c = [...D.STURM[art]]; c[3] *= misch(1.07, .95, p); c[4] += misch(-5, 3, p); return { ...D.STURM, kam: c }; }
  const licht = [0, 0, 0, 0, 0, 0], lichtZiel = [0, 0, 0, 0, 0, 0];
  document.addEventListener('licht', e => { lichtZiel[e.detail.nr] = e.detail.an ? 1 : 0; los(); });
  const abendBild = () => ({ ...D.ABEND, kam: D.ABEND[art], an: [...licht, 0, 0] });

  /* ----- Schleife: läuft nur, solange sich etwas bewegt */
  const RUHE = 4.8;                                          // Sekunden: Länger bewegt sich nichts von selbst (WCAG 2.2.2), dann kommen Nebel, Wolken und Regen sanft zur Ruhe
  let u = 0, zeit = 0, wach = 3.4, laeuft = false, bereit = false, alt = 0, gemalt = null, langsam = 0, bilder = 0, summe = 0, letztes = null, uTexte = -1; const zwang = /[?&]effekt\b/.test(location.search);
  function takt(t) {
    if (aus) { laeuft = false; return; }
    const echt = alt ? t - alt : 16, dt = Math.min(.08, echt / 1000); alt = t;
    const ziel = klemm(lage(), 0, SCHLUSS + 1); u += (ziel - u) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(ziel - u) < .0004) u = ziel;
    if (u !== uTexte) { szenen(u); uTexte = u; if (wahl && (u < ENDE - .12 || scrollY > fenster[0].unten)) document.dispatchEvent(new CustomEvent('haus:zurueck')); }
    let bewegt = u !== ziel;
    if (bereit) {
      /* Welches der drei Fenster zur Szene ist zu sehen? Sonst schon einmal das nächste vorzeichnen. */
      const weg = f => Math.max(f.oben - scrollY - hoehe, scrollY - f.unten, 0); let f = fenster[0]; for (const x of fenster) if (weg(x) < weg(f)) f = x; const sicht = weg(f) === 0, neu = f !== letztes; letztes = f;
      wach = Math.max(0, wach - Math.min(.5, echt / 1000)); let malen = neu || gemalt === null || (sicht && wach > 0), z;
      if (f.art === 'film') { if (fahrt < 1) { malen = true; bewegt = true; } if (Math.min(u, ENDE) !== gemalt) malen = malen || sicht; if (malen) { z = filmBild(dt); gezeigt = z; uhr(z.uhr); gemalt = Math.min(u, ENDE); } }
      else if (f.art === 'sturm') { if (malen) z = sturmBild(f); }
      else { let l = false; licht.forEach((x, i) => { if (x !== lichtZiel[i]) { const n = x + (lichtZiel[i] - x) * (1 - Math.exp(-dt * 6)); licht[i] = Math.abs(lichtZiel[i] - n) < .004 ? lichtZiel[i] : n; l = true; } }); if (l) { malen = bewegt = true; } if (malen) z = abendBild(); }
      zeit += dt * weich(0, 1.6, wach);                    // Nebel, Wolken und Buchstaben kommen sanft zur Ruhe
      if (malen) { if (z.sturm) z.regen = weich(.3, 1.9, wach); S.zeichne(z, zeit);      // der Regen lässt nach, wenn niemand mehr scrollt
        if (f.art !== 'film') gemalt = -1; if (echt < 1000) { bilder++; summe += echt; if (echt > 26) langsam++; } }
      if (f.art === 'film') setzePunkte();
      if (sicht && wach > 0) bewegt = true;
      /* Kommt das Gerät nicht mit, sinkt in einer ruhigen Minute die Auflösung der Szene. Die Schrift bleibt scharf.
         Bei gleichmäßigen 30 Bildern (Stromsparmodus) bleibt die Szene scharf genug. Unter 9 Bildern je Sekunde übernimmt die Fassung mit Bildern. */
      if (u === ziel && fahrt >= 1 && (bilder > 45 || summe > 2500 && bilder > 8)) {
        const je = summe / bilder, boden = je > 40 ? 1 : hoch ? 1.5 : 1.25; if (langsam / bilder > .45 && dichte > boden) { dichte = Math.max(boden, je > 90 ? 1 : dichte - .35); groesse(); bewegt = true; }
        else if (je > 110 && dichte <= 1 && !zwang) { zurueck('Gerät zu langsam'); laeuft = false; return; } bilder = langsam = summe = 0; }
    }
    kopfTon();
    if (bewegt) requestAnimationFrame(takt); else { laeuft = false; alt = 0; }
  }
  const los = () => { if (!laeuft && !document.hidden && !aus) { laeuft = true; alt = 0; requestAnimationFrame(takt); } };
  addEventListener('scroll', () => { wach = Math.max(wach, letztes && letztes.art === 'sturm' ? RUHE : 3); los(); }, { passive: true }); document.addEventListener('visibilitychange', los);
  function neuMessen() {
    const b = breit, h = hoehe, form = $('[data-form]'); messen(); if (S && (b !== breit || h !== hoehe)) groesse(); uTexte = -1;
    if ((innerWidth / innerHeight <= .8) !== hoch && !(form && form._benutzt)) { location.reload(); return; } los();       // Handy gedreht: Die Szene ist je Format anders aufgebaut
  }
  addEventListener('resize', neuMessen); new ResizeObserver(() => { messen(); los(); }).observe($('main'));

  /* ----- Sprünge: Im Film werden höchstens 1,6 Szenen abgespielt, weite Wege auf der Seite springen */
  const STELLE = { start: 0, leistungen: ENDE + .35 };
  const hin = y => { html.classList.add('springt'); void html.offsetHeight; scrollTo(0, y); html.classList.remove('springt'); };      // offsetHeight: Chrome übernimmt die Klasse sonst beim Sprung an den Anfang nicht
  function springe(n) { const z = STELLE[n]; hin(z * k * H + (z ? 1 : 0)); if (Math.abs(z - u) > 1.6) u = z + (u > z ? 1.1 : -1.1); wach = Math.max(wach, 3); los(); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return; const n = a.getAttribute('href').slice(1);
    if (n in STELLE) { e.preventDefault(); springe(n); history.replaceState(null, '', n === 'start' ? location.pathname + location.search : '#' + n); if (e.detail === 0) { const z = sz[n === 'start' ? 'start' : 'haus']; z.tabIndex = -1; z.focus({ preventScroll: true }); } return; }
    const z = n && document.getElementById(n); if (!z) return; const weit = Math.abs(z.getBoundingClientRect().top) > H * 2.5; if (!weit) return;
    e.preventDefault(); html.classList.add('springt'); z.scrollIntoView(); html.classList.remove('springt'); if (scrollY > fenster[0].unten - 2) u = SCHLUSS + 1; history.replaceState(null, '', '#' + n); if (e.detail === 0) { z.tabIndex = -1; z.focus({ preventScroll: true }); } los();
  });
  /* Tastatur: Was den Fokus bekommt, wird auch gezeigt */
  document.addEventListener('focusin', e => { const s = e.target.closest('[data-szene]'); if (s && (!s.classList.contains('ist-an') || scrollY > k * H * SCHLUSS + 4)) springe(s.dataset.szene === 'start' ? 'start' : 'leistungen'); });

  /* ----- Start: Das Standbild des Namens steht sofort da. Ist die Szene geladen, liegt sie deckungsgleich darunter und übernimmt. */
  messen(); u = klemm(lage(), 0, SCHLUSS + 1); if (location.hash.slice(1) in STELLE) springe(location.hash.slice(1));
  const reihen = []; for (let i = 0; i < 7; i++) { const y = 71 - i * 8.6, b = (y - 10) / 68 * 52 - 5, l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); for (const [n, v] of [['x1', 60 - b], ['x2', 60 + b], ['y1', y], ['y2', y]]) l.setAttribute(n, v.toFixed(1)); $('[data-reihen]').append(l); reihen.push(l); }
  const melde = a => reihen.forEach((l, i) => l.classList.toggle('da', a > (i + .4) / 7));
  const bild = $('img', stand); let fertig = false; const enthuellt = new Promise(r => { bild.addEventListener('transitionend', e => { if (e.propertyName === '--auf') r(); }); setTimeout(r, 2600); addEventListener('scroll', () => { if (scrollY > 10) r(); }, { passive: true }); if (scrollY > 10) r(); });
  const warten = () => { if (fertig) return; const weg = scrollY > 10; stand.classList.toggle('weg', weg); lader.classList.toggle('da', weg); }; warten(); addEventListener('scroll', warten, { passive: true });
  los();
  try {
    D = await import('./drehbuch.js'); const { baue } = await import('./szene.js'); melde(.25);
    dichte = Math.min(devicePixelRatio || 1, hoch ? 2 : 1.75); const s = await baue(leinwand, { hoch, sparsam, melde: a => melde(.25 + a * .6) });
    S = s; messen(); groesse(); await S.vorbereiten(buch(Math.min(u, ENDE))); melde(1);
  } catch (e) { zurueck(e.message); return; }
  leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!aus) zurueck('Grafikkarte weg'); }, { once: true });
  await enthuellt; if (aus) return; bereit = true; gemalt = null; uTexte = -1; leinwand.classList.add('da'); los(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  fertig = true; stand.classList.add('weg'); lader.classList.remove('da'); html.classList.remove('wartet');
  /* Für Aufnahmen und Prüfungen: feste Stelle zeigen */
  window.__film = { S, D, get u() { return u; }, get fenster() { return fenster; }, setze(x) { hin(x * k * H); u = klemm(x, 0, SCHLUSS + 1); gemalt = null; szenen(u); uTexte = u; wach = 0; const z = buch(Math.min(u, ENDE)); S.zeichne(z, 2); uhr(z.uhr); gezeigt = z; gemalt = Math.min(u, ENDE); letztes = fenster[0]; setzePunkte(); kopfTon(); }, fertig: () => fahrt >= 1 && !laeuft, ankommen() { fahrt = 1; gemalt = null; uTexte = -1; los(); } };
}
if (html.classList.contains('film-an')) film(); else { ohneFilm(); new ResizeObserver(ohneFilm).observe($('main')); }
