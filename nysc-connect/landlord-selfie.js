(() => {
  'use strict';
  // Preview only. The camera or selected image is kept in memory, never persisted or uploaded.
  const video = document.getElementById('lsVideo');
  const preview = document.getElementById('lsPreview');
  const guide = document.getElementById('lsFaceGuide');
  const status = document.getElementById('lsStatus');
  const liveBadge = document.getElementById('lsLiveBadge');
  const liveText = document.getElementById('lsLiveText');
  const shutter = document.getElementById('lsShutter');
  const retake = document.getElementById('lsRetake');
  const fileInput = document.getElementById('lsFile');
  const dialog = document.getElementById('lsDialog');
  const dialogTitle = document.getElementById('lsDialogTitle');
  const dialogText = document.getElementById('lsDialogText');
  const dialogOkay = document.getElementById('lsDialogOkay');
  const dialogCancel = document.getElementById('lsDialogCancel');

  let stream = null;
  let photoFile = null;
  let previewURL = '';
  let facingMode = 'user';
  let torchEnabled = false;
  let modalConfirm = null;
  const maxPhotoBytes = 5 * 1024 * 1024;

  function note(message, isError = false) {
    status.textContent = message;
    status.style.color = isError ? '#b42331' : '#64748b';
  }
  function updateControls() {
    const cameraRunning = Boolean(stream);
    liveBadge.classList.toggle('is-live', cameraRunning);
    liveText.textContent = cameraRunning ? 'LIVE CAM' : photoFile ? 'PHOTO READY' : 'CAMERA OFF';
    shutter.setAttribute('aria-label', photoFile ? 'Retake photo' : cameraRunning ? 'Capture photo' : 'Start camera');
    shutter.title = shutter.getAttribute('aria-label');
    retake.hidden = !photoFile;
  }
  function stopCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.pause();
    video.srcObject = null;
    video.hidden = true;
    torchEnabled = false;
    updateControls();
  }
  function discardPreview() {
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = '';
    photoFile = null;
    preview.removeAttribute('src');
    preview.hidden = true;
    guide.hidden = false;
    updateControls();
  }
  function setPhoto(file) {
    stopCamera();
    discardPreview();
    photoFile = file;
    previewURL = URL.createObjectURL(file);
    preview.src = previewURL;
    preview.hidden = false;
    guide.hidden = true;
    note('Photo ready. Choose Capture & Continue to return to identity verification.');
    updateControls();
  }
  function showDialog(title, message, confirmAction) {
    dialogTitle.textContent = title;
    dialogText.textContent = message;
    modalConfirm = typeof confirmAction === 'function' ? confirmAction : null;
    dialogCancel.hidden = !modalConfirm;
    dialogOkay.textContent = modalConfirm ? 'Exit without saving' : 'Understood';
    if (!dialog.open) dialog.showModal();
  }
  dialogCancel.addEventListener('click', () => { modalConfirm = null; dialog.close(); });
  dialogOkay.addEventListener('click', () => {
    const action = modalConfirm;
    modalConfirm = null;
    dialog.close();
    if (action) action();
  });
  dialog.addEventListener('close', () => { modalConfirm = null; });

  async function startCamera() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      note('Camera access requires a secure page. Open this project using VS Code Live Server on localhost, or upload a photo.', true);
      return;
    }
    stopCamera();
    discardPreview();
    note('Requesting permission to use your camera…');
    try {
      const requested = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: facingMode}, width: {ideal: 1280}, height: {ideal: 960}}});
      stream = requested;
      video.srcObject = stream;
      video.hidden = false;
      video.classList.toggle('is-mirrored', facingMode === 'user');
      await video.play();
      guide.hidden = true;
      note('Centre your face inside the guide, then choose the camera button or Capture & Continue.');
      updateControls();
    } catch (error) {
      stopCamera();
      const denied = error && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
      note(denied ? 'Camera permission was denied. Enable camera permission in your browser or upload a photo.' : 'This camera is unavailable. You can use Upload Photo instead.', true);
    }
  }
  async function captureCamera() {
    if (!stream || !video.videoWidth || !video.videoHeight) {
      note('Camera is not ready. Please start it or upload a photo.', true);
      return false;
    }
    const scale = Math.min(1, 1080 / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (facingMode === 'user') {ctx.translate(width, 0);ctx.scale(-1, 1);}
    ctx.drawImage(video, 0, 0, width, height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    canvas.width = 0; canvas.height = 0;
    if (!blob || !blob.size || blob.size > maxPhotoBytes) {
      note('The photo could not be prepared. Please try again or upload a JPG or PNG under 5 MB.', true);
      return false;
    }
    setPhoto(new File([blob], 'landlord-selfie.jpg', {type: 'image/jpeg', lastModified: Date.now()}));
    return true;
  }
  function transferToOverview() {
    if (!photoFile) { note('Please capture or upload a photo before continuing.', true); return; }
    if (window.parent !== window) {
      // Same-origin iframe on the Verify Identity page; no local or session storage.
      window.parent.postMessage({source: 'nysc-landlord-selfie', action: 'attach', photo: photoFile}, window.location.origin === 'null' || window.location.protocol === 'file:' ? '*' : window.location.origin);
    } else {
      showDialog('Photo ready', 'To attach this photo to your identity form, open Take Selfie from the Verify Identity page.');
    }
  }
  function returnToOverview() {
    stopCamera();
    discardPreview();
    if (window.parent !== window) {
      window.parent.postMessage({source: 'nysc-landlord-selfie', action: 'close'}, window.location.origin === 'null' || window.location.protocol === 'file:' ? '*' : window.location.origin);
    } else {
      window.location.href = 'landlord-identity.html';
    }
  }

  shutter.addEventListener('click', async () => {
    if (photoFile) { await startCamera(); return; }
    if (stream) await captureCamera(); else await startCamera();
  });
  retake.addEventListener('click', startCamera);
  document.getElementById('lsContinue').addEventListener('click', async () => {
    if (stream) { if (!await captureCamera()) return; }
    transferToOverview();
  });
  document.getElementById('lsUploadBtn').addEventListener('click', () => fileInput.click());
  document.getElementById('lsHelpUpload').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!['jpg', 'jpeg', 'png'].includes(extension) || !['image/jpeg','image/png'].includes(file.type) || !file.size || file.size > maxPhotoBytes) {
      note('Please select a valid JPG or PNG image no larger than 5 MB.', true);
      fileInput.value = '';
      return;
    }
    setPhoto(file);
    fileInput.value = '';
  });
  document.getElementById('lsFlip').addEventListener('click', async () => {
    facingMode = facingMode === 'user' ? 'environment' : 'user';
    if (stream || photoFile) await startCamera();
    else note(`${facingMode === 'user' ? 'Front' : 'Rear'} camera selected. Start the camera when ready.`);
  });
  document.getElementById('lsTorch').addEventListener('click', async () => {
    const track = stream?.getVideoTracks()?.[0];
    const capabilities = track && typeof track.getCapabilities === 'function' ? track.getCapabilities() : {};
    if (!track || !capabilities.torch) {
      note('Camera torch is not available on this device or camera. Use good natural lighting instead.');
      return;
    }
    try {
      torchEnabled = !torchEnabled;
      await track.applyConstraints({advanced: [{torch: torchEnabled}]});
      note(`Camera torch ${torchEnabled ? 'on' : 'off'}.`);
    } catch (_) {
      torchEnabled = false;
      note('This camera cannot switch its torch on. Please use natural lighting.', true);
    }
  });
  document.getElementById('lsBack').addEventListener('click', returnToOverview);
  document.getElementById('lsSaveExit').addEventListener('click', () => showDialog('Exit this step?', 'Your selected photo will be discarded when you exit.', returnToOverview));
  const supportText = 'If the camera is not working, check your browser permissions or choose Upload Photo instead.';
  for (const id of ['lsHelp', 'lsHelpSupport', 'lsFooterHelp']) document.getElementById(id).addEventListener('click', () => showDialog('Help & Support', supportText));
  window.addEventListener('keydown', e => {if (e.key === 'Escape' && !dialog.open && window.parent !== window) returnToOverview();});
  window.addEventListener('pagehide', () => {stopCamera();discardPreview();});
  updateControls();
})();
