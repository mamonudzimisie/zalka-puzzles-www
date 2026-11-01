/* ==========================================================================
   Zalka Books · Łamigłówki — skrypt strony.
   Teksty w bieżącym języku i dane podglądu wstawia src/build.py jako window.ZP.
   ========================================================================== */
(function () {
  'use strict';

  var ZP = window.ZP || { t: {}, samples: {} };
  var T = ZP.t;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var fmt = function (s, kw) { return String(s || '').replace(/\{(\w+)\}/g, function (m, k) { return k in kw ? kw[k] : m; }); };

  document.documentElement.classList.add('js');

  /* ---------- menu na telefonie ---------- */
  var toggle = $('.nav-toggle');
  var links = $('#nav-links');
  if (toggle && links) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
      links.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- animacje przy przewijaniu ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- podgląd stron książki ---------- */
  var box = $('[data-lightbox]');
  if (box) {
    var img = $('[data-lightbox-img]', box);
    var title = $('[data-lightbox-title]', box);
    var count = $('[data-lightbox-count]', box);
    var buy = $('[data-lightbox-buy]', box);
    var prev = $('[data-lightbox-prev]', box);
    var next = $('[data-lightbox-next]', box);
    var current = null, index = 0, opener = null;

    var show = function () {
      var pages = current.pages;
      img.src = pages[index];
      img.alt = current.title + ' — ' + fmt(T.page_of, { i: index + 1, n: pages.length });
      count.textContent = fmt(T.page_of, { i: index + 1, n: pages.length });
      prev.disabled = index === 0;
      next.disabled = index === pages.length - 1;
      if (pages[index + 1]) { new Image().src = pages[index + 1]; }
    };
    var open = function (key, start, from) {
      current = ZP.samples[key];
      if (!current) return;
      index = start || 0;
      opener = from;
      title.textContent = current.title;
      buy.href = current.buy;
      show();
      box.hidden = false;
      document.body.classList.add('menu-open');
      $('[data-lightbox-close]', box).focus();
    };
    var close = function () {
      box.hidden = true;
      document.body.classList.remove('menu-open');
      if (opener) opener.focus();
    };
    document.addEventListener('click', function (e) {
      var p = e.target.closest('[data-preview]');
      if (p) { open(p.dataset.preview, parseInt(p.dataset.previewStart || '0', 10), p); }
    });
    prev.addEventListener('click', function () { if (index > 0) { index--; show(); } });
    next.addEventListener('click', function () { if (index < current.pages.length - 1) { index++; show(); } });
    $('[data-lightbox-close]', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev.click();
      else if (e.key === 'ArrowRight') next.click();
      else if (e.key === 'Tab') {
        // fokus zostaje w oknie podglądu
        var f = $$('button:not([disabled]), a[href]', box);
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // przesuwanie palcem na telefonie
    var x0 = null;
    img.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) (dx < 0 ? next : prev).click();
      x0 = null;
    });
  }

  /* ---------- sudoku w przeglądarce ---------- */
  // Darmowe plansze (te same co w PDF do wydruku; żadna nie pochodzi z książek).
  // 0–3 rozgrzewka, 4–7 łatwe.
  var PUZZLES = [
    '.3..597.6971..3.8....8.7...7...3.4.139.7.1.521.5.6...3...5.6....1.3..6456.719..3.',
    '.37..69..95..416.361.........21.348..8.6.4.3..498.52.........658.635..24..54..39.',
    '.7.81.46..4...597896...4.....3..6.9.7..5.2..6.9.3..2.....1...358572...1..36.58.2.',
    '..2..8..49.72....5.8...4.21458.2...3..64.91..1...8.45286.9...4.5....12.67..6..8..',
    '15.....8...8.3..9..9.15...2.8.37....3.5...7.9....42.1.5...26.3..6..8.5...3.....76',
    '...36.49.39....7..2....7.35....7.25....6.5....78.1....43.8....1..7....46.65.41...',
    '5..2.9...9.4.7...8..1.8..96..98.5....3.....8....7.13..19..5.2..2...1.8.5...3.2..9',
    '..9.7....578...3.1..2..4.9...4..7..8.1.4.9.6.3..6..4...5.7..1..9.3...657....5.9..'
  ];

  var peersOf = (function () {
    var out = [];
    for (var i = 0; i < 81; i++) {
      var r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3, s = {};
      for (var k = 0; k < 9; k++) {
        s[r * 9 + k] = 1; s[k * 9 + c] = 1;
        s[(br + Math.floor(k / 3)) * 9 + bc + k % 3] = 1;
      }
      delete s[i];
      out.push(Object.keys(s).map(Number));
    }
    return out;
  })();

  function solve(grid) {
    // proste przeszukiwanie z wyborem pola o najmniejszej liczbie kandydatów
    var g = grid.slice();
    function go() {
      var best = -1, bestOpts = null;
      for (var i = 0; i < 81; i++) {
        if (g[i]) continue;
        var used = {};
        peersOf[i].forEach(function (p) { used[g[p]] = 1; });
        var opts = [];
        for (var d = 1; d <= 9; d++) if (!used[d]) opts.push(d);
        if (!opts.length) return false;
        if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; }
      }
      if (best < 0) return true;
      for (var j = 0; j < bestOpts.length; j++) {
        g[best] = bestOpts[j];
        if (go()) return true;
      }
      g[best] = 0;
      return false;
    }
    return go() ? g : null;
  }

  function Game(root) {
    this.root = root;
    this.gridEl = $('[data-game-grid]', root);
    this.msg = $('[data-game-msg]', root);
    this.counter = $('[data-game-counter]', root);
    this.index = parseInt(root.dataset.start || '0', 10) % PUZZLES.length;
    this.sel = -1;
    this.cells = [];
    for (var i = 0; i < 81; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell';
      b.tabIndex = -1;
      b.dataset.i = i;
      this.gridEl.appendChild(b);
      this.cells.push(b);
    }
    var self = this;
    this.gridEl.addEventListener('click', function (e) {
      var c = e.target.closest('.cell');
      if (c) self.select(+c.dataset.i);
    });
    this.gridEl.addEventListener('keydown', function (e) { self.key(e); });
    $('[data-game-pad]', root).addEventListener('click', function (e) {
      var b = e.target.closest('[data-digit]');
      if (b) self.put(+b.dataset.digit);
    });
    $('[data-game-new]', root).addEventListener('click', function () {
      self.load((self.index + 1) % PUZZLES.length);
    });
    $('[data-game-reset]', root).addEventListener('click', function () { self.load(self.index); });
    $('[data-game-check]', root).addEventListener('click', function () { self.check(true); });
    this.load(this.index);
  }

  Game.prototype.load = function (index) {
    this.index = index;
    var s = PUZZLES[index];
    this.givens = s.split('').map(function (ch) { return ch === '.' ? 0 : +ch; });
    this.values = this.givens.slice();
    this.solution = solve(this.givens);
    this.errors = {};
    this.root.classList.remove('solved');
    this.setMsg('', '');
    this.counter.textContent = fmt(T.counter, { i: index + 1, n: PUZZLES.length });
    var firstEmpty = this.givens.indexOf(0);
    this.sel = -1;
    this.render();
    this.cells.forEach(function (c) { c.tabIndex = -1; });
    this.cells[firstEmpty].tabIndex = 0;
    this.focusIdx = firstEmpty;
  };

  Game.prototype.select = function (i) {
    this.sel = i;
    this.cells.forEach(function (c) { c.tabIndex = -1; });
    this.cells[i].tabIndex = 0;
    this.cells[i].focus({ preventScroll: true });
    this.render();
  };

  Game.prototype.put = function (d) {
    var i = this.sel;
    if (i < 0) { this.setMsg(T.hint, ''); return; }
    if (this.givens[i]) return;
    this.values[i] = d;
    delete this.errors[i];
    this.render();
    if (this.values.indexOf(0) < 0) this.check(false);
    else if (this.root.dataset.checked) this.check(false, true);
  };

  Game.prototype.check = function (explicit, quiet) {
    var errs = {}, n = 0, self = this;
    this.values.forEach(function (v, i) {
      if (v && !self.givens[i] && v !== self.solution[i]) { errs[i] = 1; n++; }
    });
    this.errors = errs;
    if (explicit) this.root.dataset.checked = '1';
    this.render();
    var full = this.values.indexOf(0) < 0;
    if (full && !n) {
      this.root.classList.add('solved');
      this.setMsg(T.done, 'ok');
    } else if (n) {
      this.setMsg(T.errors, 'err');
    } else if (explicit) {
      this.setMsg(T.ok, 'ok');
    } else if (!quiet) {
      this.setMsg('', '');
    }
  };

  Game.prototype.setMsg = function (text, cls) {
    this.msg.textContent = text;
    this.msg.className = 'game-msg' + (cls ? ' ' + cls : '');
  };

  Game.prototype.key = function (e) {
    var i = this.sel < 0 ? (this.focusIdx || 0) : this.sel;
    var moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
    if (e.key in moves) {
      e.preventDefault();
      var j = i + moves[e.key];
      if (e.key === 'ArrowLeft' && i % 9 === 0) j = i;
      if (e.key === 'ArrowRight' && i % 9 === 8) j = i;
      if (j >= 0 && j < 81) this.select(j);
    } else if (/^[1-9]$/.test(e.key)) {
      if (this.sel < 0) this.select(i);
      this.put(+e.key);
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault();
      this.put(0);
    }
  };

  Game.prototype.render = function () {
    var sel = this.sel, v = this.values, peers = sel >= 0 ? peersOf[sel] : [];
    var peerSet = {};
    peers.forEach(function (p) { peerSet[p] = 1; });
    var selVal = sel >= 0 ? v[sel] : 0;
    for (var i = 0; i < 81; i++) {
      var c = this.cells[i];
      c.textContent = v[i] || '';
      c.className = 'cell' +
        (this.givens[i] ? ' given' : '') +
        (peerSet[i] ? ' peer' : '') +
        (selVal && v[i] === selVal && i !== sel ? ' same' : '') +
        (i === sel ? ' selected' : '') +
        (this.errors[i] ? ' error' : '');
      c.setAttribute('aria-label', fmt(T.cell, { r: Math.floor(i / 9) + 1, c: i % 9 + 1 }) + ': ' +
        (v[i] ? v[i] + (this.givens[i] ? ' (' + T.given + ')' : '') : T.empty));
      c.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
    }
  };

  $$('[data-game]').forEach(function (root) { new Game(root); });
})();
