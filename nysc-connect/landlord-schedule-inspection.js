/* NYSC Connect | Schedule Property Inspection
 * Screenshot conversations are local-development references only. No public
 * invitation is sent by this frontend. Backend scheduling and identity
 * verification must be authenticated and confirmed server-side.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const STORAGE = 'nyscLandlordMessageThreadsV1';
  const localPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const params = new URLSearchParams(location.search);
  const requestedId = params.get('thread') || '';
  const safe = v => String(v == null ? '' : v);
  const read = key => {try{return JSON.parse(localStorage.getItem(key) || 'null')}catch(_){return null}};
  const readSession = key => {try{return JSON.parse(sessionStorage.getItem(key) || 'null')}catch(_){return null}};
  const photoURL = value => {const s=safe(value);if(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s))return s;try{const u=new URL(s);if(['https:','http:'].includes(u.protocol))return u.href;}catch(_){}return '';};
  const currency = value => '₦' + new Intl.NumberFormat('en-NG',{maximumFractionDigits:0}).format(Number(value)||0);
  const fallbackImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
  const demo = {id:'emeka',name:'Emeka Okafor',avatar:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',ref:'#KUB-22',property:{reference:true,title:'2-Bedroom Flat in Kubwa',name:'2-Bedroom Flat, Kubwa',address:'Phase 4, Near NYSC Secretariat, Abuja',location:'Kubwa, Abuja',price:450000,cover:fallbackImage},messages:[{from:'contact',text:'Yes please, that would be great. Does 2PM work for you?',time:'10:22 AM'}]};
  const savedThreads = read(STORAGE);
  const injectedThreads = window.NYSC_LANDLORD_MESSAGES?.threads;
  const threads = Array.isArray(injectedThreads) ? injectedThreads : (localPreview && Array.isArray(savedThreads) ? savedThreads : []);
  const transferred = readSession('nyscLandlordInspectionContext');
  let thread = threads.find(item=>String(item.id)===String(requestedId)) || null;
  if (!thread && transferred && safe(transferred.thread?.id) === requestedId) thread = transferred.thread;
  // The sample is shown only for local design review, never on a deployed site.
  if (!thread && localPreview && (!requestedId || requestedId === 'emeka')) thread = demo;
  const reference = localPreview && Boolean(thread?.property?.reference);
  const rawProperties = read('nyscLandlordPropertyDrafts');
  const propertyRecord = Array.isArray(rawProperties) && thread?.propertyId ? rawProperties.find(p=>String(p.id)===String(thread.propertyId)) : null;
  const p = propertyRecord || (safe(transferred?.thread?.id)===safe(thread?.id) ? transferred?.property : null) || thread?.property || null;
  // Approval must come from the verification bridge, never localStorage flags.
  const isApproved = () => Boolean(p?.id && window.NYSC_VERIFICATION_UI?.propertyState(p)?.approved) || (reference && !propertyRecord);
  const rawName = safe(thread?.name).trim();
  const name = rawName || 'Emeka Okafor';
  function set(id, value){$(id).textContent=safe(value)}
  const backURL = 'landlord-messages.html' + (thread?.id ? '?thread=' + encodeURIComponent(thread.id) : '');
  $('siBack').href=backURL;$('siCancel').href=backURL;$('siDialogBack').href=backURL;
  if (!thread) {
    $('siColumns').hidden=true;$('siEmpty').hidden=false;$('siReply').hidden=true;
    $('siBackName').textContent='Messages';$('siSubtitleName').textContent='your applicant';
    return;
  }
  $('siColumns').hidden=false;$('siEmpty').hidden=true;
  set('siBackName',name);set('siSubtitleName',name);set('siTenantName',name);
  const lastRequest = [...(Array.isArray(thread.messages)?thread.messages:[])].reverse().find(m=>m.from==='contact' && m.time);
  if(lastRequest){$('siReply').hidden=false;$('siReply').querySelector('span').textContent='Responding to request from '+safe(lastRequest.time)}
  else $('siReply').hidden=true;
  const title = safe(p?.title || p?.name || 'Property');
  const sideTitle = safe(p?.name || p?.title || 'Property');
  const ref = safe(thread.ref || p?.ref || p?.submissionReference || '');
  set('siPropertyTitle',title);set('siSideTitle',sideTitle);set('siPropertyRef',ref?'Ref: '+ref:'');set('siPhotoRef',ref);
  const cost = currency(p?.price);set('siSmallPrice',cost+' / year');set('siPrice',cost);
  const address = safe(p?.address || p?.location || '');
  const loc = propertyRecord ? (address || safe(p?.area || p?.state)) : (reference ? 'Phase 4, Near NYSC Secretariat, Abuja' : address);
  $('siSideLocation').lastChild.textContent=loc;
  if(reference){
    set('siApplicant',name+' (Batch A Corps Member)');set('siTenantBatch','Batch A, 2026');set('siTenantCode','NYSC/ABJ/2024/18294');
  }else{
    const batch=safe(thread.batch || '').trim();set('siApplicant',name+(batch?' ('+batch+' Corps Member)':''));
    set('siTenantBatch',batch);set('siTenantCode',safe(thread.nyscCode));
    $('siTenantBatch').hidden=!batch;$('siTenantCode').hidden=!thread.nyscCode;
  }
  const avatar=photoURL(thread.avatar);if(avatar){const img=document.createElement('img');img.src=avatar;img.alt='';img.onerror=()=>{img.remove();$('siTenantAvatar').textContent=name.charAt(0)};$('siTenantAvatar').append(img)}else $('siTenantAvatar').textContent=name.charAt(0);
  const cover=photoURL(p?.photo || p?.cover || p?.image || p?.photos?.[0]) || fallbackImage;
  $('siCover').src=cover;
  function updateVerifiedListing(){
    const label=$('siVerifiedLabel');
    if(isApproved()){
      label.classList.remove('is-pending');
      label.replaceChildren();
      const symbol=document.createElementNS('http://www.w3.org/2000/svg','svg');
      symbol.setAttribute('aria-hidden','true');
      const use=document.createElementNS('http://www.w3.org/2000/svg','use');
      use.setAttribute('href','#si-badge');symbol.append(use);
      label.append(symbol,document.createTextNode('Verified Listing'));
    }else{
      label.classList.add('is-pending');
      label.textContent='Pending verification';
    }
  }
  updateVerifiedListing();
  window.addEventListener('nysc:verification-updated',updateVerifiedListing);
  if(!reference){$('siFeatureGrid').hidden=true}
  // Tenant verification is not inferred from a display name or a local profile.
  if(!reference && thread.tenantVerificationStatus!=='approved'){$('siTenantVerified').hidden=true}
  // Keep screenshot copy, but make the contact reference reflect the selected thread.
  const para=$('siGuidelineChat');
  if(para)para.textContent="Inspection confirmation and GPS landmark pin will sync automatically into " + name.split(' ')[0] + "'s active message thread.";
  // The original screenshot is a historical reference. Today's selectable date
  // must not be 25 October 2026, as that date is now in the past.
  function dateWAT(date=new Date()){
    const fields=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(v=>[v.type,v.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  }
  const today=dateWAT();
  const tomorrowDate = new Date(today+'T12:00:00+01:00');tomorrowDate.setUTCDate(tomorrowDate.getUTCDate()+1);
  const tomorrow=dateWAT(tomorrowDate);
  $('siDate').min=today;$('siDate').value=tomorrow;
  if(!reference){$('siDateHint').hidden=true;$('siTimeHint').hidden=true;}
  function updateDate(){
    const str=$('siDate').value;
    if(!/^\d{4}-\d\d-\d\d$/.test(str))return
    const display=new Date(str+'T12:00:00+01:00');
    const label=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Africa/Lagos'}).format(display);
    $('siDate').title=(str===tomorrow?'Tomorrow, ':str===today?'Today, ':'')+label;
  }
  $('siDate').addEventListener('change',updateDate);updateDate();
  const slots=[...document.querySelectorAll('[data-time]')];
  function timeText(hhmm){const [h,m]=hhmm.split(':').map(Number);return `${(h%12||12).toString().padStart(2,'0')}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`}
  function chooseTime(value){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return;
    $('siTime').value=value;
    slots.forEach(btn=>{
      const selected=btn.dataset.time===value;
      btn.classList.toggle('is-selected',selected);
      btn.setAttribute('aria-pressed',String(selected));
      btn.textContent=timeText(btn.dataset.time)+(selected?' (Selected)':'');
    });
  }
  slots.forEach(btn=>btn.addEventListener('click',()=>{
    chooseTime(btn.dataset.time);
    if(btn.dataset.time!=='14:00')$('siTimeHint').hidden=true;
  }));
  $('siTime').addEventListener('input',()=>{
    chooseTime($('siTime').value);
    $('siTimeHint').hidden=true;
  });
  $('siTime').addEventListener('change',()=>{
    chooseTime($('siTime').value);
    $('siTimeHint').hidden=true;
  });
  chooseTime('14:00');
  if(reference){$('siAddress').value='Plot 142, Cadastral Zone B07, Kubwa (Opposite NYSC Orientation Camp)';$('siNotes').value='Gate code 4082 or call estate security on arrival. Caretaker will be on standby to unlock the flat.'}
  else{$('siAddress').value=address;$('siNotes').value=''}
  function modal(title,message){set('siDialogTitle',title);set('siDialogMessage',message);const dlg=$('siDialog');if(typeof dlg.showModal==='function'&&!dlg.open)dlg.showModal();else dlg.setAttribute('open','')}
  $('siDialogClose').addEventListener('click',()=>{$('siDialog').close?.();$('siDialog').removeAttribute('open')});
  document.querySelectorAll('[data-info]').forEach(b=>b.addEventListener('click',()=>modal(b.dataset.info, b.dataset.info==='Settings'?'Manage your personal details from your Profile.':'For account assistance, contact NYSC Connect through the official support channels.')));
  $('siBell').addEventListener('click',()=>modal('Notifications','No notifications to display.'));
  $('siForm').addEventListener('submit', event => {
    event.preventDefault();$('siError').hidden=true;
    const day=$('siDate').value;const hour=$('siTime').value;const meeting=$('siAddress').value.trim();
    if(day<today||!day||!hour||!meeting){set('siError','Choose a valid future date, time and meeting point.');$('siError').hidden=false;return}
    const chosen=new Date(`${day}T${hour}:00+01:00`);
    if(!(chosen.getTime()>Date.now())){set('siError','Choose a future inspection date and time.');$('siError').hidden=false;return}
    const appointment={id:'inspection-'+Date.now(),method:'in-person',date:day,time:hour,timeZone:'Africa/Lagos',meetingPoint:meeting,notes:$('siNotes').value.trim(),status:'local-draft',createdAt:Date.now()};
    if (!localPreview){modal('Schedule Property Inspection','Inspection scheduling requires a connected appointment service. No invitation has been sent.');return}
    try{
      let all=read(STORAGE);
      if(!Array.isArray(all))all=[];
      const index=all.findIndex(t=>String(t.id)===String(thread.id));
      let target=index>=0?all[index]:structuredClone(thread);
      target.inspectionRequests=[...(Array.isArray(target.inspectionRequests)?target.inspectionRequests:[]),appointment];
      // This message is explicitly a local draft, not an invitation delivered to a tenant.
      target.messages=[...(Array.isArray(target.messages)?target.messages:[]),{id:'inspection-note-'+Date.now(),from:'landlord',text:`Inspection proposal saved locally (not sent): ${day} at ${timeText(hour)} WAT. Meeting point: ${meeting}`,time:new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lagos'}).format(new Date())}];
      target.previewText='Inspection proposal saved locally (not sent)';target.stamp='Now';target.lastUpdated=Date.now();
      if(index>=0)all[index]=target;else all.unshift(target);
      localStorage.setItem(STORAGE,JSON.stringify(all));
      modal('Schedule Property Inspection','Your inspection proposal has been saved in this browser. No invitation has been delivered to the corps member.');
    }catch(_){modal('Schedule Property Inspection','Your browser could not save this inspection proposal. No invitation has been delivered.')}
  });
})();
