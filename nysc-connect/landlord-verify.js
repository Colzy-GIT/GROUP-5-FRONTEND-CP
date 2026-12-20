(() => {
  'use strict';
  // Frontend-only OTP flow. Any six digits may continue until real backend verification replaces this logic.
  // IMPORTANT: Do not use this validation in production.
  const CONTACT_KEY = 'nyscLandlordPendingContact';
  const otpInputs = [...document.querySelectorAll('#otpBoxes input')];
  const form = document.getElementById('landlordVerifyForm');
  const status = document.getElementById('verifyStatus');
  const resend = document.getElementById('resendButton');
  const resendTime = document.getElementById('resendTime');
  const smsSwitch = document.getElementById('smsSwitch');
  const dialog = document.getElementById('verifyDialog');
  const dialogTitle = document.getElementById('verifyDialogTitle');
  const dialogDescription = document.getElementById('verifyDialogDescription');
  const dialogField = document.getElementById('verifyEditField');
  const editInput = document.getElementById('verifyEditInput');
  const editLabel = document.getElementById('verifyEditLabel');
  const editError = document.getElementById('verifyEditError');
  const confirmButton = document.getElementById('verifyDialogConfirm');
  const cancelButton = document.getElementById('verifyDialogCancel');
  let contact = {};
  try { contact = JSON.parse(sessionStorage.getItem(CONTACT_KEY)) || {}; } catch (_) { contact = {}; }
  let delivery = 'email';
  let editing = null;
  let secondsLeft = 45;

  function maskEmail(value) {
    if (!value || !value.includes('@')) return 'd***e@example.com';
    const [name, domain] = value.split('@');
    const displayName = name.length <= 1 ? `${name[0]}***` : `${name[0]}***${name.slice(-1)}`;
    return `${displayName}@${domain}`;
  }
  function maskPhone(value) {
    const digits = String(value || '').replace(/\D/g,'');
    if (digits.length < 10) return '+234 801 *** 4567';
    const local = digits.startsWith('234') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
    return `+234 ${local.slice(0,3)} *** ${local.slice(-4)}`;
  }
  function saveContact() { try { sessionStorage.setItem(CONTACT_KEY, JSON.stringify(contact)); } catch (_) {} }
  function updateContactText() {
    document.getElementById('maskedEmail').textContent = maskEmail(contact.email);
    document.getElementById('maskedPhone').textContent = maskPhone(contact.phone);
  }
  updateContactText();

  function showStatus(message, success=false) {
    status.textContent = message;
    status.classList.toggle('is-success', success);
  }
  function focusFirstEmpty() {
    const next = otpInputs.find(input => !input.value);
    (next || otpInputs.at(-1)).focus();
  }
  function setDigits(value, start=0) {
    const digits = String(value).replace(/\D/g,'').slice(0, otpInputs.length - start);
    [...digits].forEach((digit,index) => { otpInputs[start+index].value = digit; });
    if (digits) otpInputs[Math.min(start + digits.length, otpInputs.length - 1)].focus();
    showStatus('');
  }
  otpInputs.forEach((input,index) => {
    input.addEventListener('input', () => {
      const digits = input.value.replace(/\D/g,'');
      input.value = digits.slice(0,1);
      if (digits.length > 1) setDigits(digits, index);
      else if (digits && index < otpInputs.length - 1) otpInputs[index + 1].focus();
      input.classList.remove('is-invalid');
      showStatus('');
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Backspace' && !input.value && index > 0) { otpInputs[index - 1].value=''; otpInputs[index - 1].focus(); }
      if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); otpInputs[index-1].focus(); }
      if (event.key === 'ArrowRight' && index < 5) { event.preventDefault(); otpInputs[index+1].focus(); }
    });
    input.addEventListener('paste', event => {
      const pasted = event.clipboardData?.getData('text') || '';
      if (!pasted) return;
      event.preventDefault();
      setDigits(pasted, index);
    });
  });

  function openInfo(title,message) {
    editing=null;
    dialogTitle.textContent=title;
    dialogDescription.textContent=message;
    dialogField.hidden=true;
    confirmButton.hidden=true;
    cancelButton.textContent='Got it';
    dialog.showModal();
  }
  function openEdit(type) {
    editing=type;
    dialogTitle.textContent=type === 'email' ? 'Edit email address' : 'Edit phone number';
    dialogDescription.textContent=`Update your ${type} address or number.`;
    dialogField.hidden=false;
    editLabel.textContent=type === 'email' ? 'Email address' : 'Phone number';
    editInput.type=type === 'email' ? 'email' : 'tel';
    editInput.value=contact[type] || '';
    editError.textContent='';
    confirmButton.hidden=false;
    cancelButton.textContent='Cancel';
    dialog.showModal();
    editInput.focus();
  }
  document.querySelectorAll('[data-edit]').forEach(button => button.addEventListener('click',() => openEdit(button.dataset.edit)));
  document.getElementById('verifyDialogForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!editing) { dialog.close(); return; }
    const value=editInput.value.trim();
    if (editing === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { editError.textContent='Enter a valid email address.'; return; }
    if (editing === 'phone' && !/^\+?[\d\s()-]{10,20}$/.test(value)) { editError.textContent='Enter a valid phone number.'; return; }
    contact[editing]=value;
    saveContact();
    updateContactText();
    dialog.close();
    showStatus('Contact details updated.',true);
  });
  cancelButton.addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
  document.getElementById('helpButton').addEventListener('click',() => openInfo('Help & Support','Enter a six-digit code and select Verify & Continue. You can edit your contact details above.'));
  document.querySelectorAll('[data-info]').forEach(button => button.addEventListener('click',event => {
    event.preventDefault();
    openInfo('NYSC Connect', 'Unable to open this page. Please use the available navigation links.');
  }));

  function formatSeconds(seconds) { return `00:${String(seconds).padStart(2,'0')}`; }
  function updateCountdown() {
    resend.disabled=secondsLeft>0;
    resend.innerHTML=secondsLeft>0 ? `Resend in <span id="resendTime">${formatSeconds(secondsLeft)}</span>` : 'Resend code';
  }
  updateCountdown();
  setInterval(() => { if (secondsLeft > 0) { secondsLeft--; updateCountdown(); } }, 1000);
  resend.addEventListener('click',() => {
    secondsLeft=45; updateCountdown();
    showStatus('Enter a six-digit code to continue.');
  });
  smsSwitch.addEventListener('click',() => {
    delivery=delivery === 'email' ? 'sms' : 'email';
    smsSwitch.querySelector('span').textContent=delivery === 'sms' ? 'Send via Email instead' : 'Send via SMS instead';
    secondsLeft=45; updateCountdown();
    showStatus(`${delivery === 'sms' ? 'SMS' : 'Email'} selected.`);
  });

  form.addEventListener('submit',event => {
    event.preventDefault();
    const code=otpInputs.map(input => input.value).join('');
    if (!/^\d{6}$/.test(code)) { showStatus('Enter all six digits to continue.'); focusFirstEmpty(); return; }
    otpInputs.forEach(input => input.classList.remove('is-invalid'));
    window.location.href = 'landlord-login.html';
  });
})();
