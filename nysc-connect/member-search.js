/* Corps member accommodation search, following the supplied UI/UX.
 * The screenshot's two example properties are only shown on localhost/file previews.
 * Production results must come from window.NYSC_PUBLIC_ACCOMMODATIONS.items.
 * All production properties require approved verification, available status and public visibility.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const svg = name => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    node.setAttribute('class', 'mh-icon');
    node.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#mh-${name}`);
    node.appendChild(use);
    return node;
  };
  const preview = window.location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value === null ? fallback : value; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const clean = value => typeof value === 'string' ? value.trim().slice(0, 350) : '';
  const demo = [
    {id:'design-peace-haven',landlordId:'design-mr-joseph',title:'Peace Haven Self-Contain Lodge',type:'self-contain',price:220000,location:'Garki 2, Abuja Municipal (AMAC)',image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85',amenity:'Borehole',tag:'8 mins walk to Area 11 PPA',verified:true,host:'Mr. Joseph',hostShort:'MJ',hostNote:'Active Landlord • 1hr reply'},
    {id:'design-legacy-lodge',landlordId:'design-alhaji-aminu',title:'Legacy Lodge Annex (Single Room)',type:'self-contain',price:180000,location:'Kubwa Express Bypass, Abuja',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85',amenity:'Fenced Compound',tag:'Fellow Corpers in Compound',verified:true,host:'Alhaji Aminu',hostShort:'AA',hostNote:'Member since 2023'}
  ];
  const types = new Set(['all', 'self-contain', 'mini-flat', 'flat', 'shared']);
  const budgets = new Set(['any', 'middle', 'under', 'above']);
  function normalise(item) {
    if (!item || typeof item !== 'object') return null;
    const status = clean(item.status).toLowerCase();
    const approval = clean(item.reviewStatus || item.approvalStatus).toLowerCase();
    if (!['approved', 'verified'].includes(approval) || item.publicVisible !== true || status !== 'available') return null;
    const title = clean(item.title || item.name);
    const id = clean(String(item.id || ''));
    if (!title || !id) return null;
    const rawType = clean(item.propertyType || item.type).toLowerCase();
    let type = 'flat';
    if (/self[\s-]?contain|single room|studio/.test(rawType)) type = 'self-contain';
    else if (/mini/.test(rawType)) type = 'mini-flat';
    else if (/shared|corper/.test(rawType)) type = 'shared';
    const img = clean(item.image || item.photo || (Array.isArray(item.photos) ? (typeof item.photos[0] === 'string' ? item.photos[0] : item.photos[0]?.url) : ''));
    return {id,title,type,price:Math.max(0,Number(item.price ?? item.rent) || 0),location:clean(item.location || item.address),image:/^(https?:\/\/|data:image\/)/i.test(img)?img:'',amenity:clean(item.amenity || (Array.isArray(item.features)?item.features[0]:'')),tag:clean(item.tag || ''),verified:item.listingVerified === true || item.propertyVerified === true || approval === 'verified',host:clean(item.hostName || item.landlordName || ''),hostShort:'',hostNote:clean(item.hostNote || ''),landlordId:clean(String(item.landlordId||item.hostId||''))};
  }
  const sourceData = () => {
    const source = window.NYSC_PUBLIC_ACCOMMODATIONS;
    return source && Array.isArray(source.items) ? source.items.map(normalise).filter(Boolean) : preview ? demo : [];
  };
  let records = sourceData();
  const urlQuery = new URLSearchParams(window.location.search).get('q');
  const startsWithScreenshot = preview && urlQuery === null;
  const initial = {type:startsWithScreenshot?'self-contain':'all',budget:startsWithScreenshot?'middle':'any',verified:startsWithScreenshot};
  let applied = {...initial};
  let draft = {...initial};
  let appliedQuery = urlQuery !== null ? clean(urlQuery) : startsWithScreenshot ? 'Self Contain in Abuja Municipal (AMAC)' : '';
  $('msQuery').value = appliedQuery;
  let recent = read('nyscAccommodationRecentSearches', []);
  if (!Array.isArray(recent)) recent = [];
  recent = recent.filter(x=>typeof x === 'string' && x.length <= 120).slice(0,6);
  if (preview && !recent.length) recent = ['2 Bedroom Flat in Abuja', 'Lagos main community', 'Pharmacy near me'];
  let panelOpen = true;
  const greetingName = (() => { try { return (localStorage.getItem('nyscUserName')||'').trim().split(/\s+/)[0].slice(0,35) || (preview?'Nelson':'Corps Member'); } catch (_) { return preview?'Nelson':'Corps Member'; } })();
  const hour = new Date().getHours();
  $('mhGreeting').textContent = `${hour<12?'Good Morning':hour<17?'Good Afternoon':'Good Evening'}, ${greetingName} 👋`;
  const toast = message => {
    const node = $('msToast'); node.textContent=message; node.hidden=false;
    clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.hidden=true,3800);
  };
  // Sidebar mirrors the member homepage, including its non-implemented sections.
  const shell = $('mhShell');
  const closeMenu = () => {shell.classList.remove('is-menu-open');$('mhCover').hidden=true;$('mhOpenMenu').setAttribute('aria-expanded','false');};
  $('mhOpenMenu').addEventListener('click',()=>{const open=!shell.classList.contains('is-menu-open');shell.classList.toggle('is-menu-open',open);$('mhCover').hidden=!open;$('mhOpenMenu').setAttribute('aria-expanded',String(open));});
  $('mhCover').addEventListener('click',closeMenu);
  const dialog=$('msDialog');
  const showDialog=(title,nodes)=>{ $('msDialogTitle').textContent=title;$('msDialogBody').replaceChildren(...nodes);if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');};
  $('msDialogClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  document.querySelectorAll('[data-feature]').forEach(button=>button.addEventListener('click',()=>{
    const label=({settings:'Settings'})[button.dataset.feature]||'This section';
    showDialog(label,[el('p','',`${label} are not available yet.`)]);closeMenu();
  }));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();closePanel();}});
  $('msInspectionCriteria').addEventListener('click',()=>showDialog('NYSC Community Verification',[
    el('p','','Every lodge with the green badge has been physically inspected by CDS housing teams to guarantee secure burglar-proof gates, constant water, and genuine ownership.')
  ]));
  const savedKey='nyscMemberSavedProperties';
  let saved = new Set((()=>{const list=read(savedKey,[]);return Array.isArray(list)?list.filter(x=>typeof x==='string'):[];})());
  const isMatch=(item,query)=>{
    if(!query)return true;
    const q=query.toLowerCase().replace(/[()\-]/g,' ').replace(/\s+/g,' ').trim();
    if(q==='self contain')return item.type==='self-contain';
    if(q==='mini flat')return item.type==='mini-flat';
    if(q==='shared apartment')return item.type==='shared';
    const raw=[item.title,item.location,item.type,item.host,item.amenity,item.tag].join(' ').toLowerCase().replace(/[()\-]/g,' ');
    // The reference's long example is a property type plus geographical region search.
    if(q.includes('self contain')&&q.includes('abuja'))return item.type==='self-contain'&&raw.includes('abuja');
    const words=q.split(/\s+/).filter(x=>x.length>2&&!['near','the','for','with'].includes(x));
    return words.length?words.every(x=>raw.includes(x)):raw.includes(q);
  };
  const fits=(item,filter,query)=>{
    if(filter.type!=='all' && item.type!==filter.type) return false;
    if(filter.budget==='middle' && !(item.price>=150000&&item.price<=300000))return false;
    if(filter.budget==='under' && !(item.price<150000))return false;
    if(filter.budget==='above' && !(item.price>300000))return false;
    if(filter.verified&&!item.verified)return false;
    return isMatch(item,query);
  };
  const filtered=(filter=applied,query=appliedQuery)=>records.filter(item=>fits(item,filter,query));
  const typeLabel={'all':'All','self-contain':'Self Contain','mini-flat':'Mini Flat','flat':'Flat (1-2 Bed)','shared':'Shared Corpers Apartment'};
  const budgetLabel={any:'Any Budget',middle:'₦150k - ₦300k/yr',under:'Under ₦150,000',above:'Above ₦300,000'};
  function updateDraftPanel(){
    document.querySelectorAll('#msTypeOptions button').forEach(btn=>{
      const selected=btn.dataset.type===draft.type;
      btn.classList.toggle('is-selected',selected);btn.setAttribute('aria-pressed',String(selected));
    });
    document.querySelectorAll('input[name="msBudget"]').forEach(radio=>{radio.checked=radio.value===draft.budget;});
    $('msVerified').checked=draft.verified;
    const number=Number(draft.type!=='all')+Number(draft.budget!=='any')+Number(draft.verified);
    $('msFilterNumber').textContent=String(number);
    $('msFilterNumber').hidden=number===0;
    $('msApplyCount').textContent=String(filtered(draft,clean($('msQuery').value)).length);
  }
  function renderChips(){
    const wrap=$('msChips');wrap.replaceChildren();
    const add=(label,field,reset)=>{
      const button=el('button','ms-chip',label);button.type='button';button.setAttribute('aria-label',`Remove ${label} filter`);button.append(svg('close'));
      button.addEventListener('click',()=>{applied[field]=reset;draft={...applied};render();});wrap.append(button);
    };
    if(applied.type!=='all')add(typeLabel[applied.type],'type','all');
    if(applied.budget!=='any')add(budgetLabel[applied.budget],'budget','any');
    if(applied.verified)add('Verified Only','verified',false);
    $('msClearAll').hidden=applied.type==='all' && applied.budget==='any' && !applied.verified && !appliedQuery;
  }
  function details(item) {
    // Open the dedicated property details screen with this selected listing.
    window.location.href = 'member-listing-details.html?id=' + encodeURIComponent(item.id);
  }
  function toggleSaved(id){
    const previous=new Set(saved);
    if(saved.has(id))saved.delete(id);else saved.add(id);
    if(!write(savedKey,[...saved])){saved=previous;toast('Unable to save the bookmark in this browser.');return;}
    toast(saved.has(id)?'Accommodation saved':'Accommodation removed from saved');
  }
  function card(item){
    const box=el('article','ms-property');
    const photo=el('div','ms-photo');
    if(item.image){const img=el('img');img.src=item.image;img.alt=`${item.title} interior`;img.loading='lazy';img.addEventListener('error',()=>img.remove());photo.append(img);}
    if(item.verified){const badge=el('span','ms-image-badge');badge.append(svg('shield'),document.createTextNode('Verified Lodge'));photo.append(badge);}
    if(item.tag){const tag=el('span','ms-image-tag',item.tag);photo.append(tag);}
    const inner=el('div','ms-property-content');const price=el('div','ms-price-line');
    price.append(el('strong','',item.price?`₦${item.price.toLocaleString('en-NG')}`:'Contact for price'),el('span','','/ year'));
    if(item.amenity)price.append(el('span','ms-amenity',item.amenity));
    inner.append(price,el('h4','',item.title));
    const address=el('p','ms-property-address');address.append(svg('pin'),el('span','',item.location));inner.append(address);
    const landlord=el('div','ms-landlord');
    const profileUrl=item.landlordId ? `member-landlord-profile.html?landlord=${encodeURIComponent(item.landlordId)}&listing=${encodeURIComponent(item.id)}` : '';
    const avatar=el(profileUrl?'a':'span',`ms-avatar${item.hostShort==='AA'?' is-amber':''}`,item.hostShort||item.host.split(/\s+/).map(p=>p[0]||'').join('').slice(0,2)||'NY');
    if(profileUrl){avatar.href=profileUrl;avatar.setAttribute('aria-label',`View ${item.host||'landlord'} profile`);}
    const info=el('div','ms-landlord-name');
    const name=el(profileUrl?'a':'b',profileUrl?'ms-landlord-profile-link':'',item.host||'Landlord');
    if(profileUrl)name.href=profileUrl;
    info.append(name,el('small','',item.hostNote));
    const detailsButton=el('button','','View Details');detailsButton.type='button';detailsButton.addEventListener('click',()=>details(item));
    landlord.append(avatar,info,detailsButton);inner.append(landlord);box.append(photo,inner);return box;
  }
  function render(){
    const items=filtered();$('msResults').replaceChildren(...items.map(card));
    $('msEmpty').hidden=items.length>0;$('msResultCount').textContent=String(items.length);
    const noFilters = applied.type==='all'&&applied.budget==='any'&&!applied.verified&&!appliedQuery;
    $('msEmptyTitle').textContent=noFilters?'No accommodation listings available yet':'No accommodation listings found';
    $('msEmptyCopy').textContent=noFilters?'Verified accommodation listings will appear here when published.':'Try changing your search or filters.';
    $('msEmptyReset').hidden=noFilters;
    const current=appliedQuery.toLowerCase();$('msResultArea').textContent=current.includes('amac')||current.includes('abuja municipal')?'AMAC':current.includes('abuja')?'Abuja':current.includes('lagos')?'Lagos':'All Areas';
    renderChips();updateDraftPanel();
  }
  function renderRecent(){
    const wrap=$('msRecentList');wrap.replaceChildren();
    if(!recent.length){wrap.append(el('p','ms-no-recent','No recent searches yet'));return;}
    recent.forEach((value,index)=>{
      const row=el('div','ms-recent-item');row.append(svg('clock'));
      const find=el('button','',value);find.type='button';find.addEventListener('click',()=>{$('msQuery').value=value;appliedQuery=value;render();});
      const clear=el('button');clear.type='button';clear.setAttribute('aria-label',`Remove ${value}`);clear.append(svg('close'));
      clear.addEventListener('click',()=>{recent.splice(index,1);write('nyscAccommodationRecentSearches',recent);renderRecent();});row.append(find,clear);wrap.append(row);
    });
  }
  const storeSearch=query=>{
    const value=clean(query);
    if(!value)return;
    recent=[value,...recent.filter(x=>x.toLowerCase()!==value.toLowerCase())].slice(0,6);
    write('nyscAccommodationRecentSearches',recent);renderRecent();
  };
  function closePanel(){panelOpen=false;$('msFilterPanel').hidden=true;$('msFilterTrigger').setAttribute('aria-expanded','false');}
  function openPanel(){panelOpen=true;draft={...applied};$('msFilterPanel').hidden=false;$('msFilterTrigger').setAttribute('aria-expanded','true');updateDraftPanel();}
  $('msFilterTrigger').addEventListener('click',()=>panelOpen?closePanel():openPanel());
  $('msClosePanel').addEventListener('click',closePanel);
  document.querySelectorAll('#msTypeOptions button').forEach(button=>button.addEventListener('click',()=>{if(types.has(button.dataset.type))draft.type=button.dataset.type;updateDraftPanel();}));
  document.querySelectorAll('input[name="msBudget"]').forEach(input=>input.addEventListener('change',()=>{if(budgets.has(input.value))draft.budget=input.value;updateDraftPanel();}));
  $('msVerified').addEventListener('change',()=>{draft.verified=$('msVerified').checked;updateDraftPanel();});
  const resetFilters=()=>{applied={type:'all',budget:'any',verified:false};draft={...applied};$('msQuery').value='';appliedQuery='';render();};
  $('msResetAll').addEventListener('click',resetFilters);
  $('msResetBottom').addEventListener('click',resetFilters);
  $('msClearAll').addEventListener('click',resetFilters);
  $('msEmptyReset').addEventListener('click',resetFilters);
  $('msApply').addEventListener('click',()=>{applied={...draft};appliedQuery=clean($('msQuery').value);storeSearch(appliedQuery);render();closePanel();});
  $('msSearchForm').addEventListener('submit',event=>{
    event.preventDefault();
    const query=clean($('msQuery').value);
    appliedQuery=query;applied={...draft};storeSearch(query);
    const next=new URLSearchParams();
    if(query)next.set('q',query);
    if(applied.type!=='all')next.set('type',applied.type);
    if(applied.budget!=='any')next.set('budget',applied.budget);
    if(applied.verified)next.set('verified','1');
    window.location.href='member-listings.html'+(next.toString()?'?'+next.toString():'');
  });
  $('msQueryClear').addEventListener('click',()=>{$('msQuery').value='';appliedQuery='';render();});
  $('msQuery').addEventListener('input',()=>updateDraftPanel());
  $('msClearRecent').addEventListener('click',()=>{recent=[];write('nyscAccommodationRecentSearches',[]);renderRecent();});
  document.querySelectorAll('#msPopular button').forEach(button=>button.addEventListener('click',()=>{
    const value=button.textContent.trim();$('msQuery').value=value;appliedQuery=value;
    const match={'Self Contain':'self-contain','Mini Flat':'mini-flat','Shared Apartment':'shared'}[value];
    applied={type:match||'all',budget:'any',verified:false};draft={...applied};storeSearch(value);render();closePanel();
  }));
  window.addEventListener('nysc:accommodations-updated',()=>{records=sourceData();render();});
  renderRecent();render();
})();
