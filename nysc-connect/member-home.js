/* NYSC Connect member home.
 * The screenshots' sample cards are only displayed from local development URLs.
 * Live accommodation data must be supplied as an array in:
 * window.NYSC_PUBLIC_ACCOMMODATIONS = {items:[...]}
 * This frontend never publishes landlord browser drafts as verified properties.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const icon = name => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mh-icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#mh-${name}`);
    svg.append(use);
    return svg;
  };
  const preview = window.location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(window.location.hostname);
  const read = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return value === null ? fallback : value; }
    catch (_) { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  };
  const clean = value => typeof value === 'string' ? value.trim().slice(0, 250) : '';
  const normalisePlace = value => clean(value).toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  // Exact word/phrase match, not partial matches such as Niger in Nigeria.
  const containsPlace = (text, place) => {
    const haystack = normalisePlace(text);
    const needle = normalisePlace(place);
    return !!needle && (` ${haystack} `).includes(` ${needle} `);
  };
  const stateNames = window.NYSC_NIGERIA_LOCATIONS || {};
  const stateSelect = $('mhState');
  const lgaSelect = $('mhLga');
  Object.keys(stateNames).sort((a,b) => a.localeCompare(b)).forEach(name => {
    const label = name === 'Federal Capital Territory' ? 'Federal Capital Territory (FCT)' : name;
    stateSelect.add(new Option(label, name));
  });
  function populateLgas() {
    const lgas = stateNames[stateSelect.value] || [];
    lgaSelect.replaceChildren(new Option('All LGAs', ''));
    lgas.forEach(name => lgaSelect.add(new Option(name, name)));
    lgaSelect.disabled = !stateSelect.value;
  }
  function matchesLocation(record, selectedState, selectedLga) {
    if (!selectedState && !selectedLga) return true;
    const stateValue = record.state || record.location;
    const aliases = selectedState === 'Federal Capital Territory'
      ? ['Federal Capital Territory', 'FCT', 'Abuja'] : [selectedState];
    if (selectedState && !aliases.some(name => containsPlace(stateValue, name))) return false;
    if (!selectedLga) return true;
    const lgaValue = record.lga || record.location;
    const lgaAliases = selectedLga === 'Abuja Municipal Area Council'
      ? [selectedLga, 'AMAC', 'Abuja Municipal'] : [selectedLga];
    return lgaAliases.some(name => containsPlace(lgaValue, name));
  }

  const featureLabels = { settings: 'Settings', events: 'Events', help: 'Help Center', contact: 'Contact Us', privacy: 'Privacy Policy', terms: 'Terms of Service', download: 'Download App' };
  const previewProperties = [
    { id: 'design-2-bedroom', title: '2 Bedroom Flat', price: 250000, location: 'Allen Avenue, Ikeja, Lagos', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=780&q=85', features: ['2 Beds','Prepaid Meter','Gated'], response: 'Response < 1hr', badge: 'VERIFIED HOST', verifiedHost: true },
    { id: 'design-mini-flat', title: 'Mini Flat', price: 200000, location: 'Bode Thomas, Surulere, Lagos', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=780&q=85', features: ['1 Bed / Sitting','Water Running'], response: 'Response < 2hrs', badge: 'VERIFIED HOST', verifiedHost: true },
    { id: 'design-royal-lodge', title: 'Royal Lodge (Self-Con)', price: 80000, location: 'Ogba, Ikeja, Lagos', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=780&q=85', features: ['Tiled','Fenced','Security'], response: 'Response within 1 hr', badge: 'CORPER FRIENDLY' },
    { id: 'design-glorious-villa', title: 'Glorious Villa', price: 160000, location: 'Pen Cinema, Agege, Lagos', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=780&q=85', features: ['Shared Flat','Solar Power'], response: 'Response within 4 hrs', badge: 'FAST FILLING' }
  ];
  const acceptedBadges = new Set(['CORPER FRIENDLY', 'FAST FILLING']);
  function normalisePublic(item) {
    if (!item || typeof item !== 'object') return null;
    const status = clean(item.status).toLowerCase();
    const approved = ['approved','verified'].includes(clean(item.reviewStatus || item.approvalStatus).toLowerCase());
    if (!approved || item.publicVisible !== true || status !== 'available') return null;
    const id = clean(String(item.id || ''));
    const title = clean(item.title || item.name);
    if (!id || !title) return null;
    const features = Array.isArray(item.features) ? item.features.filter(x => typeof x === 'string').slice(0, 5).map(clean) : [];
    const photo = clean(item.image || item.photo || (Array.isArray(item.photos) ? (typeof item.photos[0] === 'string' ? item.photos[0] : item.photos[0]?.url) : ''));
    const badge = item.hostVerified === true ? 'VERIFIED HOST' : acceptedBadges.has(clean(item.badge).toUpperCase()) ? clean(item.badge).toUpperCase() : '';
    const state = clean(item.state || item.propertyState || item.stateName);
    const lga = clean(item.lga || item.localGovernmentArea || item.areaCouncil);
    return {
      id, title, price: Math.max(0, Number(item.price || item.rent) || 0),
      state, lga,
      location: clean(item.location || item.address || [lga, state].filter(Boolean).join(', ')),
      image: /^(https?:\/\/|data:image\/)/i.test(photo) ? photo : '', features,
      response: clean(item.responseTime || ''), badge, verifiedHost: item.hostVerified === true
    };
  }
  const publicSource = window.NYSC_PUBLIC_ACCOMMODATIONS;
  let records = publicSource && Array.isArray(publicSource.items)
    ? publicSource.items.map(normalisePublic).filter(Boolean)
    : preview ? previewProperties : [];
  let ids = new Set(records.map(x => x.id));
  let saved = new Set((() => { const a = read('nyscMemberSavedProperties', []); return Array.isArray(a) ? a.filter(id => typeof id === 'string') : []; })());
  const view = new URLSearchParams(window.location.search).get('view');
  const savedMode = view === 'saved';
  let filtersOpen = false;

  function displayName() {
    try {
      const name = (localStorage.getItem('nyscUserName') || '').trim();
      return name ? name.split(/\s+/)[0].slice(0, 35) : (preview ? 'Nelson' : 'Corps Member');
    } catch (_) { return preview ? 'Nelson' : 'Corps Member'; }
  }
  const hour = new Date().getHours();
  const salutation = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  $('mhGreeting').textContent = `${salutation}, ${displayName()} 👋`;
  if (view === 'accommodation' || savedMode) {
    document.querySelector('[data-nav="home"]').classList.remove('is-active');
    document.querySelector('[data-nav="accommodation"]').classList.add('is-active');
    $('mhCommunitySection').hidden = true;
    $('mhPropertiesTitle').textContent = savedMode ? 'Saved accommodation' : 'Popular in your area';
    if (view === 'accommodation') document.title = 'Accommodation | NYSC Connect';
    if (savedMode) document.title = 'Saved Accommodation | NYSC Connect';
  }

  function toast(message) {
    const el = $('mhToast');
    el.textContent = message;
    el.hidden = false;
    if (toast.timeout) clearTimeout(toast.timeout);
    toast.timeout = setTimeout(() => { el.hidden = true; }, 4000);
  }
  const dialog = $('mhDialog');
  function showDialog(title, elements) {
    $('mhDialogTitle').textContent = title;
    const body = $('mhDialogBody');
    body.replaceChildren(...elements);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  $('mhDialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll('[data-feature]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.feature;
    showDialog(featureLabels[key] || key, [make('p', '', `${featureLabels[key]} will be available when this section is connected to NYSC Connect.`)]);
    closeMenu();
  }));
  $('mhSafetyGuidelines').addEventListener('click', () => showDialog('Corps Member Accommodation Safety', [
    make('p', '', 'Always inspect lodges in daylight and keep transactions strictly within verified NYSC Connect partners.'),
    make('p', '', 'Confirm the property and landlord verification status before arranging a visit or making a payment.')
  ]));

  function communityCards() {
    const container = $('mhCommunities');
    container.replaceChildren();
    const communities = [
      {id:'lagos',name:'Lagos Main Community',count:'12.5k members • Active CDS groups',live:'Active CDS groups',symbol:'user',view:'community-feed.html?c=lagos',type:'join'},
      {id:'lagos-ikeja',name:'Ikeja CDS & Orientation',count:'8.2k members • Lagos Mainland',live:'Lagos Mainland',symbol:'play',view:'community-feed.html?c=lagos-ikeja',type:'view'}
    ];
    communities.forEach((data, index) => {
      const card = make('article', 'mh-community-card');
      const circ = make('span', `mh-community-symbol${index ? ' is-orange' : ''}`);circ.append(icon(data.symbol));
      const info = make('div'); info.append(make('strong','',data.name),make('p','',preview ? data.count : data.live));
      card.append(circ,info);
      if (preview) {
        const stack = make('span','mh-community-avatar-stack');
        [
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=75',
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=75',
          'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=80&q=75'
        ].forEach(url => { const img=make('img'); img.alt='';img.src=url;img.loading='lazy';stack.append(img); });
        stack.append(make('span','',index?'+14':'+8'));
        card.append(stack);
      }
      if (data.type === 'join') {
        const btn=make('button','mh-community-cta is-join','Join');btn.type='button';
        const state = () => { const joined=read('nyscJoinedCommunities',[]);return Array.isArray(joined) && joined.includes(data.id); };
        const update=()=>{const joined=state();btn.textContent=joined?'Joined':'Join';btn.classList.toggle('is-join',!joined);btn.setAttribute('aria-pressed',String(joined));};
        btn.addEventListener('click',()=>{
          const joined=read('nyscJoinedCommunities',[]);
          const ids=Array.isArray(joined)?joined.filter(x=>typeof x==='string'):[];
          const isJoining=!ids.includes(data.id);
          const next=isJoining?[...ids,data.id]:ids.filter(x=>x!==data.id);
          if (!write('nyscJoinedCommunities',next)) {toast('Unable to update community membership in this browser.');return;}
          const left=read('nyscExitedCommunities',[]);
          const exited=Array.isArray(left)?left.filter(x=>typeof x==='string' && x!==data.id):[];
          if(!isJoining) exited.push(data.id);
          write('nyscExitedCommunities',exited);
          update();toast(isJoining ? 'Joined Lagos Main Community' : 'Left Lagos Main Community');
        });update();card.append(btn);
      } else { const a=make('a','mh-community-cta','View');a.href=data.view;card.append(a); }
      container.append(card);
    });
  }
  communityCards();

  function savedCount() { $('mhSavedCount').textContent = String([...saved].filter(x => ids.has(x)).length); }
  function updateSaved(id) {
    if(saved.has(id)) saved.delete(id); else saved.add(id);
    if(!write('nyscMemberSavedProperties',[...saved])) { if(saved.has(id))saved.delete(id);else saved.add(id);toast('Unable to save your bookmark in this browser.');return; }
    render();
    toast(saved.has(id) ? 'Accommodation saved' : 'Accommodation removed from saved');
  }
  function details(record) {
    // Open the dedicated property details screen with this selected listing.
    window.location.href = 'member-listing-details.html?id=' + encodeURIComponent(record.id);
  }
  function card(record) {
    const article=make('article','mh-property');
    const media=make('div','mh-property-photo');
    if(record.image){const img=make('img');img.src=record.image;img.alt=`${record.title} interior`;img.loading='lazy';img.addEventListener('error',()=>img.remove());media.append(img);}
    const favourite=make('button',`mh-property-heart${saved.has(record.id)?' is-saved':''}`);favourite.type='button';favourite.setAttribute('aria-label',`${saved.has(record.id)?'Remove':'Save'} ${record.title}`);favourite.setAttribute('aria-pressed',String(saved.has(record.id)));favourite.append(icon('heart'));favourite.addEventListener('click',()=>updateSaved(record.id));media.append(favourite);
    if(record.badge){const badge=make('span',`mh-property-badge${record.badge==='FAST FILLING'?' is-orange':''}`,`${record.badge==='VERIFIED HOST'?'✓ ':record.badge==='FAST FILLING'?'● ': '✓ '}${record.badge}`);media.append(badge);}
    const info=make('div','mh-property-details');const top=make('div','mh-property-title-row');
    const heading=make('h3','mh-property-title',record.title);const price=make('span','mh-property-price',record.price?`₦${record.price.toLocaleString('en-NG')}`:'Contact for price');if(record.price)price.append(make('small','','/yr'));top.append(heading,price);info.append(top);
    const loc=make('p','mh-property-location');loc.append(icon('pin'),make('span','',record.location));info.append(loc);
    const tags=make('div','mh-property-features');record.features.forEach(feature=>tags.append(make('span','',feature)));info.append(tags);
    const footer=make('div','mh-property-bottom');footer.append(make('span','',record.response || ''));
    const more=make('button','','Details →');more.type='button';more.addEventListener('click',()=>details(record));footer.append(more);info.append(footer);
    article.append(media,info);return article;
  }
  function filteredItems() {
    const q=$('mhSearch').value.trim().toLowerCase();
    const state=stateSelect.value;
    const lga=lgaSelect.value;
    const maxValue=$('mhMaxRent').value;
    const max=maxValue===''?Infinity:Math.max(0,Number(maxValue));
    const verifiedOnly=$('mhVerifiedOnly').checked;
    const items=records.filter(item=>{
      if(savedMode&&!saved.has(item.id))return false;
      if(q && ![item.title,item.location,...item.features].join(' ').toLowerCase().includes(q))return false;
      if(!matchesLocation(item,state,lga))return false;
      if(item.price>max)return false;
      if(verifiedOnly&&!item.verifiedHost)return false;
      return true;
    });
    const sort=$('mhSort').value;
    if(sort==='lowest')items.sort((a,b)=>a.price-b.price);
    if(sort==='highest')items.sort((a,b)=>b.price-a.price);
    return items;
  }
  function hasActiveFilters() {
    return !!($('mhSearch').value.trim()||stateSelect.value||lgaSelect.value||$('mhMaxRent').value!==''||$('mhVerifiedOnly').checked);
  }
  function render() {
    const result=filteredItems();
    $('mhProperties').replaceChildren(...result.map(card));
    const noResult=result.length===0;
    $('mhEmpty').hidden=!noResult;
    if(noResult) {
      $('mhEmptyTitle').textContent=savedMode&&!saved.size?'No saved accommodation yet':hasActiveFilters()?'No accommodation matches your search':'No accommodation listings available yet';
      $('mhEmptyCopy').textContent=savedMode&&!saved.size?'Use the heart on any listing to save it here.':hasActiveFilters()?'Try changing the search or filter options.':'Please check back when verified properties have been published.';
      $('mhEmptyReset').hidden=!hasActiveFilters();
    }
    $('mhSortLabel').textContent=$('mhSort').selectedOptions[0].textContent;
    savedCount();
  }
  const update=()=>render();
  $('mhSearch').addEventListener('input',update);
  // Enter opens the full accommodation search without removing the homepage's instant filtering.
  $('mhSearch').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const query = $('mhSearch').value.trim();
      window.location.href = 'member-search.html' + (query ? '?q=' + encodeURIComponent(query) : '');
    }
  });
  stateSelect.addEventListener('change', () => { populateLgas(); render(); });
  lgaSelect.addEventListener('change', update);
  for (const id of ['mhMaxRent','mhSort','mhVerifiedOnly'])$(id).addEventListener(id==='mhSort'?'change':'input',update);
  const resetFilters=()=>{
    $('mhSearch').value='';stateSelect.value='';populateLgas();$('mhMaxRent').value='';$('mhSort').value='relevant';$('mhVerifiedOnly').checked=false;render();
  };
  $('mhClearFilters').addEventListener('click',resetFilters);
  $('mhEmptyReset').addEventListener('click',resetFilters);
  $('mhFilters').addEventListener('submit',e=>e.preventDefault());
  $('mhFilterButton').addEventListener('click',()=>{
    filtersOpen=!filtersOpen;
    $('mhFilters').hidden=!filtersOpen;
    $('mhFilterButton').setAttribute('aria-expanded',String(filtersOpen));
  });

  const shell=$('mhShell');
  function closeMenu(){shell.classList.remove('is-menu-open');$('mhCover').hidden=true;$('mhOpenMenu').setAttribute('aria-expanded','false');}
  $('mhOpenMenu').addEventListener('click',()=>{
    const open=!shell.classList.contains('is-menu-open');shell.classList.toggle('is-menu-open',open);$('mhCover').hidden=!open;$('mhOpenMenu').setAttribute('aria-expanded',String(open));
  });
  $('mhCover').addEventListener('click',closeMenu);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  // An authenticated integration can replace the public catalogue and notify the page.
  window.addEventListener('nysc:accommodations-updated', () => {
    const source = window.NYSC_PUBLIC_ACCOMMODATIONS;
    records = source && Array.isArray(source.items)
      ? source.items.map(normalisePublic).filter(Boolean) : preview ? previewProperties : [];
    ids = new Set(records.map(x => x.id));
    render();
  });
  render();
})();
