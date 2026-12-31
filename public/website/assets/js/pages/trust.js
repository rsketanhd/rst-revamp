/* Trust Center: request-access popup and demo form.
   Neither form posts anywhere: required fields are validated, then the matching
   Figma confirmation popup opens (Request access -> Thank you, Book a Demo -> Demo booked). */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function fieldLabel(input) {
    var label = input.form.querySelector('label[for="' + input.id + '"]');
    return label ? label.textContent.trim() : 'This field';
  }

  function setError(input, message) {
    var field = input.closest('.tr-field');
    var error = field && field.querySelector('.tr-field__error');
    if (!field || !error) return;
    if (!error.id) error.id = input.id + '-error';
    field.classList.toggle('is-invalid', !!message);
    error.textContent = message || '';
    error.hidden = !message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }

  function check(input) {
    var value = input.value.trim();
    if (input.required && !value) return fieldLabel(input) + ' is required.';
    if (input.type === 'email' && value && !EMAIL_RE.test(value)) return 'Enter a valid email address.';
    return '';
  }

  function validate(form) {
    var firstBad = null;
    form.querySelectorAll('input[required]').forEach(function (input) {
      var message = check(input);
      setError(input, message);
      if (message && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function reset(form) {
    form.reset();
    form.querySelectorAll('input[required]').forEach(function (input) { setError(input, ''); });
  }

  function wire(form, onValid) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validate(form)) onValid(form);
    });
    // Clear an error as soon as the field becomes valid
    form.addEventListener('input', function (e) {
      var input = e.target;
      if (input.matches('input[required]') && input.getAttribute('aria-invalid') === 'true' && !check(input)) setError(input, '');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var requestForm = document.getElementById('tr-request-form');
    var docInput = requestForm && requestForm.querySelector('input[name="document"]');

    // Document rows: "Request access" opens the request popup (Figma overlay 630:3219)
    document.querySelectorAll('[data-request-doc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('.tr-doc');
        var name = row && row.querySelector('.tr-doc__name');
        if (requestForm) reset(requestForm);
        if (docInput && name) docInput.value = name.textContent.trim();
        window.SPARXS.openModal('tr-request-modal');
      });
    });

    // Submit swaps to the Thank you popup (Figma 630:3255)
    wire(requestForm, function (form) {
      reset(form);
      window.SPARXS.openModal('tr-thanks-modal');
    });

    // Final CTA form opens the Demo booked popup (Figma 855:5338)
    wire(document.getElementById('tr-lead-form'), function (form) {
      reset(form);
      window.SPARXS.openModal('tr-booked-modal');
    });
  });
})();
