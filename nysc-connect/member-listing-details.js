/* Corps Member listing details. Public listing data is supplied by
 * window.NYSC_PUBLIC_ACCOMMODATIONS = { items: [...] } and refreshed using
 * 'nysc:accommodations-updated'. The frontend does not verify listings.
 * The UI/UX reference listing is only shown for file:// and localhost previews.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const icon = name => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mh-icon'); svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + name);
    svg.append(use);
    return svg;
  };
  const text = input => typeof input === 'string' ? input.trim().slice(0, 1800) : '';
  const imageUrl = value => {
    const url = typeof value === 'string' ? value.trim() : '';
    if (/^https?:\/\//i.test(url) && url.length <= 4096) return url;
    if (/^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(url) && url.length <= 8000000) return url;
    return '';
  };
  const isPreview = window.location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(window.location.hostname);
  const savedKey = 'nyscMemberSavedProperties';
  const readSaved = () => {
    try {const ids = JSON.parse(localStorage.getItem(savedKey));return new Set(Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []);}catch (_) {return new Set();}
  };
  let saved = readSaved();
  const samplePhotos = [
    'royal-lodge-preview.webp',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85'
  ];
  const previewRecords = [
    {id:'design-royal-lodge',title:'Royal Lodge',location:'Ikeja, Lagos',price:80000,type:'self-contain',bedrooms:1,bathrooms:1,
      photos:samplePhotos,description:'A neat and calm self contain apartment in a secure environment with constant water, spacious room and modern facilities. Ideal for young professionals or corps members seeking a comfortable and quiet living space in the heart of the city. The compound is fully fenced with a gated entrance.',
      amenities:['Water','Electricity','Security','Parking'],verified:true,landlordVerified:true,landlordId:'design-mr-joseph'},
    {id:'design-2-bedroom',landlordId:'design-owner-2-bedroom',title:'2 Bedroom Flat',location:'Surulere, Lagos',price:250000,type:'flat',bedrooms:2,bathrooms:1,photos:['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:[],verified:true,landlordVerified:false},
    {id:'design-mini-flat',landlordId:'design-owner-mini-flat',title:'Mini Flat',location:'Surulere, Lagos',price:200000,type:'mini-flat',photos:['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:[],verified:false,landlordVerified:false},
    {id:'design-glorious-villa',landlordId:'design-owner-glorious-villa',title:'Glorious Villa',location:'Agege, Lagos',price:160000,type:'flat',photos:['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:[],verified:false,landlordVerified:false},
    {id:'design-peace-haven',landlordId:'design-mr-joseph',title:'Peace Haven Self-Contain Lodge',location:'Garki 2, Abuja Municipal (AMAC)',price:220000,type:'self-contain',photos:['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:['Water'],verified:true,landlordVerified:false},
    {id:'design-legacy-lodge',landlordId:'design-alhaji-aminu',title:'Legacy Lodge Annex (Single Room)',location:'Kubwa Express Bypass, Abuja',price:180000,type:'rooms',photos:['https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:['Security'],verified:true,landlordVerified:false},
    // Additional local-only examples from the Landlord Profile UI/UX.
    {id:'design-joseph-2bedroom',title:'2 Bedroom Flat',location:'Kubwa Extension, FCT (Near NYSC Camp)',price:450000,type:'flat',bedrooms:2,bathrooms:1,photos:['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:['Borehole Water','Constant Power','Fenced Gate'],verified:true,landlordVerified:true,landlordId:'design-mr-joseph'},
    {id:'design-joseph-peace-haven',title:'Peace Haven Self-Contain',location:'Garki 2, Abuja Municipal (AMAC)',price:220000,type:'self-contain',bedrooms:1,bathrooms:1,photos:['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:['En-suite','Built-in Wardrobe','Dedicated Guard'],verified:true,landlordVerified:true,landlordId:'design-mr-joseph'},
    {id:'design-joseph-executive',title:'Executive Mini Flat',location:'Bode Thomas, Surulere, Lagos',price:200000,type:'mini-flat',bedrooms:1,bathrooms:1,photos:['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85'],description:'',amenities:['Modern Finish','Treated Water','Easy Transit'],verified:true,landlordVerified:true,landlordId:'design-mr-joseph'}
  ];
  function approvedProperty(item) {
    if (!item || typeof item !== 'object') return null;
    const status = text(item.status).toLowerCase();
    const decision = text(item.reviewStatus || item.approvalStatus).toLowerCase();
    // Approval, public visibility and availability must all come from the server.
    if (!['approved','verified'].includes(decision) || status !== 'available' || item.publicVisible !== true) return null;
    const id = text(String(item.id ?? ''));
    const title = text(item.title || item.name);
    if (!id || !title) return null;
    const rawPhotos = Array.isArray(item.photos) ? item.photos : [];
    const photos = rawPhotos.map(p => imageUrl(typeof p === 'string' ? p : p?.url || p?.src)).filter(Boolean);
    const primary = imageUrl(item.image || item.photo);
    if(primary && !photos.includes(primary)) photos.unshift(primary);
    const typeRaw = text(item.propertyType || item.type || item.listingType || item.title).toLowerCase();
    const type = /self[\s-]?contain|studio/.test(typeRaw) ? 'self-contain' : /mini[\s-]?flat/.test(typeRaw) ? 'mini-flat' : /single room|rooms?|shared/.test(typeRaw) ? 'rooms' : 'flat';
    const features = Array.isArray(item.amenities) ? item.amenities : Array.isArray(item.features) ? item.features : [];
    const amenities = features.filter(value => typeof value === 'string').map(text).filter(Boolean).slice(0, 12);
    const bedrooms = Number(item.bedrooms ?? item.beds);
    const bathrooms = Number(item.bathrooms ?? item.baths);
    const landlordStatus = text(item.landlordVerificationStatus || item.accountVerificationStatus).toLowerCase();
    return {
      id,title,location:text(item.location || item.address || [item.lga,item.state].filter(Boolean).join(', ')),
      price:Math.max(0,Number(item.price ?? item.rent) || 0),type,
      bedrooms:Number.isFinite(bedrooms)&&bedrooms>0?bedrooms:0,
      bathrooms:Number.isFinite(bathrooms)&&bathrooms>0?bathrooms:0,
      photos:photos.slice(0, 24),description:text(item.description || item.propertyDescription),amenities,
      verified:item.listingVerified === true || item.propertyVerified === true || decision === 'verified',
      landlordVerified:item.hostVerified === true || item.landlordVerified === true || landlordStatus === 'approved',
      landlordId:text(String(item.landlordId || item.hostId || ''))
    };
  }
  const parameter = new URLSearchParams(window.location.search);
  const listingId = text(parameter.get('id') || '');
  let active = null;
  let photoIndex = 0;
  const dialog = $('mpDialog');
  function showDialog(title, nodes) {
    $('mpDialogTitle').textContent = title;
    $('mpDialogBody').replaceChildren(...nodes);
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }
  $('mpDialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {if(event.target===dialog)dialog.close();});
  const notify = message => {
    $('mpToast').textContent = message;
    $('mpToast').hidden = false;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => $('mpToast').hidden = true, 3500);
  };
  function records() {
    const feed = window.NYSC_PUBLIC_ACCOMMODATIONS;
    if (feed && Array.isArray(feed.items)) return feed.items.map(approvedProperty).filter(Boolean);
    return isPreview ? previewRecords : [];
  }
  function selectProperty() {
    const available = records();
    // Only the local screenshot preview opens the Royal Lodge example by default.
    active = available.find(item => item.id === listingId) || (isPreview && !listingId ? available.find(item => item.id==='design-royal-lodge') : null);
    photoIndex = 0;
    $('mpContent').hidden = !active;
    $('mpEmpty').hidden = !!active;
    if (active) render();
  }
  function showGallery() {
    const photos = active.photos;
    const photo = $('mpPhoto');
    const havePhoto = photos.length > 0;
    photo.hidden = !havePhoto;
    $('mpPhotoFallback').hidden = havePhoto;
    $('mpPrevPhoto').disabled = photos.length < 2;
    $('mpNextPhoto').disabled = photos.length < 2;
    $('mpPhotoCounter').textContent = havePhoto ? `${photoIndex + 1}/${photos.length}` : '0/0';
    $('mpGalleryTrack').style.width = havePhoto ? `${Math.round(100*(photoIndex+1)/photos.length)}%` : '0%';
    if(havePhoto) {
      photo.src=photos[photoIndex];
      photo.alt = `${active.title}, photograph ${photoIndex + 1} of ${photos.length}`;
    } else photo.removeAttribute('src');
  }
  $('mpPhoto').addEventListener('error', () => {
    // No broken image icon if a remote photo is temporarily unavailable.
    $('mpPhoto').hidden = true;
    $('mpPhotoFallback').hidden = false;
  });
  const changePhoto = direction => {
    if(!active || active.photos.length < 2)return;
    photoIndex = (photoIndex+direction+active.photos.length)%active.photos.length;
    showGallery();
  };
  $('mpPrevPhoto').addEventListener('click',()=>changePhoto(-1));
  $('mpNextPhoto').addEventListener('click',()=>changePhoto(1));
  $('mpGallery').addEventListener('keydown',event=>{if(event.key==='ArrowRight')changePhoto(1);if(event.key==='ArrowLeft')changePhoto(-1);});
  let swipeStart = null;
  $('mpGallery').addEventListener('touchstart',event=>{swipeStart=event.touches[0]?.clientX ?? null;},{passive:true});
  $('mpGallery').addEventListener('touchend',event=>{if(swipeStart===null)return;const difference=(event.changedTouches[0]?.clientX ?? swipeStart)-swipeStart;if(Math.abs(difference)>50)changePhoto(difference<0?1:-1);swipeStart=null;},{passive:true});
  function amenityIcon(label){
    const name=label.toLowerCase();
    if (/water|borehole/.test(name)) return 'mp-drop';
    if (/electric|light|power|solar/.test(name))return 'mp-bolt';
    if (/secur|gated|fenc/.test(name))return 'mh-shield';
    if (/parking|garage/.test(name))return 'mp-parking';
    return 'mh-check';
  }
  function render() {
    $('mpTitle').textContent=active.title;
    $('mpRightTitle').textContent=active.title;
    document.title = `${active.title} | NYSC Connect`;
    $('mpLocation').textContent=active.location || 'Location not provided';
    $('mpRightLocation').textContent=active.location || 'Location not provided';
    const rent = active.price ? `₦${active.price.toLocaleString('en-NG')}` : 'Price not provided';
    $('mpPrice').textContent=rent;
    $('mpRightPrice').textContent=rent;
    document.querySelectorAll('.mp-price>span').forEach(node=>{node.hidden = !active.price;});
    $('mpVerifiedBadge').hidden = !active.verified;
    $('mpBedrooms').textContent=active.bedrooms ? `${active.bedrooms} Bedroom${active.bedrooms===1?'':'s'}` : 'Bedrooms not specified';
    $('mpBathrooms').textContent=active.bathrooms ? `${active.bathrooms} Bathroom${active.bathrooms===1?'':'s'}` : 'Bathrooms not specified';
    $('mpType').textContent={'self-contain':'Self Contain','mini-flat':'Mini Flat','flat':'Flat','rooms':'Room'}[active.type] || 'Property';
    $('mpDescription').textContent=active.description || 'No description available.';
    const amenityContainer=$('mpAmenities');amenityContainer.replaceChildren();
    active.amenities.forEach(amenity => {
      const block=element('div','mp-amenity');
      const box=element('span','mp-amenity-icon');if(amenityIcon(amenity)==='mp-parking')box.classList.add('is-parking');
      box.append(icon(amenityIcon(amenity)));
      block.append(box,element('span','',amenity));amenityContainer.append(block);
    });
    document.querySelector('.mp-amenities').hidden=active.amenities.length===0;
    $('mpLandlordProfile').hidden = !active.landlordId;
    $('mpLandlordProfile').href = active.landlordId ? `member-landlord-profile.html?landlord=${encodeURIComponent(active.landlordId)}&listing=${encodeURIComponent(active.id)}` : 'member-landlord-profile.html';
    $('mpSafetyText').textContent=active.landlordVerified
      ? 'Verified landlord. Always ensure you view the property in person before making any payments.'
      : 'Always ensure you view the property in person before making any payments.';
    const isSaved = saved.has(active.id);
    $('mpSave').textContent=isSaved?'Saved Listings':'Save Listings';
    $('mpSave').setAttribute('aria-pressed',String(isSaved));
    $('mpMenuSave').querySelector('span').textContent=isSaved?'Remove Saved Listing':'Save Listing';
    showGallery();
  }
  function toggleSaved(){
    if(!active)return;
    const updated=new Set(saved);
    if(updated.has(active.id))updated.delete(active.id);else updated.add(active.id);
    try{localStorage.setItem(savedKey,JSON.stringify([...updated]));saved=updated;render();notify(saved.has(active.id)?'Listing saved':'Listing removed from saved');}
    catch(_){notify('Unable to save this listing in your browser.');}
  }
  $('mpSave').addEventListener('click',toggleSaved);
  $('mpMenuSave').addEventListener('click',()=>{closeMenuOptions();toggleSaved();});
  function closeMenuOptions(){$('mpMoreMenu').hidden=true;$('mpMore').setAttribute('aria-expanded','false');}
  $('mpMore').addEventListener('click',event=>{event.stopPropagation();const isClosed=$('mpMoreMenu').hidden;$('mpMoreMenu').hidden=!isClosed;$('mpMore').setAttribute('aria-expanded',String(isClosed));});
  document.addEventListener('click',event=>{if(!event.target.closest('.mp-menu-wrap'))closeMenuOptions();});
  $('mpShare').addEventListener('click',async()=>{
    if(!active)return;
    const address=window.location.href;
    try {
      if(navigator.share){await navigator.share({title:active.title,url:address});return;}
      if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(address);notify('Listing link copied');return;}
    } catch(error) {if(error.name==='AbortError')return;}
    const label=element('label','','Listing link');const input=element('input');input.value=address;input.readOnly=true;
    input.addEventListener('focus',()=>input.select());label.append(input);showDialog('Share Listing',[label]);
    input.focus();input.select();
  });
  $('mpContact').addEventListener('click',()=>{
    if(!active)return;
    try {
      window.NYSC_OPEN_MEMBER_CHAT({listingId: active.id, landlordId: active.landlordId});
    } catch (_) { notify('Unable to open the conversation. Please try again.'); }
  });
  $('mpReport').addEventListener('click',()=>{
    closeMenuOptions();if(!active)return;
    const note=element('p','','You can save a report draft here. Reports are not sent until the support service is connected.');
    const field=element('label','','Reason for reporting');
    const select=element('select');
    [['','Select a reason'],['Inaccurate listing','Inaccurate listing'],['Suspicious property','Suspicious property'],['Other','Other']].forEach(([value,caption])=>{const option=element('option','',caption);option.value=value;select.append(option);});field.append(select);
    const extra=element('label','','Additional details (optional)');
    const textarea=element('textarea');textarea.maxLength=500;extra.append(textarea);
    const button=element('button','mp-dialog-action','Save Report Draft');button.type='button';
    button.addEventListener('click',()=>{
      if(!select.value){select.focus();return;}
      const report={listingId:active.id,reason:select.value,details:textarea.value.slice(0,500),savedAt:new Date().toISOString(),status:'local-draft'};
      try{
        const old=JSON.parse(localStorage.getItem('nyscMemberReportDrafts')||'[]');
        const list=Array.isArray(old)?old.slice(-19):[];list.push(report);
        localStorage.setItem('nyscMemberReportDrafts',JSON.stringify(list));
        dialog.close();notify('Report draft saved locally. It has not been sent.');
      }catch(_){notify('Unable to save the report draft.');}
    });
    showDialog('Report Listing',[note,field,extra,button]);
  });
  const shell=$('mhShell');
  function closeNav(){shell.classList.remove('is-menu-open');$('mhCover').hidden=true;$('mhOpenMenu').setAttribute('aria-expanded','false');}
  $('mhOpenMenu').addEventListener('click',()=>{const open=!shell.classList.contains('is-menu-open');shell.classList.toggle('is-menu-open',open);$('mhCover').hidden=!open;$('mhOpenMenu').setAttribute('aria-expanded',String(open));});
  $('mhCover').addEventListener('click',closeNav);
  document.querySelectorAll('[data-feature]').forEach(button=>button.addEventListener('click',()=>{const label=button.dataset.feature;showDialog(label,[element('p','',`${label} is not available until the relevant service is connected.`)]);closeNav();}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeNav();closeMenuOptions();}});
  window.addEventListener('storage',event=>{if(event.key===savedKey){saved=readSaved();if(active)render();}});
  window.addEventListener('nysc:accommodations-updated',selectProperty);
  selectProperty();
})();
