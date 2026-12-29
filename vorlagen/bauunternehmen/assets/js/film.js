/* Vorlage "Bauunternehmen" – der Film beim Scrollen.
   Ein Wert u (gescrollte Bildschirmhöhen) steuert alles: die 3D-Szene (szene.js) und die HTML-Szenen darüber.
   Ohne WebGL, mit ?statisch oder bei reduzierter Bewegung läuft nichts davon: Dann stehen dieselben Inhalte untereinander mit Bildern. */
const html = document.documentElement, $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const kopf = $('[data-kopf]');

/* ---------- Farbe des Kopfs: was liegt gerade darunter? */
const TON = [['.fuhrpark', 'hell'], ['.ablauf', 'dunkel'], ['.gewerke', 'gewerke'], ['.ruf__oben', 'orange'], ['.ruf__unten', 'flaeche'], ['.fuss', 'dunkel']].map(([s, t]) => [$(s), t]);
let filmTon = 'hell', gewerkeStand = 0;
function kopfTon() {
  let ton = filmTon; if (!html.classList.contains('film-an')) { ton = 'hell'; const m = [['.s-start', 'hell'], ['.s-band .ersatz', 'hell'], ['.band', 'dunkel'], ['.s-haus', 'dunkel'], ['.s-zimmer', 'dunkel'], ['.s-plakat', 'hell']]; for (const [s, t] of m) if ($(s).getBoundingClientRect().top < 40) ton = t; }
  if (!html.classList.contains('film-an')) kopf.classList.toggle('ohne-marke', scrollY < innerHeight * .6);      // der Name steht groß im Bild
  for (const [el, t] of TON) if (el.getBoundingClientRect().top < 40) ton = t;
  if (ton === 'gewerke') { const b = $('.tafelbild--stahl').getBoundingClientRect(); ton = html.classList.contains('film-an') ? (gewerkeStand < .72 ? 'orange' : 'dunkel') : (b.top < 40 ? 'dunkel' : 'orange'); }
  if (kopf.dataset.ton !== ton) kopf.dataset.ton = ton;
  /* Auf den normalen Abschnitten bekommt der Kopf einen Grund, damit kein Text hinter dem Logo durchläuft */
  const an = html.classList.contains('film-an'), g = $('.gewerke').getBoundingClientRect(), imFilm = an && $('[data-film]').getBoundingClientRect().bottom > innerHeight - 24, seitlich = an && g.top < 1 && g.bottom > innerHeight - 1;
  const fest = !imFilm && !seitlich && scrollY > 24; if (kopf._fest !== fest) { kopf._fest = fest; kopf.classList.toggle('ist-fest', fest); }
}
addEventListener('scroll', () => { if (!html.classList.contains('film-an')) kopfTon(); }, { passive: true });

