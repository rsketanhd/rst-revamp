/* Homepage sections B: pricing switches, credit packs, final CTA demo form. */
(function () {
  'use strict';

  function init() {
    // Plan switch (Subscriptions / Flex Credits): tabs come from site.js; update the caption.
    var sw = document.querySelector('[data-pricing-switch]');
    var caption = document.querySelector('[data-pricing-caption]');
    if (sw && caption) {
      sw.addEventListener('tabchange', function (e) {
        var text = e.detail && e.detail.tab && e.detail.tab.getAttribute('data-caption');
        if (text) caption.textContent = text;
      });
    }

    // Billing toggle (Annual / Monthly): swaps Starter and Team prices.
    var billing = document.querySelector('[data-pricing-billing]');
    if (billing) {
      billing.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-billing]');
        if (!btn) return;
        var period = btn.getAttribute('data-billing');
        billing.querySelectorAll('[data-billing]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        document.querySelectorAll('[data-price-' + period + ']').forEach(function (el) {
          el.textContent = el.getAttribute('data-price-' + period);
        });
      });
    }

    // Credit packs: single selection.
    var packs = document.querySelector('[data-pricing-packs]');
    if (packs) {
      packs.addEventListener('click', function (e) {
        var btn = e.target.closest('.pricing-pack');
        if (!btn) return;
        packs.querySelectorAll('.pricing-pack').forEach(function (p) { p.setAttribute('aria-pressed', String(p === btn)); });
      });
    }

    // Final CTA form: check required fields, then open the "Demo booked" popup.
    document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      function check(input) {
        var v = input.value.trim();
        var ok = v !== '' && (input.type !== 'email' || emailRe.test(v));
        input.setAttribute('aria-invalid', String(!ok));
        return ok;
      }
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var firstBad = null;
        form.querySelectorAll('input[required]').forEach(function (input) {
          if (!check(input) && !firstBad) firstBad = input;
        });
        if (firstBad) { firstBad.focus(); return; }
        form.reset();
        form.querySelectorAll('input').forEach(function (i) { i.removeAttribute('aria-invalid'); });
        if (window.SPARXS && window.SPARXS.openModal) window.SPARXS.openModal(form.getAttribute('data-demo-form'));
      });
      form.addEventListener('input', function (e) {
        if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
