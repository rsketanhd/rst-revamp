/* Homepage sections A — How it works auto-advance (Figma 39:3357, AFTER_DELAY → next step).
   Steps cycle every 5s on tablet/desktop; hovering or focusing the section pauses it.
   No auto-advance with prefers-reduced-motion, or on mobile where every step is expanded. */
(function () {
  var root = document.querySelector('[data-how]');
  if (!root) return;

  var steps = Array.prototype.slice.call(root.querySelectorAll('.how-step'));
  var screens = Array.prototype.slice.call(root.querySelectorAll('.how-screen'));
  var words = Array.prototype.slice.call(root.querySelectorAll('.how__word'));
  var countNum = root.querySelector('.how__count-num');
  var fill = root.querySelector('.how__progress-fill');
  var DELAY = 5000;
  var active = 0;
  var timer = null;
  var paused = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobile = window.matchMedia('(max-width: 767px)');

  // Fallback scaling for browsers without unit division in calc()
  if (!(window.CSS && CSS.supports && CSS.supports('transform', 'scale(calc(100cqw / 760px))'))) {
    var setScale = function () {
      screens.forEach(function (s) { s.style.setProperty('--how-scale', String(s.clientWidth / 760)); });
    };
    setScale();
    if ('ResizeObserver' in window) new ResizeObserver(setScale).observe(root);
    else window.addEventListener('resize', setScale);
  }

  function show(i) {
    active = i;
    steps.forEach(function (s, n) {
      s.classList.toggle('is-active', n === i);
      s.classList.toggle('is-done', n < i);
      s.setAttribute('aria-pressed', n === i ? 'true' : 'false');
    });
    screens.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    words.forEach(function (w, n) { w.classList.toggle('is-active', n === i); });
    if (countNum) countNum.textContent = '0' + (i + 1);
    if (fill) fill.style.width = (30 * (i + 1)) + 'px';
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (paused || reduce.matches || mobile.matches) return;
    timer = setInterval(function () { show((active + 1) % steps.length); }, DELAY);
  }

  steps.forEach(function (s, n) {
    s.addEventListener('click', function () { show(n); start(); });
  });
  root.addEventListener('mouseenter', function () { paused = true; stop(); });
  root.addEventListener('mouseleave', function () { paused = root.contains(document.activeElement); start(); });
  root.addEventListener('focusin', function () { paused = true; stop(); });
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) { paused = root.matches(':hover'); start(); }
  });

  // Only run while the section is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
    }, { threshold: 0.25 }).observe(root);
  } else {
    start();
  }
  [reduce, mobile].forEach(function (mq) {
    var onChange = function () { start(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else mq.addListener(onChange);
  });

  show(0);
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-ready'); }); });
})();