async function film() {
  const strecke = $('[data-film]'), buehne = $('[data-buehne]'), leinwand = $('[data-leinwand]'), auftakt = $('[data-auftakt]');
  const hoch = innerWidth / innerHeight <= .8, sparsam = hoch || (navigator.deviceMemory || 8) <= 4;
  const zurueck = () => { html.classList.remove('film-an', 'wartet'); kopf.classList.remove('ohne-marke'); html.classList.add('no-3d'); kopfTon(); };

  /* ----- Auftakt: zeigt den echten Ladestand. Dauert es länger, geht er trotzdem auf und ein Standbild wartet. */
  let stand = 0, gezeigt = 0, offen = false; const zahl = $('[data-stand]'), balken = $('[data-balken]');
  const zaehlen = () => { if (offen) return; gezeigt += (stand - gezeigt) * .22; if (stand - gezeigt < .006) gezeigt = stand; zahl.textContent = Math.round(gezeigt * 100); balken.style.transform = `scaleX(${gezeigt.toFixed(3)})`; requestAnimationFrame(zaehlen); }; zaehlen();
  function oeffnen() {
    if (offen) return; offen = true; auftakt.classList.add('kacheln');
    const S = hoch ? 5 : 9, Z = hoch ? 9 : 6, T = document.createDocumentFragment();
    for (let y = 0; y < Z; y++) for (let x = 0; x < S; x++) { const k = document.createElement('span'); k.className = 'k'; k.style.cssText = `left:${x * 100 / S}%;top:${y * 100 / Z}%;width:${100 / S + .1}%;height:${100 / Z + .1}%`; T.append(k);
      k.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 190, delay: (x * 1.15 + (x % 2 ? y : Z - 1 - y) * .42) * 620 / (S * 1.15 + Z * .42), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); k.style.transformOrigin = '100% 0'; }
    auftakt.append(T); setTimeout(() => auftakt.remove(), 900);
  }
  let B = 1, H = 1, k = 1, dichte = 1, oben = 0;                       // k: Bildschirmhöhen je Einheit u
  html.classList.add('wartet'); const geduld = setTimeout(oeffnen, 2600);

  let S;
  try {
    const m = await import('./szene.js'); stand = .22;
    S = await m.baue(leinwand, { hoch, sparsam, melde: a => { stand = .22 + a * .6; } }); stand = .86;
    messen(); groesse(); await S.vorbereiten(); S.zeichne(klemm(lage(), 0, 10.2), 0); stand = 1;
  } catch (e) { console.warn('Film aus:', e.message); clearTimeout(geduld); zurueck(); auftakt.remove(); return; }
  leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); zurueck(); }, { once: true });

  /* ----- Maße */
  function messen() { B = buehne.clientWidth; H = buehne.clientHeight; k = parseFloat(getComputedStyle(html).getPropertyValue('--takt')) || 1; oben = strecke.offsetTop; dichte = Math.min(devicePixelRatio || 1, hoch ? 2 : 1.75); }
  function groesse() { S.groesse(leinwand.clientWidth, leinwand.clientHeight, dichte); }
  function lage() { return (scrollY - oben) / (k * H); }

  /* ----- HTML-Szenen */
  const sz = {}; $$('[data-szene]').forEach(e => { sz[e.dataset.szene] = e; });
  const zeige = (n, a) => { const e = sz[n]; a = a < .004 ? 0 : a; if (e._a !== a) { e._a = a; e.style.opacity = a; e.style.visibility = a ? 'visible' : 'hidden'; e.classList.toggle('ist-an', a > .5); } };
  const startText = $('.s-start__text'), band = $('[data-band]'), zug = $('[data-zug]'), worte = $('[data-worte]'), skyline = $('[data-skyline]'), tag = $('[data-tag]'), stufen = $$('[data-stufe]'), hausText = $('.s-haus__text'), hausStand = $('.s-haus__stand'), tafel = $('.tafel');
  const grund = $('[data-grund]'), orange = $('[data-orange]'), plakatText = $('[data-plakattext]'), lader = $('[data-lader]'), zahlen = $$('[data-zahl]').map(e => [e, +e.dataset.zahl]);
  const TAGE = 540, gewerke = $('[data-gewerke]'), gewerkeZug = $('[data-gewerkezug]');
  let zugWeg = 0, worteWeg = 0, zahlX = 1, gOben = 0, gHoch = 1;
  const breiten = () => { zugWeg = Math.max(0, zug.scrollWidth - B); worteWeg = Math.max(0, worte.scrollWidth - B * .72); zahlX = klemm((zahlen[0][0].closest('.band__teil').offsetLeft - B * .75) / (zugWeg || 1)); gOben = gewerke.offsetTop; gHoch = gewerke.offsetHeight - H; };
  const setz = (e, t) => { if (e._t !== t) { e._t = t; e.style.transform = t; } };

  function szenen(u) {
    /* 1 Start */
    zeige('start', 1 - weich(.14, .4, u)); setz(startText, `translate3d(0,${(-u * 34).toFixed(2)}svh,0)`);
    /* 2 Band: kommt mit dem Boden hoch, zieht seitlich durch, geht vor der Fahrt ums Heck */
    zeige('band', weich(1.02, 1.3, u) * (1 - weich(3.22, 3.4, u)));
    if (u > .9 && u < 3.5) { const p = klemm((u - 1.72) / 1.42), q = p * p * (3 - 2 * p) * .4 + p * .6; setz(band, `translate3d(0,${((1 - weich(.98, 1.42, u)) * 26).toFixed(2)}svh,0)`); setz(zug, `translate3d(${(-q * zugWeg).toFixed(1)}px,0,0)`); setz(worte, `translate3d(${(-q * worteWeg - B * .03).toFixed(1)}px,0,0)`);
      const z = klemm((q - zahlX) / .16), a = 1 - Math.pow(1 - z, 3); zahlen.forEach(([e, n]) => { const w = String(Math.round(n * a)); if (e.textContent !== w) e.textContent = w; }); }
    /* Skyline im Hintergrund */
    const s = weich(.95, 1.5, u) * (1 - weich(3.3, 3.75, u)); if (skyline._a !== s) { skyline._a = s; skyline.style.opacity = s; } setz(skyline, `translate3d(${(-(u - 1) * 3.4).toFixed(2)}vw,0,0)`);
    /* 3 Haus */
    zeige('haus', weich(5.16, 5.4, u) * (1 - weich(7.2, 7.42, u)));
    if (u > 5 && u < 7.6) { const p = klemm((u - 5.3) / (7.0 - 5.3)), t = String(Math.max(1, Math.round(p * TAGE))); if (tag.textContent !== t) tag.textContent = t; const da = [u > 5.2, u > 5.36, u > 6.02, u > 6.9]; stufen.forEach((e, i) => { if (e._d !== da[i]) { e._d = da[i]; e.classList.toggle('ist-da', da[i]); } }); }
    /* 4 Zimmer */
    zeige('zimmer', weich(8.5, 8.7, u) * (1 - weich(9.12, 9.3, u))); setz(tafel, `translate3d(0,${((1 - weich(8.5, 8.75, u)) * 24).toFixed(1)}px,0)`);
    /* 5 Radlader schiebt Orange über das Bild, dahinter erscheint das Plakat */
    zeige('plakat', u > 9.0 ? 1 : 0);
    if (u > 8.95) {
      const w = klemm((u - 9.05) / .5), p = weich(9.62, 10.12, u), E = hoch ? [80, 114, 84, 50] : [56, 74, 66, 48], v = misch(-24, 124, w);
      const o = w < 1 ? [-30, v, v - 14, -30] : [misch(-24, E[0], p), misch(124, E[1], p), misch(110, E[2], p), misch(-30, E[3], p)];
      orange.style.clipPath = `polygon(${o[0].toFixed(2)}% 0,${o[1].toFixed(2)}% 0,${o[2].toFixed(2)}% 100%,${o[3].toFixed(2)}% 100%)`;
      const g = u > 9.56; if (grund._g !== g) { grund._g = g; grund.style.visibility = g ? 'visible' : 'hidden'; }
      setz(lader, `translate3d(${(w < 1 ? misch(-118, 10, w) : misch(10, 0, p)).toFixed(2)}vw,0,0)`);
      const t = weich(9.74, 10.06, u); plakatText.style.opacity = t; setz(plakatText, `translate3d(${((t - 1) * 5).toFixed(2)}vw,0,0)`);
    }
    const om = u < 1.5; if (kopf._om !== om) { kopf._om = om; kopf.classList.toggle('ohne-marke', om); }      // groß steht der Name schon im Bild
    filmTon = u < 4.42 ? 'hell' : u < 9.3 ? 'dunkel' : u < 9.82 ? 'orange' : 'hell';
  }
  const misch = (a, b, t) => a + (b - a) * t;

  /* ----- Schleife: läuft nur, solange sich etwas bewegt */
  let u = 0, laeuft = false, alt = 0, seit = 0, zuletzt = -1, langsam = 0, bilder = 0;
  const ENDE = 10.2;
  function takt(t) {
    const dt = Math.min(.05, (t - (alt || t)) / 1000), echt = t - (alt || t); alt = t; seit += dt;
    const ziel = klemm(lage(), 0, ENDE + .05); u += (ziel - u) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(ziel - u) < .0004) u = ziel;
    const pendelt = u < 1.05 && seit < 6 && scrollY < oben + H * 1.2, malen = u < 9.6 && (Math.abs(u - zuletzt) > 1e-5 || pendelt || S.neu);
    if (malen) { S.zeichne(u, seit); szenen(u); zuletzt = u; if (dt && echt < 200) { langsam += echt > 26 ? 1 : 0; bilder++; } } else if (u !== zuletzt) { szenen(u); zuletzt = u; }
    /* seitliche Tafeln weiter unten */
    const g = klemm(((scrollY - gOben) / (gHoch || 1) - .14) / .66); if (Math.abs(g - gewerkeStand) > 1e-4) { gewerkeStand += (g - gewerkeStand) * (1 - Math.exp(-dt * 9)); if (Math.abs(g - gewerkeStand) < .0005) gewerkeStand = g; setz(gewerkeZug, `translate3d(${(-gewerkeStand * 50).toFixed(3)}%,0,0)`); }
    kopfTon();
    const steht = u === ziel && gewerkeStand === g && !pendelt;
    if (steht) { /* Ruhepause: Auflösung senken, wenn das Gerät nicht mitkommt */ if (bilder > 50 && langsam / bilder > .45 && dichte > 1) { dichte = Math.max(1, dichte - .35); groesse(); S.zeichne(Math.min(u, 9.59), seit); } if (bilder > 50) bilder = langsam = 0; laeuft = false; alt = 0; return; }
    requestAnimationFrame(takt);
  }
  const los = () => { if (!laeuft && !document.hidden) { laeuft = true; alt = 0; requestAnimationFrame(takt); } };
  addEventListener('scroll', los, { passive: true }); document.addEventListener('visibilitychange', los);
  let bAlt = B, hAlt = H; addEventListener('resize', () => { messen(); breiten(); if (B !== bAlt || H !== hAlt) { bAlt = B; hAlt = H; groesse(); } if ((innerWidth / innerHeight <= .8) !== hoch) { location.reload(); return; } zuletzt = -1; los(); });

  /* ----- Sprünge im Menü: zur passenden Stelle im Film. Es werden höchstens 1,6 Szenen abgespielt. */
  const STELLE = { start: 0, leistungen: 1.74, projekt: 6.1, zimmer: 8.85, plakat: ENDE };
  function springe(n) { const z = STELLE[n]; html.classList.add('springt'); scrollTo(0, oben + z * k * H + (z ? 1 : 0)); html.classList.remove('springt'); if (Math.abs(z - u) > 1.6) u = z + (u > z ? 1.1 : -1.1); los(); }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const n = a.getAttribute('href').slice(1); if (n in STELLE) { e.preventDefault(); springe(n); history.replaceState(null, '', n === 'start' ? location.pathname + location.search : '#' + n); } else if (n) { const z = document.getElementById(n); if (z && scrollY < oben + ENDE * k * H) { e.preventDefault(); html.classList.add('springt'); z.scrollIntoView(); html.classList.remove('springt'); u = ENDE; szenen(u); zuletzt = u; if (e.detail === 0) { z.tabIndex = -1; z.focus({ preventScroll: true }); } los(); } } });
  /* Tastatur: Was den Fokus bekommt, wird auch gezeigt */
  document.addEventListener('focusin', e => { const s = e.target.closest('[data-szene]'); if (s && !s.classList.contains('ist-an')) { const n = { start: 'start', band: 'leistungen', haus: 'projekt', zimmer: 'zimmer', plakat: 'plakat' }[s.dataset.szene]; springe(n); } const t = e.target.closest('.band__teil'); if (t) { buehne.scrollLeft = band.scrollLeft = 0; const q = klemm((t.offsetLeft - B * .1) / (zugWeg || 1)); html.classList.add('springt'); scrollTo(0, oben + (1.72 + 1.42 * q) * k * H); html.classList.remove('springt'); los(); } });

  breiten(); if (document.fonts) document.fonts.ready.then(() => { breiten(); los(); });
  u = klemm(lage(), 0, ENDE + .05); const anker = location.hash.slice(1); if (anker in STELLE) springe(anker);
  szenen(u); S.zeichne(Math.min(u, 9.59), 0); html.classList.remove('wartet'); clearTimeout(geduld); setTimeout(oeffnen, 260); los();
  [lader, ...$$('.fuhrpark__bild img')].forEach(b => { b.loading = 'eager'; });
  if (lader.decode) lader.decode().catch(() => {});
  S.ladeBilder().then(() => { zuletzt = -1; los(); }).catch(() => { zurueck(); });
  window.__film = { S, setze(x) { html.classList.add('springt'); scrollTo(0, oben + x * k * H); u = klemm(x, 0, ENDE + .05); S.zeichne(Math.min(u, 9.59), 9); szenen(u); zuletzt = u; kopfTon(); }, get u() { return u; } };
}
if (html.classList.contains('film-an')) film(); else { const a = $('[data-auftakt]'); if (a) a.remove(); kopfTon(); }
