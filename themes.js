/* Design-Auswahl fuer Souls of Evermore (Aufbau wie bei NameWallet).
   Laeuft ohne defer im <head>: das gespeicherte Design wird sofort gesetzt, damit nichts flackert.
   Gespeichert wird nur der Name im Browser (localStorage, Schluessel "soe-design"), kein Cookie.
   Ohne Speicher (privates Fenster, blockiert) gilt die Wahl nur fuer diesen Besuch.
   Jede Seite darf ihr eigenes Standard-Design haben: <html data-standard="neon">
   (die Audit-Seite startet im NameWallet-Audit-Stil). Eine bewusste Wahl gilt fuer alle Seiten. */
(function () {
  var SCHLUESSEL = 'soe-design';
  var STANDARD = document.documentElement.getAttribute('data-standard') || 'glut';
  var DESIGNS = [
    { id: 'glut',        name: 'Glut',        notiz: 'dunkel · Rot & Gold', proben: ['#0a0a0a', '#1d1d1f', '#ff1a26', '#f2b233'] },
    { id: 'neon',        name: 'Neon',        notiz: 'NameWallet-Audit · Grün & Cyan', proben: ['#060912', '#141924', '#39ff14', '#00d9ff'] },
    { id: 'mitternacht', name: 'Mitternacht', notiz: 'dunkel · Blau & Eis',           proben: ['#070b14', '#16223a', '#4f9bff', '#5ee0ff'] },
    { id: 'pixel',       name: 'Pixel',       notiz: 'SNES-Lila · kantig, retro',     proben: ['#120b1f', '#281a45', '#ff5cb4', '#7ee36b'] },
    { id: 'gold',        name: 'Gold',        notiz: 'dunkel · warmes Gold',          proben: ['#0c0a06', '#221c11', '#f0a640', '#f2c75c'] },
    { id: 'hell',        name: 'Hell',        notiz: 'Pergament · für Tageslicht',    proben: ['#f6f1e7', '#fffaf1', '#c2121b', '#9a6a00'] }
  ];
  function finde(id) { for (var i = 0; i < DESIGNS.length; i++) if (DESIGNS[i].id === id) return DESIGNS[i]; return null; }
  function gespeichert() { try { return localStorage.getItem(SCHLUESSEL); } catch (e) { return null; } }
  function merken(id) { try { localStorage.setItem(SCHLUESSEL, id); } catch (e) {} }
  function anwenden(id) {
    var w = document.documentElement;
    if (id && id !== 'glut') w.setAttribute('data-design', id); else w.removeAttribute('data-design');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', (finde(id) || finde(STANDARD)).proben[0]);
  }
  var AKTIV = finde(gespeichert()) ? gespeichert() : STANDARD;
  anwenden(AKTIV);

  function bauen() {
    var ort = document.querySelector('.kopf-in');
    if (!ort) return;
    var leiste = document.createElement('div'); leiste.className = 'ds-leiste';
    var knopf = document.createElement('button');
    knopf.type = 'button'; knopf.className = 'ds-knopf';
    knopf.setAttribute('aria-haspopup', 'true'); knopf.setAttribute('aria-expanded', 'false');
    knopf.setAttribute('aria-label', 'Design wählen');
    var tafel = document.createElement('div'); tafel.className = 'ds-tafel'; tafel.hidden = true;
    tafel.setAttribute('role', 'dialog'); tafel.setAttribute('aria-label', 'Design wählen');
    function proben(d) {
      var s = document.createElement('span'); s.className = 'ds-proben'; s.setAttribute('aria-hidden', 'true');
      d.proben.forEach(function (f) { var i = document.createElement('i'); i.style.background = f; s.appendChild(i); });
      return s;
    }
    function zeichnen() {
      var d = finde(AKTIV) || finde(STANDARD);
      knopf.textContent = '';
      knopf.appendChild(proben(d));
      var n = document.createElement('span'); n.className = 'ds-name'; n.textContent = d.name; knopf.appendChild(n);
      tafel.textContent = '';
      var h = document.createElement('h4'); h.textContent = 'Design'; tafel.appendChild(h);
      var g = document.createElement('div'); g.className = 'ds-gitter';
      DESIGNS.forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ds-wahl';
        b.setAttribute('aria-pressed', String(x.id === AKTIV));
        b.appendChild(proben(x));
        var t = document.createElement('span'); t.textContent = x.name;
        var sm = document.createElement('small'); sm.textContent = x.notiz; t.appendChild(sm); b.appendChild(t);
        b.addEventListener('click', function () { AKTIV = x.id; anwenden(AKTIV); merken(AKTIV); zeichnen(); zu(); knopf.focus(); });
        g.appendChild(b);
      });
      tafel.appendChild(g);
      var f = document.createElement('p'); f.className = 'ds-fuss'; f.textContent = 'Wird nur in deinem Browser gemerkt – kein Cookie.'; tafel.appendChild(f);
    }
    function auf() { tafel.hidden = false; knopf.setAttribute('aria-expanded', 'true'); }
    function zu() { tafel.hidden = true; knopf.setAttribute('aria-expanded', 'false'); }
    knopf.addEventListener('click', function (e) { e.stopPropagation(); tafel.hidden ? auf() : zu(); });
    tafel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', zu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zu(); });
    leiste.appendChild(knopf); leiste.appendChild(tafel);
    var vor = ort.querySelector(':scope > .knopf');
    if (vor) ort.insertBefore(leiste, vor); else ort.appendChild(leiste);
    zeichnen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bauen); else bauen();
})();
