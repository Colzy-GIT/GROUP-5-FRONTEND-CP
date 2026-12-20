(() => {
  'use strict';
  const form = document.getElementById('landlordForgotForm');
  const contact = document.getElementById('recoveryContact');
  const error = document.getElementById('contactError');
  const status = document.getElementById('recoveryStatus');
  const emailBtn = document.getElementById('methodEmail');
  const smsBtn = document.getElementById('methodSms');
  const marker = document.querySelector('.lf-input-mark');
  let deliveryMethod = 'email';

  const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  // Accept common Nigerian numbers and international format. Server-side validation is still required.
  const isValidPhone = value => {
    const normalised = value.replace(/[\s().-]/g, '');
    return /^\+?[0-9]{10,15}$/.test(normalised);
  };

  function clearFeedback() {
    contact.removeAttribute('aria-invalid');
    error.textContent = '';
    status.textContent = '';
  }

  function setMethod(method) {
    deliveryMethod = method;
    const emailSelected = method === 'email';
    emailBtn.classList.toggle('is-selected', emailSelected);
    smsBtn.classList.toggle('is-selected', !emailSelected);
    emailBtn.setAttribute('aria-pressed', String(emailSelected));
    smsBtn.setAttribute('aria-pressed', String(!emailSelected));
    contact.type = emailSelected ? 'email' : 'tel';
    contact.inputMode = emailSelected ? 'email' : 'tel';
    contact.autocomplete = emailSelected ? 'email' : 'tel';
    contact.placeholder = emailSelected ? 'e.g. landlord@example.com' : 'e.g. +234 801 234 5678';
    marker.textContent = emailSelected ? '@' : '☎';
    contact.value = '';
    clearFeedback();
    contact.focus();
  }

  emailBtn.addEventListener('click', () => setMethod('email'));
  smsBtn.addEventListener('click', () => setMethod('sms'));
  contact.addEventListener('input', clearFeedback);

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = contact.value.trim();
    const valid = deliveryMethod === 'email' ? isValidEmail(value) : isValidPhone(value);
    if (!valid) {
      contact.setAttribute('aria-invalid', 'true');
      error.textContent = deliveryMethod === 'email' ? 'Enter a valid email address.' : 'Enter a valid phone number, including country code if applicable.';
      contact.focus();
      status.textContent = '';
      return;
    }
    clearFeedback();
    // Frontend-only. Never claim a code has been sent without confirmation from a backend service.
    // This is intentionally not connected to the signup verification flow, which is a different process.
    status.textContent = 'Your contact details have a valid format. Please review them before continuing.';
  });
})();
