/* Quanti Limited — Terminal theme JS
   Event-based motion only:
   - boot sequence types once, on load
   - each section is "entered" as a command: the command types itself
     when it scrolls into view, then its output cascades in like a
     terminal printing lines
   - while a section is "running", scrolling is held so the command and
     its output are watched, then released for the next one
   - one command runs at a time (queued), so nothing is pre-typed
   - a scan beam follows the pointer
   No idle loops. Respects prefers-reduced-motion. */

(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;
  doc.classList.remove('no-js');

  /* ── typewriter ─────────────────────────────────────────────── */
  function typeInto(el, text, done) {
    if (reduced || !text) { el.textContent = text; if (done) done(); return; }
    var i = 0;
    el.textContent = '';
    (function tick() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) { setTimeout(tick, 16 + Math.random() * 28); }
      else if (done) { done(); }
    })();
  }

  /* ── scroll hold ────────────────────────────────────────────── */
  function holdScroll() {
    var d = document.documentElement;
    var sw = window.innerWidth - d.clientWidth;
    if (sw > 0) d.style.paddingRight = sw + 'px';
    d.classList.add('lock');
  }
  function releaseScroll() {
    var d = document.documentElement;
    d.classList.remove('lock');
    d.style.paddingRight = '';
  }

  /* ── hero boot sequence (runs once on load) ─────────────────── */
  function boot() {
    var host = document.querySelector('.boot-lines');
    var prompt = document.querySelector('.boot-prompt');
    if (!host) return;
    var lines = Array.prototype.slice.call(host.querySelectorAll('.bl'));
    if (reduced) {
      lines.forEach(function (l) { l.style.opacity = '1'; });
      if (prompt) prompt.style.opacity = '1';
      return;
    }
    lines.forEach(function (l) { l.style.opacity = '0'; });
    if (prompt) prompt.style.opacity = '0';
    var step = 130;
    lines.forEach(function (l, idx) {
      setTimeout(function () {
        l.style.transition = 'opacity .12s';
        l.style.opacity = '1';
        if (idx === lines.length - 1 && prompt) {
          setTimeout(function () {
            prompt.style.transition = 'opacity .2s';
            prompt.style.opacity = '1';
          }, 220);
        }
      }, 340 + idx * step);
    });
  }

  /* ── command queue: one section runs at a time ──────────────── */
  var queue = [];
  var running = false;
  var watchdog = null;

  function enqueue(cmd) {
    queue.push(cmd);
    if (!running) runNext();
  }

  function runNext() {
    var cmd = queue.shift();
    if (!cmd) { running = false; releaseScroll(); return; }
    running = true;

    var section = cmd.closest('section');
    var c = cmd.querySelector('.c');
    cmd.classList.add('live');

    var settled = false;
    var settle = function () {
      if (settled) return;
      settled = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      setTimeout(function () {
        var box = section && section.querySelector('.term-out,.pkg-table,.pkg-grid,.res-note');
        if (box) box.classList.add('flash');
        var outs = section ? section.querySelectorAll('.rv') : [];
        Array.prototype.forEach.call(outs, function (el, i) {
          setTimeout(function () {
            el.style.transitionDelay = (i * 110) + 'ms';
            el.classList.add('live');
          }, i * 110);
        });
        setTimeout(function () {
          releaseScroll();
          runNext();
        }, outs.length * 110 + 700);
      }, 300);
    };

    /* safety: never hold the page for more than 9 s */
    watchdog = setTimeout(function () {
      settled = true;
      releaseScroll();
      runNext();
    }, 9000);

    holdScroll();
    if (c) { typeInto(c, c.getAttribute('data-cmd') || '', settle); }
    else { settle(); }
  }

  /* ── scroll wiring ──────────────────────────────────────────── */
  function reveals() {
    var seen = 'IntersectionObserver' in window;
    var cmds = document.querySelectorAll('.cmdline');
    var rvs = document.querySelectorAll('.rv');

    if (!seen || reduced) {
      cmds.forEach(function (t) {
        t.classList.add('live');
        var c = t.querySelector('.c');
        if (c) c.textContent = c.getAttribute('data-cmd') || c.textContent;
      });
      rvs.forEach(function (t) { t.classList.add('live'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        enqueue(e.target);
      });
    }, { rootMargin: '0px 0px -24% 0px', threshold: 0 });

    cmds.forEach(function (t) { io.observe(t); });
    rvs.forEach(function (t) {
      var sec = t.closest('section');
      /* sections with a command line are driven by runNext() */
      if (sec && sec.querySelector('.cmdline')) return;
      io.observe(t);
    });
  }

  /* ── pointer scan beam ──────────────────────────────────────── */
  function beam() {
    var el = document.querySelector('.scan-glow');
    if (!el || reduced) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    var raf = null, x = -200;
    window.addEventListener('pointermove', function (e) {
      x = e.clientX;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        el.style.transform = 'translateX(' + (x - 55) + 'px)';
      });
    }, { passive: true });
  }

  /* ── footer year ────────────────────────────────────────────── */
  function year() {
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function start() {
    boot();
    reveals();
    beam();
    year();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
