/* Employers page: the Book a Demo form does not post anywhere.
   It checks the required fields, then opens the "Demo booked" popup (Figma 855:5338). */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('employers-demo-form');
    if (!form) return;
    var error = form.querySelector('.emp-form__error');
    var inputs = Array.prototype.slice.call(form.querySelectorAll('input'));

    function isValid(input) {
      return input.value.trim() !== '' && input.checkValidity();
    }

    inputs.forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true' && isValid(input)) input.removeAttribute('aria-invalid');
        if (inputs.every(isValid)) error.hidden = true;
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      inputs.forEach(function (input) {
        var ok = isValid(input);
        if (ok) input.removeAttribute('aria-invalid');
        else { input.setAttribute('aria-invalid', 'true'); if (!firstBad) firstBad = input; }
      });
      if (firstBad) {
        error.hidden = false;
        firstBad.focus();
        return;
      }
      error.hidden = true;
      form.reset();
      window.SPARXS.openModal('demo-booked');
    });
  });
})();
