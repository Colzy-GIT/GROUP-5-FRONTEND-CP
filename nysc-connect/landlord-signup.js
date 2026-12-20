(() => {
  'use strict';
  const form = document.getElementById('landlordSignupForm');
  const fullName = document.getElementById('landlordFullName');
  const email = document.getElementById('landlordEmail');
  const phone = document.getElementById('landlordPhone');
  const password = document.getElementById('landlordPassword');
  const confirm = document.getElementById('landlordConfirm');
  const terms = document.getElementById('agreeTerms');
  const result = document.getElementById('signupResult');
  const dialog = document.getElementById('signupInfoDialog');

  const rules = [
    ['passLength', p => p.length >= 8],
    ['passCase', p => /[a-z]/.test(p) && /[A-Z]/.test(p)],
    ['passNumber', p => /\d/.test(p)],
    ['passSpecial', p => /[^A-Za-z0-9\s]/.test(p)]
  ];

  function showError(field, id, message) {
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    document.getElementById(id).textContent = message;
    return !message;
  }
  function updateRules() {
    const value = password.value;
    for (const [id, match] of rules) document.getElementById(id).classList.toggle('met', match(value));
  }
  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
  function validate() {
    const name = fullName.value.trim();
    const mail = email.value.trim();
    const number = phone.value.trim().replace(/[\s()-]/g, '');
    let firstInvalid = null;
    function check(field, id, message) {
      if (!showError(field, id, message) && !firstInvalid) firstInvalid = field;
    }
    check(fullName, 'nameError', name.length < 3 ? 'Please enter your full name (at least 3 characters).' : '');
    check(email, 'emailError', !validEmail(mail) ? 'Please enter a valid email address.' : '');
    check(phone, 'phoneError', !/^\+?\d{10,15}$/.test(number) ? 'Please enter a valid phone number (10 to 15 digits).' : '');
    check(password, 'passwordError', !rules.every(([, match]) => match(password.value)) ? 'Please meet all password requirements.' : '');
    check(confirm, 'confirmError', confirm.value !== password.value || !confirm.value ? 'Both passwords must match.' : '');
    document.getElementById('termsError').textContent = terms.checked ? '' : 'Please agree to the terms to continue.';
    if (!terms.checked && !firstInvalid) firstInvalid = terms;
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }
  password.addEventListener('input', updateRules);
  updateRules();
  for (const [field, id] of [[fullName, 'nameError'], [email, 'emailError'], [phone, 'phoneError'], [password, 'passwordError'], [confirm, 'confirmError']]) {
    field.addEventListener('input', () => {
      showError(field, id, '');
      result.hidden = true;
    });
  }
  terms.addEventListener('change', () => { document.getElementById('termsError').textContent = ''; });
  document.querySelectorAll('[data-password-target]').forEach(button => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.passwordTarget);
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(visible));
      button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    result.hidden = true;
    if (!validate()) return;
    // Frontend prototype: store only non-sensitive contact details for the next screen.
    // Passwords must never be saved in local or session storage.
    try {
      sessionStorage.setItem('nyscLandlordPendingContact', JSON.stringify({
        fullName: fullName.value.trim(), email: email.value.trim(), phone: phone.value.trim()
      }));
    } catch (_) { /* The verification page can still render without session storage. */ }
    try { localStorage.setItem('nyscLandlordDisplayName', fullName.value.trim()); } catch (_) {}
    window.location.href = 'landlord-verify.html';
  });

  const showDialog = (title, message) => {
    document.getElementById('signupDialogHeading').textContent = title;
    document.getElementById('signupDialogMessage').textContent = message;
    dialog.showModal();
  };
  document.querySelectorAll('[data-policy]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const title = link.dataset.policy === 'privacy' ? 'Privacy policy' : 'Terms and Conditions';
    showDialog(title, 'Unable to open this document. Please try again later.');
  }));
  document.getElementById('signupDialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
