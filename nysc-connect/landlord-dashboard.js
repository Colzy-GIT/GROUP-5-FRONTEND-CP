(() => {
  'use strict';
  // Dashboard interaction shell. Backend developers will replace local drafts,
  // notifications and metrics with authenticated account/API responses.
  const $ = id => document.getElementById(id);
  const dialog = $('ldDialog');
  const body = $('ldDialogBody');
  const footer = dialog.querySelector('.ld-dialog-foot');
  const storageKey = 'nyscLandlordPropertyDrafts';
  const activityKey = 'nyscLandlordRecentActivity';

  function saveJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  function readJson(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(value) ? value : fallback; }
    catch (_) { return fallback; }
  }
  let drafts = readJson(storageKey, []);
  window.addEventListener('nysc:verification-updated',()=>{drafts=readJson(storageKey,[]);renderDrafts();});
  let activity = readJson(activityKey, []);
  function readContact() {
    try { return JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact') || '{}'); }
    catch (_) { return {}; }
  }
  const contact = readContact();
  const savedName = (() => { try { return localStorage.getItem('nyscLandlordDisplayName')||''; } catch (_) { return ''; } })();
  const firstName = String(contact.fullName||savedName||'David').trim().split(/\s+/)[0];
  $('ldFirstName').textContent = firstName;
  $('ldTopName').textContent = firstName;

  function showDialog(title, message) {
    $('ldDialogTitle').textContent = title;
    body.replaceChildren();
    const p = document.createElement('p'); p.textContent = message;
    body.append(p);
    setDialogActions();
    if (!dialog.open) dialog.showModal();
  }
  function setDialogActions() {
    footer.replaceChildren();
    const close = document.createElement('button'); close.type='button'; close.className='ld-secondary-button'; close.textContent='Close';
    close.addEventListener('click', () => dialog.close());
    footer.append(close);
  }
  function addActivity(text) {
    activity.unshift({id: Date.now() + '-' + Math.random().toString(36).slice(2, 5), text, createdAt: Date.now()});
    activity = activity.slice(0, 20);
    saveJson(activityKey, activity);
  }
  function renderActivity() {
    const host = $('ldActivityItems'); host.replaceChildren();
    if (!activity.length) {
      const p = document.createElement('p'); p.className='ld-activity-empty'; p.textContent='No recent activity yet.'; host.append(p); return;
    }
    for (const item of activity.slice(0, 4)) {
      const line = document.createElement('div'); line.className='ld-activity-item';
      const icon = document.createElement('span'); icon.className='ld-activity-icon'; icon.innerHTML='<svg><use href="#d-check"></use></svg>';
      const div = document.createElement('div');
      const bold=document.createElement('b'); bold.textContent=item.text;
      const when=document.createElement('p'); when.textContent=new Date(item.createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
      div.append(bold,when);line.append(icon,div);host.append(line);
    }
  }
  function renderDrafts() {
    const exists = drafts.length > 0;
    document.querySelector('.ld-drafts-heading h2').textContent = drafts.some(d => d.status && d.status !== 'draft') ? 'Your Properties' : 'Your Property Drafts';
    $('ldPropertySection').hidden = exists;
    $('ldDrafts').hidden = !exists;
    const list = $('ldDraftList'); list.replaceChildren();
    for (const draft of drafts) {
      const row=document.createElement('div'); row.className='ld-draft-row';
      const info=document.createElement('div'); const h=document.createElement('strong'); h.textContent=draft.title;
      const address=document.createElement('small'); address.textContent=draft.address;
      const tag=document.createElement('span');tag.className='ld-draft-tag';tag.textContent=({available:'Available',occupied:'Occupied',review:'Under Review',draft:'Draft',paused:'Paused',approved:'Approved',declined:'Verification declined'})[window.NYSC_VERIFICATION_UI?.propertyState(draft)?.displayStatus||'draft'] || 'Draft';
      info.append(h,address);row.append(info,tag);list.append(row);
    }
    // Drafts are not approved or active listings and must not count as such.
    $('ldActiveListings').textContent='0';
  }
  function renderMetrics() {
    // Zeroes represent no authenticated metrics from a property/account service.
    $('ldPropertyViews').textContent='0';
    $('ldMessagesCount').textContent='0';
    $('ldOccupancy').textContent='—';
    $('ldOccupancyLabel').textContent='—';
    $('ldOccupancyBar').style.width='0%';
    $('ldOccupancyMeter').setAttribute('aria-valuenow','0');
    const chart = $('ldChart'); chart.replaceChildren();
    for(let i=0;i<7;i++){const bar=document.createElement('div');bar.className='ld-chart-bar is-empty';bar.setAttribute('aria-label','No recorded views');chart.append(bar);}
  }
  function addProperty() {
    $('ldDialogTitle').textContent='Add New Property';
    body.replaceChildren();
    const form=document.createElement('form'); form.id='ldNewProperty';form.noValidate=true;
    form.innerHTML=`<label for="ldNewTitle">Property name</label><input id="ldNewTitle" name="title" maxlength="120" required placeholder="e.g. Two bedroom apartment"><label for="ldNewAddress">Property location</label><input id="ldNewAddress" name="address" maxlength="200" required placeholder="Area, city or address"><p id="ldNewError" class="ld-field-error" role="alert"></p>`;
    body.append(form);
    footer.replaceChildren();
    const cancel=document.createElement('button');cancel.type='button';cancel.className='ld-secondary-button';cancel.textContent='Cancel';cancel.addEventListener('click',()=>dialog.close());
    const save=document.createElement('button');save.type='submit';save.className='ld-button ld-primary-button';save.textContent='Save Draft';save.setAttribute('form',form.id);
    footer.append(cancel,save);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const title=$('ldNewTitle').value.trim(); const address=$('ldNewAddress').value.trim();
      if(!title || !address){$('ldNewError').textContent='Enter a property name and location.';(!title?$('ldNewTitle'):$('ldNewAddress')).focus();return;}
      const draft={id:'draft-'+Date.now().toString(36),title,address};
      drafts.unshift(draft);saveJson(storageKey,drafts);
      addActivity('Property draft saved');renderActivity();renderDrafts();dialog.close();
    });
    if(!dialog.open)dialog.showModal();
    $('ldNewTitle').focus();
  }
  function handleAction(action) {
    switch(action){
      case 'add':window.location.href='landlord-add-property.html';break;
      case 'listings':window.location.href='landlord-listings.html';break;
      case 'messages':window.location.href='landlord-messages.html';break;
      case 'analytics':window.location.href='landlord-analytics.html';break;
      case 'support':showDialog('Support','For account assistance, contact NYSC Connect through the official support channels.');break;
      case 'settings':showDialog('Settings','Manage your personal details from your Profile.');break;
    }
  }
  document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>handleAction(btn.dataset.action)));
  $('ldBell').addEventListener('click',()=>showDialog('Notifications','No notifications to display.'));
  $('ldActivityMore').addEventListener('click',()=>showDialog('Recent Activity',activity.length?`${activity.length} activity ${activity.length===1?'entry':'entries'} recorded.`:'No recent activity yet.'));
  $('ldAllActivity').addEventListener('click',()=>showDialog('Recent Activity',activity.length?activity.map(a=>a.text).join(' • '):'No recent activity yet.'));
  $('ldDialogX').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  renderDrafts();renderMetrics();renderActivity();
})();
