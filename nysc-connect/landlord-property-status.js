(() => {
  'use strict';
  // Property state is read from the existing local frontend data. Approval,
  // verification and live engagement data must be supplied by the backend.
  const KEY = 'nyscLandlordPropertyDrafts';
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = String(value ?? ''); };
  const safe = value => String(value ?? '').trim();
  const query = new URLSearchParams(window.location.search);
  const requestedId = query.get('id') || '';
  const statuses = {draft:'DRAFT',review:'UNDER REVIEW',available:'PUBLISHED',occupied:'OCCUPIED',paused:'PAUSED'};
  const number = new Intl.NumberFormat('en-NG');
  const money = value => `₦${number.format(Number(value) || 0)} / year`;
  const read = () => {try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(saved)?saved:[];}catch{return [];}};
  const stored = read().filter(item => item && typeof item === 'object' && item.id != null);
  // Links from My Listings include an ID. If this page is opened directly,
  // display the single existing property or let the landlord choose one.
  const record = requestedId
    ? stored.find(item => String(item.id) === requestedId)
    : (stored.length === 1 ? stored[0] : null);
  function showInfo(title,message){text('psDialogTitle',title);text('psDialogText',message);const dialog=$('psDialog');if(!dialog.open)dialog.showModal();}
  $('psDialogClose').addEventListener('click',()=> $('psDialog').close());
  $('psBell').addEventListener('click',()=>showInfo('Notifications','No new notifications are available.'));
  const messages = {
    messages:['Messages','You can review messages and property enquiries when they are available in the landlord portal.'],
    settings:['Settings','Your landlord account details can be updated from the Profile section.'],
    support:['Support','For help with a listing, use the official NYSC Connect support contact channels and have your property ID ready.']
  };
  document.querySelectorAll('[data-ps-info]').forEach(button=>button.addEventListener('click',()=>showInfo(...messages[button.dataset.psInfo])));
  $('psSupport').addEventListener('click',()=>{window.location.href='landlord-support.html'+(record?.id?'?propertyId='+encodeURIComponent(String(record.id)):'');});
  try{
    const pending=JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'{}')||{};
    const name=safe(pending.fullName)||safe(localStorage.getItem('nyscLandlordDisplayName'));
    if(name)text('psName',name.split(/\s+/)[0]);
  }catch{}
  if(!record){
    const missing = $('psMissing');
    missing.hidden = false;
    const title = missing.querySelector('h2');
    const description = missing.querySelector('p');
    const action = missing.querySelector('a');
    if(requestedId){
      title.textContent = 'Property not found';
      description.textContent = 'This property is not saved in this browser. Open My Listings and select View Status for a property that exists here.';
      action.textContent = 'Open My Listings';
      action.href = 'landlord-listings.html';
    }else if(stored.length > 1){
      title.textContent = 'Choose a property to track';
      description.textContent = 'Select one of your saved properties below to see its verification progress and publication status.';
      action.textContent = 'Open My Listings';
      action.href = 'landlord-listings.html';
      const options = document.createElement('ul');
      options.className = 'ps-property-choices';
      stored.forEach(item => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = `landlord-property-status.html?id=${encodeURIComponent(String(item.id))}`;
        link.textContent = safe(item.title || item.name) || 'Untitled property';
        li.append(link);
        options.append(li);
      });
      missing.insertBefore(options, action);
    }else{
      title.textContent = 'No properties to track yet';
      description.textContent = 'Create a property listing first. Once you save or submit it, its status and details will appear on this page.';
      action.textContent = 'Add New Property';
      action.href = 'landlord-add-property.html';
    }
    return;
  }
  $('psMissing').hidden = true;
  $('psProperty').hidden=false;
  // The property is read from localStorage for this frontend prototype.
  // Official decisions are taken exclusively from the authenticated backend bridge.
  const decision=window.NYSC_VERIFICATION_UI?.propertyDecision(record.id);
  const backendStatus=safe(decision?.status).toLowerCase();
  const rawStatus=statuses[backendStatus]?backendStatus:safe(record.status).toLowerCase();
  const status=(record.publishRequested===true&&rawStatus==='draft')?'review':statuses[rawStatus]?rawStatus:'draft';
  const reviewStatus=safe(decision?.reviewStatus).toLowerCase();
  const officiallyApproved=['approved','verified'].includes(reviewStatus);
  const rejected=['rejected','declined'].includes(reviewStatus);
  const submitted=status!=='draft'||record.publishRequested===true;
  // Publication itself is also an authorised server decision, not a browser toggle.
  // An approved listing is not displayed as public until the backend confirms both fields.
  const published=officiallyApproved&&backendStatus==='available'&&decision?.publicVisible===true;
  const displayStatus=rejected?'REVIEW DECLINED':published?'PUBLISHED':officiallyApproved?'APPROVED':status==='available'?'UNDER REVIEW':statuses[status];
  text('psStatusBadge',displayStatus);
  $('psStatusBadge').classList.add(published?'is-published':officiallyApproved?'is-approved':status==='available'?'is-review':`is-${status}`);
  text('psTitle',safe(record.title||record.name)||'Untitled property');
  const propertyLocation=[safe(record.neighbourhood),safe(record.area||record.lga),safe(record.state)].filter(Boolean).join(', ')
    || safe(record.address||record.location) || 'Location not specified';
  text('psLocation',propertyLocation);
  text('psPrice',Number(record.price)>0?money(record.price):'Annual rent not set');
  const photos=Array.isArray(record.photos)?record.photos.filter(source=>typeof source==='string'&&source.trim()):[];
  if(!photos.length&&typeof (record.photo||record.image)==='string'&&(record.photo||record.image))photos.push(record.photo||record.image);
  const photo=photos[0]||'';
  const photoAllowed=/^https:\/\//i.test(photo)||/^data:image\/(?:jpeg|png|webp);base64,/i.test(photo);
  if(photoAllowed){const img=$('psPhoto');img.src=photo;img.hidden=false;img.addEventListener('error',()=>{img.removeAttribute('src');img.hidden=true;});}
  const steps=[$('psStepSubmitted'),$('psStepReview'),$('psStepPublished')];
  if(submitted){steps[0].classList.add('is-complete');steps[0].querySelector('svg use').setAttribute('href','#l-check');}
  if(officiallyApproved){steps[1].classList.add('is-complete');steps[1].querySelector('svg use').setAttribute('href','#l-check');if(published)steps[2].classList.add('is-complete');else{steps[2].classList.add('is-current');steps[2].querySelector('b').textContent='Approved, not public';}}
  else if(submitted&&!rejected){steps[1].classList.add('is-current');}
  else if(rejected){steps[1].classList.add('is-complete');steps[2].classList.add('is-current');}
  else{steps[0].classList.add('is-current');}
  if(rejected){steps[2].querySelector('b').textContent='Review declined';}
  const metrics=['views','saves','inquiries'].map(field=>Math.max(0,Math.floor(Number(record[field])||0)));
  text('psViews',number.format(metrics[0]));
  text('psSaves',number.format(metrics[1]));
  text('psInquiries',number.format(metrics[2]));
  text('psPhotos',`${number.format(photos.length)} Property Photo${photos.length===1?'':'s'}`);
  // Listing Integrity is a completeness percentage, NOT proof of verification.
  // Do not include submission status in a completeness calculation.
  const checks=[Boolean(safe(record.title)),Boolean(safe(record.address)),Number(record.price)>0,photos.length>0,Boolean(safe(record.description||record.notes))];
  const complete=Math.round(checks.filter(Boolean).length/checks.length*100);
  text('psIntegrityScore',`${complete}%`);
  text('psIntegrityLabel',officiallyApproved?'Verified':rejected?'Verification declined':'Pending verification');
  text('psIntegrityNote',officiallyApproved
    ? complete>=80?'Your listing information is mostly complete and verified.':'Your listing is verified, but some information is incomplete.'
    : complete>=80?'Your listing information is mostly complete. Verification is pending.':'Your listing information is incomplete. Verification is pending.');
  let stage,detail;
  if(rejected){stage='Review declined';detail='A review decision has been recorded. Check the details of the decision with the verification team before resubmitting.';}
  else if(officiallyApproved&&published){stage='Approved and published';detail='The listing has a recorded approval decision and is marked as published.';}
  else if(officiallyApproved){stage='Approved, not published';detail='The listing has been approved, but it is not marked as publicly available.';}
  else if(status==='available'){stage='Awaiting final approval';detail='Our team is currently reviewing your property photos and ownership documents.';}
  else if(status==='occupied'){stage='Occupied';detail='This property is marked as occupied. Its approval decision has not been confirmed on this page.';}
  else if(status==='paused'){stage='Listing paused';detail='This property is paused and not publicly available. You can review it through My Listings.';}
  else if(submitted){stage='Awaiting final approval';detail='Our team is currently reviewing your property photos and ownership documents.';}
  else{stage='Draft not submitted';detail='Complete the property details and submit the listing for verification before it can be published.';}
  text('psCurrentStage',stage);
  text('psStageMessage',detail);
  $('psEdit').href=`landlord-manage-listing.html?id=${encodeURIComponent(record.id)}`;
  // Refresh if a linked browser tab updates a listing or the backend supplies fresh decisions.
  window.addEventListener('storage', event=>{if(event.key===KEY)window.location.reload();});
  window.addEventListener('nysc:verification-updated',()=>window.location.reload());
})();
