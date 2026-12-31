/* Legal pages: side menu behaviour.
   - Highlights the section currently in view (aria-current="true" on the menu link).
   - On tablet/mobile the menu shows as a compact "On this page" select (built from the same links). */
(function () {
  'use strict';

  var nav = document.querySelector('[data-legal-nav]');
  if (!nav) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('.legal-nav__link'));
  var sections = links
    .map(function (link) { return document.getElementById(link.getAttribute('href').slice(1)); })
    .filter(Boolean);
  if (!sections.length) return;

  /* ---- Compact select for tablet/mobile ---- */
  var wrap = document.createElement('div');
  wrap.className = 'legal-nav__select-wrap';
  var selectId = 'legal-nav-select';
  var html = '<label for="' + selectId + '">On this page</label><select class="legal-nav__select" id="' + selectId + '" aria-label="Jump to section">';
  links.forEach(function (link) {
    html += '<option value="' + link.getAttribute('href').slice(1) + '">' + link.textContent.trim() + '</option>';
  });
  wrap.innerHTML = html + '</select>';
  nav.appendChild(wrap);
  nav.classList.add('is-enhanced');
  var select = wrap.querySelector('select');

  var lockUntil = 0;
  function goTo(id) {
    var target = document.getElementById(id);
    if (!target) return;
    setCurrent(id);
    lockUntil = Date.now() + 900;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }

  select.addEventListener('change', function () { goTo(select.value); });
  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      goTo(link.getAttribute('href').slice(1));
    });
  });

  /* ---- Scroll spy ---- */
  var currentId = null;
  function setCurrent(id) {
    if (id === currentId) return;
    currentId = id;
    links.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (select.value !== id) select.value = id;
  }

  function offset() {
    var header = document.querySelector('.site-header');
    var h = header ? header.getBoundingClientRect().height : 76;
    var bar = window.matchMedia('(max-width: 1199px)').matches ? nav.getBoundingClientRect().height : 0;
    return h + bar + 40;
  }

  var ticking = false;
  function update() {
    ticking = false;
    if (Date.now() < lockUntil) return;
    var line = offset();
    var active = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top - line <= 0) active = sections[i].id;
      else break;
    }
    /* At the very bottom, the last section is current. */
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = sections[sections.length - 1].id;
    }
    setCurrent(active);
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('scrollend', function () { lockUntil = 0; update(); });

  var hash = location.hash.slice(1);
  if (hash && document.getElementById(hash)) setCurrent(hash);
  else update();
})();
