/* Nnamdi Monwe · personal site. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('theme');
  var themeLabel = document.getElementById('themeLabel');
  function currentTheme() {
    var t = doc.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  function paintThemeLabel() { if (themeLabel) themeLabel.textContent = currentTheme() === 'dark' ? 'Dark' : 'Light'; }
  paintThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      doc.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintThemeLabel();
      eye.restyle();
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- reveal on scroll ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 70 + 'ms'; ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- nav: mark the section in view ---------- */
  var navLinks = [].slice.call(document.querySelectorAll('.nav__links a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-here'); });
        var a = byId[e.target.id];
        if (a) a.classList.add('is-here');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
    var hero = document.querySelector('.hero');
    if (hero) so.observe(hero);
  }

  /* ---------- stat count-up ---------- */
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var t0 = null, dur = 900 + Math.min(target, 120) * 6;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- boot log ---------- */
  var boot = [].slice.call(document.querySelectorAll('#bootlog li'));
  boot.forEach(function (li, i) {
    setTimeout(function () { li.classList.add('is-up'); }, reduce ? 0 : 500 + i * 650);
  });

  /* ---------- platform stack (tabs) ---------- */
  var LAYERS = {
    tools: {
      k: 'L4 · Tools',
      t: 'Every tool starts with the hardware already solved.',
      p: 'Bring-up scripts, characterization runs and debug utilities all import the same library, so nobody re-solves how to talk to the chip. That includes the chip-debug tool about 12 engineers on other teams now use instead of their own scripts and spreadsheets.',
      c: ['Bring-up', 'Characterization', 'Debug', 'Live dashboard']
    },
    lib: {
      k: 'L3 · Hardware-manager library',
      t: 'One installable Python API is the control plane.',
      p: 'Tools talk to the library, never to the wire. It installs like any other Python package, so a new tool starts from a working connection to the hardware instead of a blank serial port.',
      c: ['Python', 'Installable package', 'One API for every tool']
    },
    board: {
      k: 'L2 · Controller board',
      t: 'Our own board sits between the host and the chip.',
      p: 'A custom PCB with a dual-core ARM microcontroller running FreeRTOS, C++ firmware and C drivers. USB up to the host; SPI, I2C and a bit-banged scan interface down to the silicon.',
      c: ['Custom PCB', 'Dual-core ARM MCU', 'FreeRTOS', 'C++ firmware', 'C drivers']
    },
    chip: {
      k: 'L1 · Silicon',
      t: 'Two chip families and four silicon revisions so far.',
      p: 'Each new revision is powered up safely, validated structurally through the scan interface on our own bench, then characterized by campaigns that run unattended overnight.',
      c: ['Safe power-up', 'Scan / structural test', 'Characterization', 'Reliability campaigns']
    }
  };
  var tabs = [].slice.call(document.querySelectorAll('.layer'));
  var panel = document.getElementById('layerPanel');
  function selectLayer(btn, focus) {
    var d = LAYERS[btn.getAttribute('data-layer')];
    if (!d || !panel) return;
    tabs.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', btn.id);
    document.getElementById('panelK').textContent = d.k;
    document.getElementById('panelT').textContent = d.t;
    document.getElementById('panelP').textContent = d.p;
    var c = document.getElementById('panelC');
    c.textContent = '';
    d.c.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; c.appendChild(li); });
    panel.classList.remove('is-swap');
    void panel.offsetWidth;
    panel.classList.add('is-swap');
    if (focus) btn.focus();
  }
  tabs.forEach(function (btn, i) {
    btn.addEventListener('click', function () { selectLayer(btn, false); });
    btn.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectLayer(n, true); }
    });
  });

  /* ---------- lazy, in-view video ---------- */
  var vids = [].slice.call(document.querySelectorAll('video[data-src]'));
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.getAttribute('data-src');
          if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.controls = true;
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '120px 0px', threshold: 0.25 });
    vids.forEach(function (v) { vo.observe(v); });
  } else {
    vids.forEach(function (v) { v.src = v.getAttribute('data-src'); v.controls = true; });
  }

  /* ---------- eye diagram ----------
     A simulated eye: random bit triples through a smooth edge with jitter and
     noise, overlaid with persistence the way a sampling scope builds one. */
  var eye = (function () {
    var cv = document.getElementById('eye');
    if (!cv || !cv.getContext) return { restyle: function () {} };
    var ctx = cv.getContext('2d');
    var W = cv.width, H = cv.height;
    var rgb = '120,226,255', screen = '#07090b', dark = true;
    var running = false, visible = true, raf = 0;

    function readStyle() {
      var cs = getComputedStyle(doc);
      rgb = (cs.getPropertyValue('--trace') || rgb).trim();
      screen = (cs.getPropertyValue('--screen') || screen).trim();
      dark = currentTheme() === 'dark';
    }
    function gauss() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 1.2; }
    function edge(x) { return 0.5 * (1 + Math.tanh(x)); }

    function clear() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = screen; ctx.fillRect(0, 0, W, H);
    }
    function trace(alpha) {
      var a = Math.random() < 0.5 ? 0 : 1, b = Math.random() < 0.5 ? 0 : 1, c = Math.random() < 0.5 ? 0 : 1;
      var tau = 0.115 + Math.random() * 0.03;
      var j1 = gauss() * 0.045, j2 = gauss() * 0.045;
      var offs = gauss() * 0.034, amp = 1 + gauss() * 0.045;
      var top = H * 0.2, bot = H * 0.8;
      ctx.beginPath();
      for (var i = 0; i <= 64; i++) {
        var t = (i / 64) * 2; // two unit intervals
        var v = a + (b - a) * edge((t - 0.5 - j1) / tau) + (c - b) * edge((t - 1.5 - j2) / tau);
        // a little overshoot after each edge, like a real driver
        v += (b - a) * 0.07 * Math.exp(-Math.pow((t - 0.5 - j1 - 0.22) / 0.12, 2));
        v += (c - b) * 0.07 * Math.exp(-Math.pow((t - 1.5 - j2 - 0.22) / 0.12, 2));
        v = (v - 0.5) * amp + 0.5 + offs + gauss() * 0.006;
        var x = (t / 2) * W, yv = bot - v * (bot - top);
        if (i === 0) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
      }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')';
      ctx.stroke();
    }
    function burst(n, alpha) {
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.lineWidth = dark ? 2 : 1.6;
      ctx.lineJoin = 'round';
      for (var i = 0; i < n; i++) trace(alpha);
    }
    function frame() {
      raf = 0;
      if (!running || !visible) return;
      // persistence: fade a touch, then add fresh traces
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = dark ? 0.045 : 0.06;
      ctx.fillStyle = screen; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      burst(5, dark ? 0.11 : 0.16);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && running && visible) raf = requestAnimationFrame(frame); }
    function init() {
      readStyle(); clear();
      burst(reduce ? 260 : 90, dark ? 0.07 : 0.1);
      if (reduce) return;
      running = true;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }).observe(cv);
      }
      document.addEventListener('visibilitychange', function () { visible = !document.hidden; start(); });
      start();
    }
    init();
    return { restyle: function () { readStyle(); clear(); burst(reduce ? 260 : 90, dark ? 0.07 : 0.1); start(); } };
  })();
})();
