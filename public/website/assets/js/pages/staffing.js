/* Staffing & RPO page: the "Book a Demo" form does not post anywhere.
   It checks the required fields, then opens the "Demo booked" popup (Figma 855:5338). */
(function () {
  'use strict';
  var form = document.getElementById('st-demo-form');
  if (!form) return;
  var error = form.querySelector('.st-form__error');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function check(input) {
    var v = input.value.trim();
    var ok = v !== '' && (input.type !== 'email' || EMAIL.test(v));
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input[required]'));
    var bad = inputs.filter(function (i) { return !check(i); });
    if (bad.length) {
      var emailBad = bad.length === 1 && bad[0].type === 'email' && bad[0].value.trim() !== '';
      error.textContent = emailBad ? 'Enter a valid company email.' : 'Fill in all fields to book your demo.';
      error.hidden = false;
      bad[0].focus();
      return;
    }
    error.hidden = true;
    form.reset();
    inputs.forEach(function (i) { i.removeAttribute('aria-invalid'); });
    if (window.SPARXS && window.SPARXS.openModal) window.SPARXS.openModal('st-demo-booked');
  });

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });
})();
