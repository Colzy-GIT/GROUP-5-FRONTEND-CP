(() => {
  'use strict';
  const form = document.getElementById('landlordLoginForm');
  const email = document.getElementById('landlordLoginEmail');
  const password = document.getElementById('landlordLoginPassword');
  const emailError = document.getElementById('loginEmailError');
  const passwordError = document.getElementById('loginPasswordError');
  const dialog = document.getElementById('landlordLoginDialog');
  const dialogTitle = document.getElementById('loginDialogTitle');
  const dialogText = document.getElementById('loginDialogText');
  const dialogButton = document.getElementById('loginDialogClose');
  let previewDestination = null;

  function showDialog(title, message, destination = null) {
    previewDestination = destination;
    dialogButton.textContent = destination ? 'Continue to Create Profile' : 'Got it';
    dialogTitle.textContent = title;
    dialogText.textContent = message;
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }
  function markInvalid(input, error, message) {
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    error.textContent = message;
    return !message;
  }
  email.addEventListener('input', () => markInvalid(email, emailError, ''));
  password.addEventListener('input', () => markInvalid(password, passwordError, ''));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const emailValid = markInvalid(email, emailError, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter a valid email address.');
    const passwordValid = markInvalid(password, passwordError, password.value.length ? '' : 'Enter your password.');
    if (!emailValid || !passwordValid) {
      (emailValid ? password : email).focus();
      return;
    }
    // Frontend-only. Never authenticate with made-up credentials or persist passwords.
    // Backend integration will replace this preview with a secure HTTPS authentication request.
    showDialog('Continue to Profile Setup', 'You can continue to complete your landlord profile.', 'landlord-profile.html');
  });

  document.getElementById('toggleLoginPassword').addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    const toggle = document.getElementById('toggleLoginPassword');
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  });
  document.getElementById('googleLogin').addEventListener('click', () => showDialog('Continue with Google', 'Please use your email address and password to continue.'));
  document.querySelectorAll('[data-login-info]').forEach(link => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showDialog('Landlord Portal', 'Unable to open this page. Please use the available navigation links.');
    });
  });
  dialogButton.addEventListener('click', () => { if (previewDestination) window.location.href = previewDestination; else dialog.close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
