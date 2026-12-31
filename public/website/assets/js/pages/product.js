/* SparXs website: Product page behaviour.
   - Scales the fixed-size product stills ([data-scale-base] artboards) to their container width.
   - Validates the final CTA form and opens the "Demo booked" popup. */
(function () {
  'use strict';

  function initScalers() {
    var frames = document.querySelectorAll('[data-scale-base]');
    function fit(el) {
      var base = parseFloat(el.getAttribute('data-scale-base')) || el.clientWidth;
      el.style.setProperty('--s', Math.min(1, el.clientWidth / base).toFixed(4));
    }
    frames.forEach(fit);
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target); }); });
      frames.forEach(function (el) { ro.observe(el); });
    } else {
      window.addEventListener('resize', function () { frames.forEach(fit); });
    }
  }

  function initDemoForm() {
    var form = document.getElementById('product-demo-form');
    if (!form) return;
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function check(input) {
      var v = input.value.trim();
      var ok = v.length > 0 && (input.type !== 'email' || emailRe.test(v));
      var err = document.getElementById(input.id + '-error');
      input.setAttribute('aria-invalid', String(!ok));
      if (ok) input.removeAttribute('aria-describedby'); else input.setAttribute('aria-describedby', err.id);
      err.hidden = ok;
      return ok;
    }
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input[required]'));
    inputs.forEach(function (input) {
      input.addEventListener('input', function () { if (input.getAttribute('aria-invalid') === 'true') check(input); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      inputs.forEach(function (input) { if (!check(input) && !firstBad) firstBad = input; });
      if (firstBad) { firstBad.focus(); return; }
      form.reset();
      inputs.forEach(function (input) { input.removeAttribute('aria-invalid'); });
      window.SPARXS.openModal('product-demo-booked');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScalers();
    initDemoForm();
  });
})();
