/* Quanti Limited — Ink & Chrome theme JS
   Event-based motion only:
   - sections and cards rise once, when they enter the viewport
   - the chrome headline runs a single sheen sweep, once
   - footer year
   No idle loops. Respects prefers-reduced-motion. */

(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.remove('no-js');

  function reveals() {
    var seen = 'IntersectionObserver' in window;
    var els = document.querySelectorAll('.rv, .chrome-title');
    if (!seen || reduced) {
      Array.prototype.forEach.call(els, function (t) { t.classList.add('live'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.classList.add('live');
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(els, function (t) { io.observe(t); });
  }

  function year() {
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function start() { reveals(); year(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
