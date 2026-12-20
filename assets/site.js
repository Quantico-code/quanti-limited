/* Quanti Limited — Terminal theme JS
   Event-based motion only:
   - boot sequence types once, on load
   - command lines type once, when they enter the viewport
   - output blocks / cards fade in once, when they enter the viewport
   - a scan beam follows the pointer
   No idle loops. Respects prefers-reduced-motion. */

(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;
  doc.classList.remove('no-js');

  /* ── typewriter ─────────────────────────────────────────────── */
  function typeInto(el, text, speed, done) {
    if (reduced || !text) { el.textContent = text; if (done) done(); return; }
    var i = 0;
    el.textContent = '';
    (function tick() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) { setTimeout(tick, speed); } else if (done) { done(); }
    })();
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

  /* ── scroll reveals: type commands, fade outputs ────────────── */
  function reveals() {
    var seen = 'IntersectionObserver' in window;
    var targets = document.querySelectorAll('.rv, .cmdline');
    if (!seen || reduced) {
      targets.forEach(function (t) { t.classList.add('live'); });
      document.querySelectorAll('.cmdline .c').forEach(function (c) {
        c.textContent = c.getAttribute('data-cmd') || c.textContent;
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        io.unobserve(t);
        if (t.classList.contains('cmdline')) {
          var c = t.querySelector('.c');
          if (c) typeInto(c, c.getAttribute('data-cmd') || '', 26);
          t.classList.add('live');
        } else {
          t.classList.add('live');
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (t) { io.observe(t); });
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
