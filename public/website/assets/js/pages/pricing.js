/* SparXs website: Pricing page behaviour.
   - Subscriptions / Pay as you go captions (tabs themselves run on site.js [data-tabs])
   - Annual / Monthly billing toggle (Figma variables: Starter $149/$179, Team $249/$299)
   - Credit pack picker (CTA label follows the selected pack)
   - Compare table: group accordion (one open at a time) and feature search
   - Book a Demo form: required-field validation, then the "Demo booked" popup */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initPlanSwitch();
    initBilling();
    initPacks();
    initCompare();
    initDemoForm();
  });

  function initPlanSwitch() {
    var sw = document.querySelector('.pr-switch');
    if (!sw) return;
    var subs = sw.querySelector('[data-caption-subs]');
    var flex = sw.querySelector('[data-caption-flex]');
    sw.addEventListener('tabchange', function (e) {
      var isFlex = e.detail.tab.id === 'tab-flex';
      subs.hidden = isFlex;
      flex.hidden = !isFlex;
    });
  }

  function initBilling() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-billing]'));
    if (!tabs.length) return;
    var values = document.querySelectorAll('.pr-card__value[data-annual]');
    function select(tab) {
      var mode = tab.getAttribute('data-billing');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-checked', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      values.forEach(function (v) { v.textContent = v.getAttribute('data-' + mode); });
    }
    tabs.forEach(function (tab, i) {
      tab.tabIndex = tab.getAttribute('aria-checked') === 'true' ? 0 : -1;
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
        e.preventDefault();
        var next = tabs[(i + 1) % tabs.length];
        next.focus();
        select(next);
      });
    });
  }

  function initPacks() {
    var packs = Array.prototype.slice.call(document.querySelectorAll('.pr-pack'));
    var cta = document.querySelector('[data-pack-cta]');
    if (!packs.length || !cta) return;
    function select(pack) {
      packs.forEach(function (p) {
        var on = p === pack;
        p.setAttribute('aria-checked', String(on));
        p.tabIndex = on ? 0 : -1;
      });
      cta.textContent = pack.getAttribute('data-cta');
    }
    packs.forEach(function (pack, i) {
      pack.tabIndex = pack.getAttribute('aria-checked') === 'true' ? 0 : -1;
      pack.addEventListener('click', function () { select(pack); });
      pack.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        var next = packs[(i + d + packs.length) % packs.length];
        next.focus();
        select(next);
      });
    });
  }

  function initCompare() {
    var table = document.querySelector('[data-compare]');
    if (!table) return;
    var groups = Array.prototype.slice.call(table.querySelectorAll('[data-cmp-group]'));
    var search = table.querySelector('[data-cmp-search]');
    var empty = table.querySelector('[data-cmp-empty]');
    var searching = false;

    function setOpen(group, open) {
      var btn = group.querySelector('.cmp-row--group');
      btn.setAttribute('aria-expanded', String(open));
      group.setAttribute('data-open', String(open));
      group.querySelector('.cmp-rows').hidden = !open;
    }

    groups.forEach(function (group) {
      group.querySelector('.cmp-row--group').addEventListener('click', function () {
        if (searching) { search.value = ''; runSearch(); }
        var open = group.getAttribute('data-open') !== 'true';
        groups.forEach(function (g) { if (g !== group) setOpen(g, false); });
        setOpen(group, open);
      });
    });

    var saved = null;
    function runSearch() {
      var q = search.value.trim().toLowerCase();
      if (q && !searching) {
        saved = groups.map(function (g) { return g.getAttribute('data-open') === 'true'; });
        searching = true;
      }
      if (!q) {
        searching = false;
        groups.forEach(function (g, i) {
          g.hidden = false;
          g.querySelectorAll('[data-cmp-row]').forEach(function (r) { r.hidden = false; });
          if (saved) setOpen(g, saved[i]);
        });
        saved = null;
        empty.hidden = true;
        return;
      }
      var any = false;
      groups.forEach(function (g) {
        var groupName = g.querySelector('.cmp-group__name').textContent.toLowerCase();
        var groupHit = groupName.indexOf(q) >= 0;
        var hits = 0;
        g.querySelectorAll('[data-cmp-row]').forEach(function (r) {
          var hit = groupHit || r.querySelector('.cmp-feat').textContent.toLowerCase().indexOf(q) >= 0;
          r.hidden = !hit;
          if (hit) hits++;
        });
        g.hidden = hits === 0;
        if (hits) { setOpen(g, true); any = true; }
      });
      empty.hidden = any;
    }
    search.addEventListener('input', runSearch);
  }

  function initDemoForm() {
    var form = document.querySelector('[data-demo-form]');
    if (!form) return;
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function check(input) {
      var v = input.value.trim();
      var ok = v.length > 0 && (input.type !== 'email' || EMAIL.test(v));
      input.setAttribute('aria-invalid', String(!ok));
      var err = input.parentNode.querySelector('.pr-field__err');
      if (err) {
        err.hidden = ok;
        if (!err.id) err.id = input.id + '-err';
        if (ok) input.removeAttribute('aria-describedby'); else input.setAttribute('aria-describedby', err.id);
      }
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
      window.SPARXS.openModal('pricing-demo-booked');
    });
  }
})();
