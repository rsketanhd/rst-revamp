/* SparXs website: Book a Demo page behaviour.
   - Four stages: mouse over or tap a stage to highlight it (Figma 834:5296).
   - Demo form: required + email validation with inline errors, then the "Demo booked" popup (Figma 855:5338).
   - Header "Spark a role" / final CTA scroll to the form on this page (Figma SCROLL_TO 822:5184). */
(function () {
  'use strict';

  function initStages() {
    var list = document.querySelector('[data-stages]');
    if (!list) return;
    var stages = Array.prototype.slice.call(list.querySelectorAll('.demo-stage'));
    function select(stage) {
      stages.forEach(function (s) { s.setAttribute('aria-pressed', s === stage ? 'true' : 'false'); });
    }
    stages.forEach(function (stage) {
      stage.addEventListener('click', function () { select(stage); });
      stage.addEventListener('mouseenter', function () { select(stage); });
      stage.addEventListener('focus', function () { select(stage); });
    });
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var MESSAGES = {
    fullName: 'Please enter your full name.',
    companyName: 'Please enter your company name.',
    companyEmail: 'Please enter your company email.',
    jobTitle: 'Please enter your job title.'
  };

  function fieldError(input) {
    var value = input.value.trim();
    if (input.required && !value) return MESSAGES[input.name] || 'This field is required.';
    if (input.type === 'email' && value && !EMAIL_RE.test(value)) return 'Please enter a valid email address.';
    return '';
  }

  function showError(input, message) {
    var error = document.getElementById(input.getAttribute('aria-describedby'));
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (error) { error.textContent = message; error.hidden = false; }
    } else {
      input.removeAttribute('aria-invalid');
      if (error) { error.textContent = ''; error.hidden = true; }
    }
  }

  function initForm() {
    var form = document.getElementById('demo-form');
    if (!form) return;
    var inputs = Array.prototype.slice.call(form.querySelectorAll('.demo-input[required]'));

    inputs.forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) showError(input, fieldError(input)); });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') showError(input, fieldError(input));
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      inputs.forEach(function (input) {
        var message = fieldError(input);
        showError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      form.reset();
      if (window.SPARXS && window.SPARXS.openModal) window.SPARXS.openModal('demo-booked');
    });
  }

  function scrollToForm(e) {
    var hero = document.getElementById('book-demo');
    if (!hero) return;
    e.preventDefault();
    var openToggle = document.querySelector('[data-menu-toggle][aria-expanded="true"]');
    if (openToggle) openToggle.click(); // close the mobile menu first
    hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = document.getElementById('demo-name');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
  }

  function initScrollLinks() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (link.hasAttribute('data-scroll-to-form') || href === 'book-a-demo.html' || href === './book-a-demo.html') scrollToForm(e);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initStages();
    initForm();
    initScrollLinks();
  });
})();
