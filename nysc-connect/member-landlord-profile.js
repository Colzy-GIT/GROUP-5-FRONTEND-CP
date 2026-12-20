/* Public landlord profile for corps members.
 * Production data contract:
 *   window.NYSC_PUBLIC_LANDLORDS = {items:[{id,name,accountVerificationStatus,
 *      createdAt,responseTime,about,photo}...]}
 *   window.NYSC_PUBLIC_ACCOMMODATIONS = {items:[{id,landlordId,status,
 *      reviewStatus,publicVisible,propertyVerified,...}...]}
 * These globals must be supplied by a trusted backend. The browser does not
 * perform identity checks or make publication decisions.
 * Reference content is only available on file:// and localhost previews.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const txt = (value, limit = 400) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const safeId = value => txt(String(value ?? ''), 160);
  const photoUrl = (value, allowLocal = false) => {
    const raw = typeof value === 'string' ? value.trim() : '';
    if (/^https?:\/\//i.test(raw) && raw.length <= 4096) return raw;
    if (/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(raw) && raw.length <= 8000000) return raw;
    if (allowLocal && /^[\w-]+\.(?:webp|jpe?g|png)$/i.test(raw)) return raw;
    return '';
  };
  const create = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  const symbol = name => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.classList.add('mh-icon'); el.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${name}`); el.append(use);
    return el;
  };
  const preview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const args = new URLSearchParams(location.search);
  const requestedLandlord = safeId(args.get('landlord'));
  const fromListing = safeId(args.get('listing'));
  const previewId = 'design-mr-joseph';
  const previewProperties = [
    {id:'design-royal-lodge',landlordId:previewId,title:'Royal Lodge',price:80000,location:'Ikeja GRA, Lagos (5 mins to Secretariat)',propertyType:'Self Contain',image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85',amenities:['24/7 Water','Prepaid Meter','Gated Security'],verified:true},
    {id:'design-joseph-2bedroom',landlordId:previewId,title:'2 Bedroom Flat',price:450000,location:'Kubwa Extension, FCT (Near NYSC Camp)',propertyType:'2 Bedroom Flat',image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',amenities:['Borehole Water','Constant Power','Fenced Gate'],verified:true},
    {id:'design-joseph-peace-haven',landlordId:previewId,title:'Peace Haven Self-Contain',price:220000,location:'Garki 2, Abuja Municipal (AMAC)',propertyType:'Self Contain',image:'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85',amenities:['En-suite','Built-in Wardrobe','Dedicated Guard'],verified:true},
    {id:'design-joseph-executive',landlordId:previewId,title:'Executive Mini Flat',price:200000,location:'Bode Thomas, Surulere, Lagos',propertyType:'Mini Flat',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',amenities:['Modern Finish','Treated Water','Easy Transit'],verified:true}
  ];
  const previewProfile = {id:previewId,name:'Mr. Joseph',about:'I have been involved in real estate for over 5 years. I value honesty and timely communication.',createdAt:'2026-01-01T12:00:00Z',responseTime:'Within 1 hour',verified:true,photo:''};
  // Extra local-only preview profiles. Personal details not supplied in the
  // screenshots are deliberately left blank, rather than invented.
  const previewOwners = {
    [previewId]: {profile:previewProfile,properties:previewProperties},
    'design-alhaji-aminu': {
      profile:{id:'design-alhaji-aminu',name:'Alhaji Aminu',about:'',joinedYear:2023,responseTime:'',verified:false,photo:''},
      properties:[{id:'design-legacy-lodge',landlordId:'design-alhaji-aminu',title:'Legacy Lodge Annex (Single Room)',price:180000,location:'Kubwa Express Bypass, Abuja',propertyType:'Self Contain',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85',amenities:['Fenced Compound'],verified:true}]
    },
    'design-owner-2-bedroom': {
      profile:{id:'design-owner-2-bedroom',name:'Landlord',about:'',responseTime:'',verified:false,photo:''},
      properties:[{id:'design-2-bedroom',landlordId:'design-owner-2-bedroom',title:'2 Bedroom Flat',price:250000,location:'Surulere, Lagos',propertyType:'Flat',image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',amenities:[],verified:true}]
    },
    'design-owner-mini-flat': {
      profile:{id:'design-owner-mini-flat',name:'Landlord',about:'',responseTime:'',verified:false,photo:''},
      properties:[{id:'design-mini-flat',landlordId:'design-owner-mini-flat',title:'Mini Flat',price:200000,location:'Surulere, Lagos',propertyType:'Mini Flat',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',amenities:[],verified:false}]
    },
    'design-owner-glorious-villa': {
      profile:{id:'design-owner-glorious-villa',name:'Landlord',about:'',responseTime:'',verified:false,photo:''},
      properties:[{id:'design-glorious-villa',landlordId:'design-owner-glorious-villa',title:'Glorious Villa',price:160000,location:'Agege, Lagos',propertyType:'Flat',image:'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85',amenities:[],verified:false}]
    }
  };
  const previewListingOwners = Object.fromEntries(
    Object.entries(previewOwners).flatMap(([id, owner]) => owner.properties.map(item => [item.id,id]))
  );
  // Search Accommodation uses this alternate local preview ID for Mr. Joseph's lodge.
  previewListingOwners['design-peace-haven'] = previewId;
  function publicProperties() {
    const feed = window.NYSC_PUBLIC_ACCOMMODATIONS;
    if (!(feed && Array.isArray(feed.items))) return [];
    return feed.items.filter(item => {
      if (!item || typeof item !== 'object') return false;
      const decision = txt(item.reviewStatus || item.approvalStatus).toLowerCase();
      return ['approved','verified'].includes(decision) && txt(item.status).toLowerCase() === 'available' && item.publicVisible === true;
    });
  }
  function normaliseProperty(item, local = false) {
    const id = safeId(item.id);
    const title = txt(item.title || item.name, 160);
    if (!id || !title) return null;
    const rawImage = item.image || item.photo || (Array.isArray(item.photos) ? (typeof item.photos[0] === 'string' ? item.photos[0] : item.photos[0]?.url || item.photos[0]?.src) : '');
    const amenities = Array.isArray(item.amenities) ? item.amenities : Array.isArray(item.features) ? item.features : [];
    const status = txt(item.reviewStatus || item.approvalStatus).toLowerCase();
    return {
      id,
      title,
      location:txt(item.location || item.address || [item.lga,item.state].filter(Boolean).join(', '), 280),
      price:Math.max(0, Number(item.price ?? item.rent) || 0),
      image:photoUrl(rawImage, local),
      propertyType:txt(item.propertyType || item.type || item.listingType, 60),
      amenities:amenities.filter(v => typeof v === 'string').map(a => txt(a, 40)).filter(Boolean).slice(0, 6),
      verified:local ? item.verified === true : item.propertyVerified === true || item.listingVerified === true || status === 'verified',
      landlordId:safeId(item.landlordId || item.hostId)
    };
  }
  function normaliseProfile(item) {
    if (!item || typeof item !== 'object') return null;
    const id = safeId(item.id || item.landlordId || item.hostId);
    const name = txt(item.name || item.fullName || item.displayName || item.landlordName, 120);
    if (!id || !name) return null;
    const verifiedStatus = txt(item.accountVerificationStatus || item.verificationStatus || item.status).toLowerCase();
    return {
      id, name,
      about:txt(item.about || item.bio || item.description, 1800),
      createdAt:txt(item.createdAt || item.joinedAt, 80),
      responseTime:txt(item.responseTime, 60),
      photo:photoUrl(item.photo || item.profilePhoto || item.avatar || ''),
      verified:verifiedStatus === 'approved' || verifiedStatus === 'verified'
    };
  }
  function publicProfile(id, visible) {
    const feed = window.NYSC_PUBLIC_LANDLORDS;
    if (feed && Array.isArray(feed.items)) return normaliseProfile(feed.items.find(v => safeId(v?.id || v?.landlordId || v?.hostId) === id));
    // Optional embedded public landlord object from a backend listing record.
    const matched = visible.find(item => safeId(item.landlordId || item.hostId) === id);
    if (!matched) return null;
    if (matched.landlord && typeof matched.landlord === 'object') {
      return normaliseProfile({ ...matched.landlord, id });
    }
    if (txt(matched.landlordName)) {
      return normaliseProfile({id, name:matched.landlordName, accountVerificationStatus:matched.landlordVerificationStatus, createdAt:matched.landlordCreatedAt, responseTime:matched.landlordResponseTime, about:matched.landlordAbout, photo:matched.landlordPhoto});
    }
    return null;
  }
  function formattedSince(date) {
    if (!date) return '—';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 2000 || parsed > new Date()) return '—';
    return new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}).format(parsed);
  }
  let profile = null;
  let listingContext = '';
  function resolveData() {
    const visible = publicProperties();
    const matchedListing = fromListing ? visible.find(item => safeId(item.id) === fromListing) : null;
    let id = requestedLandlord || safeId(matchedListing?.landlordId || matchedListing?.hostId);
    const hasPublicLandlords = window.NYSC_PUBLIC_LANDLORDS && Array.isArray(window.NYSC_PUBLIC_LANDLORDS.items);
    const hasPublicProperties = window.NYSC_PUBLIC_ACCOMMODATIONS && Array.isArray(window.NYSC_PUBLIC_ACCOMMODATIONS.items);
    // Never use design preview identities when public backend records are present.
    if (preview && !hasPublicLandlords && !hasPublicProperties) {
      if (!id) id = fromListing ? (previewListingOwners[fromListing] || '') : previewId;
      const owner = previewOwners[id];
      if (owner) return {profile:owner.profile,properties:owner.properties,listing:fromListing || (owner.properties[0]?.id || '')};
    }
    const landlord = publicProfile(id, visible);
    if (!landlord) return null;
    const properties = visible.filter(item => safeId(item.landlordId || item.hostId) === landlord.id).map(item => normaliseProperty(item)).filter(Boolean);
    return {profile:landlord,properties,listing:matchedListing?.id || ''};
  }
  function addPropertyCard(item) {
    const card = create('a','lp-property-card');
    card.href = `member-listing-details.html?id=${encodeURIComponent(item.id)}`;
    card.setAttribute('aria-label',`View ${item.title} listing details`);
    const photo = create('div','lp-property-photo');
    if (item.image) {
      const img = create('img'); img.src = item.image; img.alt = item.title; img.loading = 'lazy';
      img.addEventListener('error', () => {img.remove();photo.prepend(create('div','lp-no-photo','Property photograph unavailable'));});
      photo.append(img);
    } else photo.append(create('div','lp-no-photo','Property photograph unavailable'));
    if (item.verified) {
      const badge = create('span','lp-photo-badge');badge.append(symbol('lp-badge'),create('span','','Verified Lodge'));photo.append(badge);
    }
    if (item.propertyType) photo.append(create('span','lp-photo-type',item.propertyType));
    const body = create('div','lp-property-body');
    body.append(create('p','lp-property-price',item.price ? `₦${item.price.toLocaleString('en-NG')} / yr` : 'Price not provided'));
    body.append(create('h3','lp-property-title',item.title));
    const address = create('p','lp-property-address');address.append(symbol('mh-pin'),create('span','',item.location || 'Location not provided'));body.append(address);
    const list = create('div','lp-amenity-list');item.amenities.forEach(a => list.append(create('span','',a)));
    body.append(list);card.append(photo,body);
    return card;
  }
  function render() {
    const data = resolveData();
    $('lpContent').hidden = !data;
    $('lpUnavailable').hidden = !!data;
    if (!data) return;
    profile = data.profile;
    listingContext = data.listing;
    const back = $('lpBack');
    back.href = listingContext ? `member-listing-details.html?id=${encodeURIComponent(listingContext)}` : 'member-listings.html';
    $('lpName').textContent = profile.name;
    document.title = `${profile.name} | Landlord Profile | NYSC Connect`;
    $('lpVerification').hidden = !profile.verified;
    $('lpSince').textContent = profile.joinedYear && Number.isInteger(profile.joinedYear) && profile.joinedYear >= 2000 && profile.joinedYear <= new Date().getFullYear() ? String(profile.joinedYear) : formattedSince(profile.createdAt);
    $('lpResponse').textContent = profile.responseTime || '—';
    $('lpAbout').textContent = profile.about || 'No description available.';
    const initials = profile.name.split(/\s+/).filter(Boolean).map(word => word[0]).slice(0, 2).join('').toUpperCase();
    $('lpInitials').textContent = initials || 'L';
    const avatar = $('lpAvatarImage');
    avatar.hidden = !profile.photo;
    $('lpInitials').hidden = !!profile.photo;
    if (profile.photo) avatar.src = profile.photo; else avatar.removeAttribute('src');
    avatar.onerror = () => {avatar.hidden = true;$('lpInitials').hidden = false;};
    $('lpCount').textContent = `${data.properties.length} Active Listing${data.properties.length === 1 ? '' : 's'}`;
    const container = $('lpProperties');container.replaceChildren(...data.properties.map(addPropertyCard));
    $('lpNoListings').hidden = data.properties.length > 0;
  }
  const dialog = $('lpDialog');
  function showDialog(title, message) {
    $('lpDialogTitle').textContent = title;
    $('lpDialogBody').replaceChildren(create('p','',message));
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open','');
  }
  $('lpDialogClose').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click', e => {if(e.target === dialog)dialog.close();});
  $('lpSendMessage').addEventListener('click', () => {
    if (!profile) return;
    try {
      window.NYSC_OPEN_MEMBER_CHAT({landlordId: profile.id, listingId: listingContext});
    } catch (_) { showDialog('Send Message', 'Unable to open the conversation. Please try again.'); }
  });
  const shell = $('lpShell');
  function closeNav() {shell.classList.remove('is-menu-open');$('lpCover').hidden = true;$('lpOpenMenu').setAttribute('aria-expanded','false');}
  $('lpOpenMenu').addEventListener('click', () => {const open = !shell.classList.contains('is-menu-open');shell.classList.toggle('is-menu-open',open);$('lpCover').hidden = !open;$('lpOpenMenu').setAttribute('aria-expanded',String(open));});
  $('lpCover').addEventListener('click',closeNav);
  document.addEventListener('keydown', e => {if (e.key === 'Escape')closeNav();});
  document.querySelectorAll('[data-feature]').forEach(btn => btn.addEventListener('click', () => {const label = btn.dataset.feature;showDialog(label,`${label} is not available until the relevant service is connected.`);closeNav();}));
  window.addEventListener('nysc:landlords-updated',render);
  window.addEventListener('nysc:accommodations-updated',render);
  render();
})();
