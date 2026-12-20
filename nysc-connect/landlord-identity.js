(() => {
  'use strict';
  // Frontend prototype: all document files remain in this page's memory. Do not persist sensitive files.
  const form = document.getElementById('lvVerificationForm');
  const idInput = document.getElementById('lvIdFile');
  const selfieInput = document.getElementById('lvSelfieFile');
  const idDrop = document.getElementById('lvIdDrop');
  const selfieDrop = document.getElementById('lvSelfieDrop');
  const idError = document.getElementById('lvIdError');
  const selfieError = document.getElementById('lvSelfieError');
  const matchError = document.getElementById('lvMatchError');
  const match = document.getElementById('lvMatch');
  const selfiePreview = document.getElementById('lvSelfiePreview');
  const dialog = document.getElementById('lvDialog');
  const selfieOverlay = document.getElementById('lvSelfieOverlay');
  const selfieFrame = document.getElementById('lvSelfieFrame');
  const openCameraButton = document.getElementById('lvOpenCamera');
  function closeCameraStep() {
    selfieOverlay.hidden = true;
    document.body.style.overflow = '';
    // Unloading the frame stops its camera stream and clears its in-memory preview.
    selfieFrame.removeAttribute('src');
    openCameraButton.focus();
  }
  openCameraButton.addEventListener('click', () => {
    selfieOverlay.hidden = false;
    selfieFrame.src = 'landlord-selfie.html';
    document.body.style.overflow = 'hidden';
    selfieFrame.addEventListener('load', () => selfieFrame.focus(), {once: true});
  });
  window.addEventListener('message', event => {
    if (event.origin !== window.location.origin || event.source !== selfieFrame.contentWindow) return;
    const data = event.data;
    if (!data || data.source !== 'nysc-landlord-selfie') return;
    if (data.action === 'close') { closeCameraStep(); return; }
    if (data.action !== 'attach' || !(data.photo instanceof File)) return;
    const validation = describe(data.photo, 'selfie');
    if (validation) {
      selfieError.textContent = validation;
      closeCameraStep();
      return;
    }
    setInputFile(selfieInput, data.photo);
    selfieInput.dispatchEvent(new Event('change', {bubbles:true}));
    closeCameraStep();
  });
  let previewURL = '';
  const defaultCameraMarkup = selfiePreview.innerHTML;
  const permittedId = new Set(['image/jpeg','image/png','application/pdf']);
  const permittedSelfie = new Set(['image/jpeg','image/png']);
  const maxIdBytes = 10 * 1024 * 1024;
  const maxSelfieBytes = 5 * 1024 * 1024;

  function isAllowed(file, types, extensions) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    // Validate both extension and MIME where provided.
    return extensions.has(ext) && (!file.type || types.has(file.type));
  }
  function describe(file, kind) {
    if (!file) return '';
    const isId = kind === 'id';
    const allowed = isId ? permittedId : permittedSelfie;
    const extensions = isId ? new Set(['jpg','jpeg','png','pdf']) : new Set(['jpg','jpeg','png']);
    const limit = isId ? maxIdBytes : maxSelfieBytes;
    if (!isAllowed(file,allowed,extensions)) return isId ? 'Choose a JPG, PNG or PDF file.' : 'Choose a JPG or PNG selfie.';
    if (file.size > limit) return `File must be no larger than ${isId ? '10MB' : '5MB'}.`;
    if (!file.size) return 'Choose a non-empty file.';
    return '';
  }
  function releasePreview() {
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = '';
  }
  function updateRequirements() {
    for (const [element,valid] of [
      [document.getElementById('lvReqId'), Boolean(idInput.files?.[0] && !describe(idInput.files[0], 'id'))],
      [document.getElementById('lvReqSelfie'), Boolean(selfieInput.files?.[0] && !describe(selfieInput.files[0], 'selfie'))]
    ]) {
      element.classList.toggle('is-complete', valid);
      element.querySelector('.lv-req-symbol').textContent = valid ? '✓' : '○';
    }
  }
  function handleFile(kind, file) {
    const input = kind === 'id' ? idInput : selfieInput;
    const error = kind === 'id' ? idError : selfieError;
    const name = document.getElementById(kind === 'id' ? 'lvIdName' : 'lvSelfieName');
    if (!file) return;
    const problem = describe(file, kind);
    if (problem) {
      error.textContent = problem;
      input.value = '';
      name.textContent = '';
      if (kind === 'selfie') {releasePreview();selfiePreview.innerHTML = defaultCameraMarkup;}
      updateRequirements();
      return;
    }
    error.textContent = '';
    name.textContent = file.name;
    if (kind === 'selfie') {
      releasePreview();
      previewURL = URL.createObjectURL(file);
      const image = document.createElement('img');
      image.src = previewURL;
      image.alt = 'Preview of selected selfie';
      selfiePreview.replaceChildren(image);
      document.getElementById('lvSelfieBtnLabel').textContent = 'Change Selfie';
    }
    updateRequirements();
  }
  function setInputFile(input, file) {
    if (typeof DataTransfer !== 'undefined') {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
    }
  }
  for (const [drop,input,kind] of [[idDrop,idInput,'id'],[selfieDrop,selfieInput,'selfie']]) {
    drop.addEventListener('click', () => input.click());
    drop.addEventListener('keydown', e => {if(e.key === 'Enter' || e.key === ' '){e.preventDefault();input.click();}});
    drop.addEventListener('dragover',e => {e.preventDefault();drop.classList.add('is-dragover');});
    drop.addEventListener('dragleave',() => drop.classList.remove('is-dragover'));
    drop.addEventListener('drop', e => {
      e.preventDefault();drop.classList.remove('is-dragover');
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      setInputFile(input,file);
      handleFile(kind,file);
    });
    input.addEventListener('change', () => handleFile(kind,input.files?.[0]));
  }
  match.addEventListener('change',() => {matchError.textContent = '';});
  window.addEventListener('pagehide',releasePreview);

  function openDialog(title,message) {
    document.getElementById('lvDialogTitle').textContent = title;
    document.getElementById('lvDialogMessage').textContent = message;
    if (!dialog.open) dialog.showModal();
  }
  document.getElementById('lvDialogClose').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click', e => {if(e.target === dialog) dialog.close();});
  document.getElementById('lvSupport').addEventListener('click',() => { window.location.href = 'landlord-support.html'; });
  document.getElementById('lvNotifications').addEventListener('click',() => openDialog('Notifications','No notifications to display.'));
  document.getElementById('lvSettings').addEventListener('click',() => openDialog('Settings','Review your details in Create Profile to make changes.'));
  document.getElementById('lvAccount').addEventListener('click',() => openDialog('Account','Complete your identity verification information to continue.'));
  document.querySelectorAll('[data-lv-info]').forEach(link => link.addEventListener('click',e => {e.preventDefault();openDialog('NYSC Connect','Unable to open this page. Please use the available navigation links.');}));
  const back = document.getElementById('lvBack');
  back.addEventListener('click',e => {
    try {
      if (document.referrer && new URL(document.referrer).pathname.endsWith('/landlord-profile.html')) {
        e.preventDefault();history.back();
      }
    } catch (_) {}
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    idError.textContent = '';
    selfieError.textContent = '';
    matchError.textContent = '';
    const idFile = idInput.files?.[0];
    const selfieFile = selfieInput.files?.[0];
    const idProblem = !idFile ? 'Please choose a valid government-issued ID.' : describe(idFile,'id');
    const selfieProblem = !selfieFile ? 'Please upload a clear selfie.' : describe(selfieFile,'selfie');
    if (idProblem) idError.textContent = idProblem;
    if (selfieProblem) selfieError.textContent = selfieProblem;
    if (!match.checked) matchError.textContent = 'Confirm your profile information matches the ID before continuing.';
    updateRequirements();
    if (idProblem) {idDrop.focus();return;}
    if (selfieProblem) {selfieDrop.focus();return;}
    if (!match.checked) {match.focus();return;}
    // Save only non-sensitive, session-scoped UI completion flags. No photo,
    // document, identification number, upload or verification approval is recorded.
    sessionStorage.setItem('nyscLandlordVerificationUI', JSON.stringify({
      idSelected: true,
      selfieSelected: true,
      matchConfirmed: true
    }));
    window.location.href = 'landlord-verification-dashboard.html';
  });
  updateRequirements();
})();
