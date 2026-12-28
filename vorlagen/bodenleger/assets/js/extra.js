/* Zwei kleine Helfer aus unseren Vorlagen: Merkzettel an der Preisliste und Tage zum Antippen im Formular. */
(function () {
  'use strict';
  var f = document.querySelector('[data-form]');
  if (!f) return;
  function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; }

  /* Merkzettel: Zeilen der Preisliste antippen, sie gehen mit in die Anfrage */
  function merken() {
    var liste = document.querySelector('[data-merken]');
    if (!liste) return;
    var sprung = f.closest('section[id]') || f, wahl = [];
    if (!sprung.id) sprung.id = 'formular';
    var leiste = el('p', 'merk-leiste'), zahl = el('span'), link = el('a', 'textlink', 'Mit in die Anfrage nehmen');
    link.href = '#' + sprung.id; leiste.append(zahl, link); leiste.hidden = true; leiste.setAttribute('aria-live', 'polite'); liste.after(leiste);
    var box = el('div', 'merk-form'), feld = el('input'); feld.type = 'hidden'; feld.name = 'Gemerkt'; box.hidden = true; f.prepend(box); f.append(feld);
    function zeigen() {
      leiste.hidden = box.hidden = !wahl.length; zahl.textContent = wahl.length + ' gemerkt'; feld.value = wahl.map(function (w) { return w.name; }).join(', ');
      box.replaceChildren(el('span', 'merk-form__titel', 'Gemerkt:'));
      wahl.forEach(function (w) { var b = el('button', 'merk-form__teil', w.name); b.type = 'button'; b.setAttribute('aria-label', w.name + ' wieder entfernen'); b.addEventListener('click', w.um); box.append(b); });
    }
    Array.prototype.forEach.call(liste.querySelectorAll('dt'), function (dt) {
      var zeile = dt.parentNode, name = (dt.firstChild.textContent || dt.textContent).trim(), b = el('button', 'merk'), w = { name: name };
      b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', name + ' merken');
      w.um = function () { var i = wahl.indexOf(w), an = i < 0; if (an) wahl.push(w); else wahl.splice(i, 1); b.setAttribute('aria-pressed', String(an)); zeile.classList.toggle('ist-gemerkt', an); zeigen(); };
      zeile.classList.add('merk-zeile'); dt.prepend(b);
      zeile.addEventListener('click', function (e) { if (!e.target.closest('a')) w.um(); });
    });
  }

  /* Tage zum Antippen: die nächsten offenen Tage nach der Öffnungszeiten-Liste */
  function tage() {
    var d = f.querySelector('[data-tagwahl]'), offen = {};
    if (!d) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tage]'), function (z) { var dd = z.querySelector('dd'); if (dd && /\d\s*–\s*\d/.test(dd.textContent)) z.dataset.tage.split(' ').forEach(function (n) { if (n) offen[n] = true; }); });
    if (!Object.keys(offen).length) return;
    var reihe = el('div', 'tagwahl'), tag = new Date(); reihe.setAttribute('role', 'group'); reihe.setAttribute('aria-label', 'Die nächsten offenen Tage'); tag.setHours(12, 0, 0, 0);
    for (var i = 1; i < 15 && reihe.children.length < 5; i++) {
      var t = new Date(tag); t.setDate(tag.getDate() + i);
      if (!offen[t.getDay()]) continue;
      var b = el('button'); b.type = 'button'; b.dataset.wert = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
      b.append(el('small', '', t.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')), el('b', '', String(t.getDate())));
      b.setAttribute('aria-label', t.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { d.value = this.dataset.wert; d.dispatchEvent(new Event('input', { bubbles: true })); d.dispatchEvent(new Event('change', { bubbles: true })); });
      reihe.append(b);
    }
    function gleich() { Array.prototype.forEach.call(reihe.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.wert === d.value)); }); }
    d.addEventListener('change', gleich); d.addEventListener('input', gleich);
    d.closest('.feld__zeile').before(reihe);
  }
  merken(); tage();
})();
