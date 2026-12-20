(() => {
  'use strict';
  // This is a UI shell, not a live verification-status service. The backend must
  // provide status, listing/message counts, submitted evidence and decisions.
  const byId = id => document.getElementById(id);
  const pendingContact = (() => {
    try { return JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact') || '{}'); }
    catch (_) { return {}; }
  })();
  const localChecks = (() => {
    try { return JSON.parse(sessionStorage.getItem('nyscLandlordVerificationUI') || '{}'); }
    catch (_) { return {}; }
  })();
  const savedName=(()=>{try{return localStorage.getItem('nyscLandlordDisplayName')||'';}catch{return '';}})();
  const firstName = String(pendingContact.fullName||savedName).trim().split(/\s+/)[0];
  byId('vdGreeting').textContent = firstName ? `Welcome back, ${firstName}.` : 'Welcome back.';
  function refreshConfirmedListings(){
    try {
      const records=JSON.parse(localStorage.getItem('nyscLandlordPropertyDrafts')||'[]');
      byId('vdListings').textContent=String(Array.isArray(records)?records.filter(x=>window.NYSC_VERIFICATION_UI?.propertyState(x)?.approved).length:0);
    } catch {byId('vdListings').textContent='0';}
  }
  refreshConfirmedListings();
  window.addEventListener('nysc:verification-updated',refreshConfirmedListings);

  // A checked selection is not equivalent to a document being uploaded or approved.
  // Only reflect actual local form completion; never mark verification "completed".
  const contact = Boolean(pendingContact.email && pendingContact.phone);
  const idSelected = localChecks.idSelected === true;
  const selfieSelected = localChecks.selfieSelected === true;
  const confirmed = localChecks.matchConfirmed === true;
  const completed = [idSelected, selfieSelected, confirmed].filter(Boolean).length;
  const progress = Math.round(completed / 3 * 75); // 25% is reserved for an actual review and decision.
  byId('vdProgressStat').textContent = progress + '%';
  byId('vdProgressCard').textContent = progress + '%';
  byId('vdProgressFill').style.width = progress + '%';
  byId('vdProgressMeter').setAttribute('aria-valuenow', String(progress));
  byId('vdStatusTag').textContent = completed ? 'IN PROGRESS' : 'PENDING';
  byId('vdReviewHeading').textContent = completed ? 'Your Verification Is In Progress' : 'Verification Pending';
  byId('vdStatusDescription').textContent = completed
    ? 'Your profile information and document selections are ready. Your verification status will be updated once the review process begins.'
    : 'Complete your identity verification information to prepare your account for review.';
  byId('vdProgressCaption').textContent = completed ? 'IN PROGRESS' : 'PENDING';
  if (completed === 3) byId('vdStageSubmitted').classList.add('is-done');
  function setChecklist(id, isReady, label) {
    const item = byId(id).closest('.vd-check');
    item.classList.toggle('is-ready', isReady);
    byId(id).textContent = isReady ? label : 'PENDING';
  }
  setChecklist('vdCheckId', idSelected, 'SELECTED');
  setChecklist('vdCheckContact', contact, 'PROVIDED');
  // Property ownership proof is not collected by the current verification form.
  setChecklist('vdCheckOwnership', false, '');
  setChecklist('vdCheckVerification', false, '');

  const dialog = byId('vdDialog');
  const dialogTitle = byId('vdDialogTitle');
  const dialogText = byId('vdDialogText');
  function openDialog(title, message) {
    dialogTitle.textContent = title;
    dialogText.textContent = message;
    if (!dialog.open) dialog.showModal();
  }
  byId('vdDialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  byId('vdNotifications').addEventListener('click', () => openDialog('Notifications', 'No notifications to display.'));
  byId('vdAccount').addEventListener('click', () => { window.location.href = 'landlord-profile-overview.html'; });
  function support() { window.location.href = 'landlord-support.html'; }
  byId('vdSupport').addEventListener('click', support);
  byId('vdContactSupport').addEventListener('click', support);
  // These navigation destinations have no corresponding built pages yet.
  // Avoid broken links or pretending that a service is currently available.
  document.querySelectorAll('[data-vd-unavailable]').forEach(button => button.addEventListener('click', () => {
    const section = button.getAttribute('data-vd-unavailable');
    openDialog(section, 'Settings are not available yet. You can update your account information from Profile.');
  }));
})();
