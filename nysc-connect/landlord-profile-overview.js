/* NYSC Connect landlord profile overview.
 * Profile details are stored in the current browser for frontend testing.
 * The backend must replace this adapter with authenticated profile, listing and
 * messaging API responses. Only server-confirmed verification grants a badge.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const isLocalPreview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const readJson = (area,key) => {try {return JSON.parse(area.getItem(key)||'null');} catch (_) {return null;}};
  const profile = readJson(localStorage,'nyscLandlordProfile') || {};
  const pending = readJson(sessionStorage,'nyscLandlordPendingContact') || {};
  const serverProfile = window.NYSC_LANDLORD_PROFILE && typeof window.NYSC_LANDLORD_PROFILE==='object' ? window.NYSC_LANDLORD_PROFILE : null;
  const account = serverProfile || profile;
  const savedName = (()=>{try{return localStorage.getItem('nyscLandlordDisplayName')||'';}catch(_){return '';}})();
  const name = String(account.fullName||pending.fullName||savedName||(isLocalPreview?'David Adekunle':'Landlord')).trim();
  const firstName = name.split(/\s+/)[0] || 'Landlord';
  $('poTopName').textContent = firstName;
  $('poFullName').textContent = name;
  $('poEmail').textContent = account.email || pending.email || (isLocalPreview?'David@landlord.com':'Not provided');
  $('poPhone').textContent = account.phone || pending.phone || (isLocalPreview?'+234 000 000 0000':'Not provided');
  const createdAt = account.createdAt || null;
  const joinedDate = createdAt ? new Date(createdAt) : null;
  if(joinedDate && !Number.isNaN(joinedDate.getTime()) && joinedDate <= new Date()) {
    $('poJoined').textContent = String(joinedDate.getFullYear());
    $('poMemberSince').textContent = 'Member since '+joinedDate.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  } else {
    $('poJoined').textContent = '—';
    $('poMemberSince').textContent = 'Member since —';
  }
  // A saved profile photo is not an identity-verification credential.
  const photo = account.photo;
  if(typeof photo==='string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(photo)) {
    $('poPhoto').src = photo;
    $('poPhoto').hidden = false;
    $('poAvatarIcon').hidden = true;
    $('poPhoto').addEventListener('error',()=>{$('poPhoto').hidden=true;$('poAvatarIcon').hidden=false;});
  }
  function renderAccountStatus(){
    const status=window.NYSC_VERIFICATION_UI?.accountStatus()||'pending';
    const label=status==='verified'?'Verified':status==='declined'?'Declined':'Pending';
    $('poStatus').textContent=label;
    $('poStatusSide').textContent=status==='verified'?'Approved':status==='declined'?'Verification declined':'Pending verification';
    $('poStatusSide').classList.toggle('is-declined',status==='declined');
    $('poStatusSide').classList.toggle('is-pending',status==='pending');
    $('poAvatarDot').hidden=status!=='verified';
    window.NYSC_VERIFICATION_UI?.updateBadges();
  }
  function renderMetrics(){
    const localProperties = readJson(localStorage,'nyscLandlordPropertyDrafts');
    const serverProperties = window.NYSC_LANDLORD_PROPERTIES?.items;
    const properties = Array.isArray(serverProperties)?serverProperties:(Array.isArray(localProperties)?localProperties:[]);
    $('poProperties').textContent=String(properties.length);
    const serverMessages = window.NYSC_LANDLORD_MESSAGES?.threads;
    // Sample conversation entries from localhost/file previews are never counted
    // as genuine activity, and no browser-local data is treated as a live inbox.
    const threads=Array.isArray(serverMessages)?serverMessages:[];
    $('poMessages').textContent=String(threads.filter(t=>t && !t.deleted).length);
  }
  renderAccountStatus();renderMetrics();
  window.addEventListener('nysc:verification-updated',renderAccountStatus);
  const dialog=$('poDialog');
  const dialogs={settings:['Account Settings','Security settings and notification preferences will be available once the account backend is connected. You can update your profile information using Edit Profile.'],notifications:['Notifications','No notifications to display.'],support:['Contact Support','For assistance, contact NYSC Connect through its official support channels.']};
  function openDialog(kind){
    const [title,message]=dialogs[kind]||dialogs.support;
    $('poDialogTitle').textContent=title;$('poDialogText').textContent=message;
    if(!dialog.open)dialog.showModal();
  }
  document.querySelectorAll('[data-po-dialog]').forEach(btn=>btn.addEventListener('click',()=>openDialog(btn.dataset.poDialog)));
  $('poBell').addEventListener('click',()=>openDialog('notifications'));
  $('poDialogClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
})();
