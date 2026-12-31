/* SparXs website: shared behaviour.
   - Renders the header and footer into <header data-site-header data-active="..."> and <footer data-site-footer>
   - Solutions dropdown, mobile menu
   - Accordions: [data-accordion] > [data-accordion-item] > button[data-accordion-trigger] + [data-accordion-panel]
   - Modals: [data-modal-open="id"], [data-modal-close], .modal#id
   - Tabs: [data-tabs] > [role=tab][aria-controls] + [role=tabpanel]
   - Scroll reveal: section content fades up as it enters the viewport (automatic)
*/
(function () {
  'use strict';

  var ASSETS = 'assets/img/';
  /* The product app lives at the site root. Sign up opens its register page. */
  var SIGN_UP_URL = '/register';
  var LINKS = {
    home: 'index.html',
    product: 'product.html',
    employers: 'employers.html',
    staffing: 'staffing-rpo.html',
    pricing: 'pricing.html',
    trust: 'trust.html',
    demo: 'book-a-demo.html',
    privacy: 'privacy-policy.html',
    terms: 'terms.html',
    candidatePrivacy: 'candidate-privacy.html',
  };
  window.SPARXS = { LINKS: LINKS, SIGN_UP_URL: SIGN_UP_URL };

  function navItem(key, label, active) {
    var current = active === key ? ' aria-current="page"' : '';
    return (
      '<a class="nav-item" href="' + LINKS[key] + '"' + current + '>' +
      '<span class="nav-item__label"><span class="nav-item__row">' + label + '</span><span class="nav-item__bar"></span></span></a>'
    );
  }

  function headerHtml(active) {
    var solActive = active === 'employers' || active === 'staffing' ? ' aria-current="page"' : '';
    return (
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="container site-header__inner">' +
      '<a class="site-header__logo" href="' + LINKS.home + '" aria-label="SparXs home">' +
      '<img src="' + ASSETS + 'logo-wordmark-l.svg" width="111.818" height="30" alt="SparXs"></a>' +
      '<nav class="site-nav" aria-label="Main">' +
      navItem('home', 'Home', active) +
      navItem('product', 'Product', active) +
      '<div class="nav-dropdown">' +
      '<button type="button" class="nav-item" aria-expanded="false" aria-controls="solutions-menu" data-dropdown-trigger' + solActive + '>' +
      '<span class="nav-item__label"><span class="nav-item__row">Solutions<img class="nav-item__chev" src="' + ASSETS + 'icon-chevron-down.svg" width="16" height="16" alt=""></span><span class="nav-item__bar"></span></span></button>' +
      '<div class="nav-dropdown__menu" id="solutions-menu">' +
      '<a class="nav-dropdown__item" href="' + LINKS.staffing + '">Staffing &amp; RPO<img src="' + ASSETS + 'icon-arrow-right.svg" width="16" height="16" alt=""></a>' +
      '<a class="nav-dropdown__item" href="' + LINKS.employers + '">Employers<img src="' + ASSETS + 'icon-arrow-right.svg" width="16" height="16" alt=""></a>' +
      '</div></div>' +
      navItem('pricing', 'Pricing', active) +
      navItem('trust', 'Trust', active) +
      '<div class="site-nav__divider" aria-hidden="true"><span></span></div>' +
      '<a class="nav-item" href="' + SIGN_UP_URL + '"><span class="nav-item__label"><span class="nav-item__row">Sign up</span><span class="nav-item__bar"></span></span></a>' +
      '<div class="site-nav__spacer" aria-hidden="true"></div>' +
      '<a class="btn btn--primary" href="' + LINKS.demo + '">Spark a role</a>' +
      '</nav>' +
      '<button type="button" class="site-header__toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu" data-menu-toggle>' +
      '<img src="' + ASSETS + 'icon-menu.svg" width="24" height="24" alt=""></button>' +
      '</div>' +
      '<div class="mobile-menu" id="mobile-menu" aria-label="Main">' +
      mobileItem('home', 'Home', active) +
      mobileItem('product', 'Product', active) +
      '<button type="button" class="mobile-menu__item" aria-expanded="false" aria-controls="mobile-solutions" data-sub-toggle>Solutions<img src="' + ASSETS + 'icon-menu-chevron-down.svg" width="16" height="16" alt=""></button>' +
      '<div class="mobile-menu__sub" id="mobile-solutions">' +
      '<a class="mobile-menu__subitem" href="' + LINKS.staffing + '">Staffing &amp; RPO</a>' +
      '<a class="mobile-menu__subitem" href="' + LINKS.employers + '">Employers</a></div>' +
      mobileItem('pricing', 'Pricing', active) +
      mobileItem('trust', 'Trust', active) +
      '<a class="mobile-menu__item" href="' + SIGN_UP_URL + '">Sign up</a>' +
      '<div class="mobile-menu__actions"><a class="btn btn--primary btn--lg btn--block" href="' + LINKS.demo + '">Spark a role</a></div>' +
      '</div>'
    );
  }

  function mobileItem(key, label, active) {
    var current = active === key ? ' aria-current="page"' : '';
    return '<a class="mobile-menu__item" href="' + LINKS[key] + '"' + current + '>' + label + '</a>';
  }

  function footerHtml() {
    return (
      '<div class="container">' +
      '<div class="site-footer__top">' +
      '<div class="site-footer__brand"><a href="' + LINKS.home + '" aria-label="SparXs home"><img src="' + ASSETS + 'logo-wordmark-l.svg" width="111.818" height="30" alt="SparXs"></a>' +
      '<p>Recruitment work, handled from post to hire. Your team stays in control of every decision.</p></div>' +
      '<div class="site-footer__cols">' +
      col('Product', [['Product overview', LINKS.product], ['Pricing', LINKS.pricing]]) +
      col('Solutions', [['Employers', LINKS.employers], ['Staffing &amp; RPO', LINKS.staffing]]) +
      col('Resources', [['Trust &amp; Compliance', LINKS.trust]]) +
      col('Legal', [['Privacy Policy', LINKS.privacy], ['Terms of Service', LINKS.terms], ['Candidate Privacy', LINKS.candidatePrivacy]]) +
      '</div></div>' +
      '<div class="site-footer__bottom">' +
      '<p class="site-footer__endorse"><img src="' + ASSETS + 'logo-relay-x.svg" width="14" height="16.8" alt=""><span><strong>SparXs</strong> by Recruitment Smart</span></p>' +
      '<p class="site-footer__tag">Hiring starts at the shortlist.</p>' +
      '</div></div>'
    );
  }

  function col(title, links) {
    return (
      '<nav class="site-footer__col" aria-label="' + title.replace('&amp;', 'and') + '"><h2>' + title.toUpperCase() + '</h2>' +
      links.map(function (l) { return '<a href="' + l[1] + '">' + l[0] + '</a>'; }).join('') +
      '</nav>'
    );
  }

  function initHeader(header) {
    header.classList.add('site-header');
    header.innerHTML = headerHtml(header.getAttribute('data-active') || '');

    var trigger = header.querySelector('[data-dropdown-trigger]');
    var menu = header.querySelector('#solutions-menu');
    function setDropdown(open) {
      trigger.setAttribute('aria-expanded', String(open));
      menu.setAttribute('data-open', String(open));
    }
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      setDropdown(trigger.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) setDropdown(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') { setDropdown(false); trigger.focus(); }
    });

    var toggle = header.querySelector('[data-menu-toggle]');
    var mobile = header.querySelector('#mobile-menu');
    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.querySelector('img').src = ASSETS + (open ? 'icon-close.svg' : 'icon-menu.svg');
      mobile.setAttribute('data-open', String(open));
      document.body.classList.toggle('menu-open', open);
    }
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1200) setMenu(false); });
    var sub = header.querySelector('[data-sub-toggle]');
    sub.addEventListener('click', function () {
      var open = sub.getAttribute('aria-expanded') !== 'true';
      sub.setAttribute('aria-expanded', String(open));
      header.querySelector('#mobile-solutions').setAttribute('data-open', String(open));
    });
  }

  function initAccordions() {
    document.querySelectorAll('[data-accordion]').forEach(function (acc) {
      var single = acc.getAttribute('data-accordion') !== 'multi';
      acc.querySelectorAll('[data-accordion-trigger]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = btn.closest('[data-accordion-item]');
          var open = btn.getAttribute('aria-expanded') !== 'true';
          if (single && open) {
            acc.querySelectorAll('[data-accordion-item]').forEach(function (other) {
              if (other !== item) setItem(other, false);
            });
          }
          setItem(item, open);
        });
      });
    });
    function setItem(item, open) {
      var btn = item.querySelector('[data-accordion-trigger]');
      var panel = item.querySelector('[data-accordion-panel]');
      btn.setAttribute('aria-expanded', String(open));
      item.setAttribute('data-open', String(open));
      if (panel) panel.hidden = !open;
    }
  }

  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (group) {
      var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
      function select(tab) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        group.dispatchEvent(new CustomEvent('tabchange', { detail: { tab: tab } }));
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { select(tab); });
        tab.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (next) { e.preventDefault(); next.focus(); select(next); }
        });
      });
    });
  }

  var lastFocus = null;
  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    document.querySelectorAll('.modal[data-open="true"]').forEach(function (m) { m.setAttribute('data-open', 'false'); });
    lastFocus = lastFocus || document.activeElement;
    modal.setAttribute('data-open', 'true');
    modal.removeAttribute('aria-hidden');
    document.body.classList.add('modal-open');
    var focusable = modal.querySelector('input, select, textarea, button:not([data-modal-close]), a[href]') || modal.querySelector('[data-modal-close]');
    if (focusable) setTimeout(function () { focusable.focus(); }, 50);
  }
  function closeModal(modal) {
    modal.setAttribute('data-open', 'false');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) { lastFocus.focus(); lastFocus = null; }
  }
  window.SPARXS.openModal = openModal;
  window.SPARXS.closeModal = function (id) { var m = document.getElementById(id); if (m) closeModal(m); };

  function initModals() {
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-modal-open]');
      if (opener) { e.preventDefault(); openModal(opener.getAttribute('data-modal-open')); return; }
      var closer = e.target.closest('[data-modal-close]');
      if (closer) { closeModal(closer.closest('.modal')); return; }
      if (e.target.classList && e.target.classList.contains('modal')) closeModal(e.target);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = document.querySelector('.modal[data-open="true"]');
      if (open) closeModal(open);
    });
  }


  /* ---------- Scroll reveal ----------
     Each top-level block in <main> is split into its content blocks (heading, text,
     cards, visuals). Blocks fade up in turn as they scroll into view. */
  var REVEAL_SKIP = '.modal, script, style, template, [hidden], [aria-hidden="true"]';
  var VISUAL_HINT = /(visual|window|image|img|art|media|map|illus|graphic|screen|still|diagram)/i;

  function revealCandidates(el, depth, out) {
    var kids = Array.prototype.filter.call(el.children, function (c) {
      if (c.matches(REVEAL_SKIP)) return false;
      var cs = getComputedStyle(c);
      return cs.display !== 'none' && cs.position !== 'absolute' && cs.position !== 'fixed';
    });
    kids.forEach(function (c) {
      var cs = getComputedStyle(c);
      var childCount = Array.prototype.filter.call(c.children, function (g) { return !g.matches(REVEAL_SKIP); }).length;
      var isRowOfCards = childCount >= 3 && (cs.display === 'grid' || (cs.display === 'flex' && cs.flexDirection.indexOf('row') === 0));
      var isWrapper = childCount >= 1 && kids.length === 1;
      var isTall = childCount >= 2 && c.offsetHeight > window.innerHeight * 1.5;
      var hasModal = !!c.querySelector('.modal');
      var isSticky = cs.position === 'sticky';
      if (depth < 4 && !isSticky && (isWrapper || isRowOfCards || isTall || hasModal)) {
        revealCandidates(c, depth + 1, out);
      } else if (!c.querySelector('.modal')) {
        out.push(c);
      }
    });
    return out;
  }

  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    var main = document.getElementById('main');
    if (!main) return;

    var blocks = Array.prototype.filter.call(main.children, function (c) { return !c.matches(REVEAL_SKIP); });
    // Items that come into view together reveal in reading order: top to bottom, then left to right.
    var io = new IntersectionObserver(function (entries) {
      var shown = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      shown.sort(function (x, y) {
        var a = x.getBoundingClientRect(), b = y.getBoundingClientRect();
        return Math.abs(a.top - b.top) > 8 ? a.top - b.top : a.left - b.left;
      });
      shown.forEach(function (el, i) {
        io.unobserve(el);
        var delay = Math.min(i * 80, 480);
        el.style.setProperty('--reveal-delay', delay + 'ms');
        el.classList.add('is-revealed');
        setTimeout(function () {
          el.removeAttribute('data-reveal');
          el.classList.remove('is-revealed');
          el.style.removeProperty('--reveal-delay');
        }, delay + 800);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    blocks.forEach(function (block) {
      revealCandidates(block, 0, []).forEach(function (item) {
        item.setAttribute('data-reveal', VISUAL_HINT.test(item.className) ? 'scale' : 'up');
        io.observe(item);
      });
    });
    document.documentElement.classList.add('reveal-on');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('[data-site-header]');
    if (header) initHeader(header);
    var footer = document.querySelector('[data-site-footer]');
    if (footer) { footer.classList.add('site-footer'); footer.innerHTML = footerHtml(); }
    initAccordions();
    initTabs();
    initModals();
    initReveal();
  });
})();
