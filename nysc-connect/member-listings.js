/* Corps member Listings. Screenshot-only sample properties render only on file/localhost.
 * On production, a trusted integration must provide:
 * window.NYSC_PUBLIC_ACCOMMODATIONS = { items: [...] };
 * Then dispatch the 'nysc:accommodations-updated' event.
 * The browser cannot independently approve or verify a property.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const create = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const svg = name => {
    const element = document.createElementNS('http://www.w3.org/2000/svg','svg');
    element.setAttribute('class','mh-icon');element.setAttribute('aria-hidden','true');
    const use=document.createElementNS('http://www.w3.org/2000/svg','use');
    use.setAttribute('href',`#mh-${name}`);element.append(use);return element;
  };
  const clean = value => typeof value === 'string' ? value.trim().slice(0,350) : '';
  const preview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const read = key => {try {const value=JSON.parse(localStorage.getItem(key));return Array.isArray(value)?value:[];}catch(_){return []}};
  const save = (key, value) => {try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(_){return false;}};
  const previewRecords = [
    {id:'design-royal-lodge',landlordId:'design-mr-joseph',title:'Royal Lodge',type:'self-contain',price:80000,location:'Ikeja, Lagos',image:'royal-lodge-preview.webp',verified:true},
    {id:'design-2-bedroom',landlordId:'design-owner-2-bedroom',title:'2 Bedroom Flat',type:'flat',price:250000,location:'Surulere, Lagos',image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',verified:true},
    {id:'design-mini-flat',landlordId:'design-owner-mini-flat',title:'Mini Flat',type:'mini-flat',price:200000,location:'Surulere, Lagos',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',verified:false},
    {id:'design-glorious-villa',landlordId:'design-owner-glorious-villa',title:'Glorious Villa',type:'flat',price:160000,location:'Agege, Lagos',image:'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=85',verified:false}
  ];
  function propertyType(item) {
    const raw=clean(item.propertyType||item.type||item.listingType||item.title||item.name).toLowerCase();
    if(/mini[\s-]?flat/.test(raw))return 'mini-flat';
    if(/self[\s-]?contain|self[\s-]?con|studio/.test(raw))return 'self-contain';
    if(/single room|room only|bedsit|rooms?/.test(raw))return 'rooms';
    if(/shared|corpers apartment/.test(raw))return 'rooms';
    return 'flat';
  }
  function normalise(item) {
    if (!item || typeof item!=='object') return null;
    const status=clean(item.status).toLowerCase();
    const approval=clean(item.reviewStatus||item.approvalStatus).toLowerCase();
    if(!['approved','verified'].includes(approval)||status!=='available'||item.publicVisible!==true)return null;
    const id=clean(String(item.id||'')), title=clean(item.title||item.name);
    if(!id||!title)return null;
    const photo=item.image||item.photo||(Array.isArray(item.photos)?(typeof item.photos[0]==='string'?item.photos[0]:item.photos[0]?.url):'');
    const safePhoto=clean(photo);
    const verified=item.listingVerified===true||item.propertyVerified===true||approval==='verified';
    return {id,title,type:propertyType(item),price:Math.max(0,Number(item.price??item.rent)||0),location:clean(item.location||item.address||[item.lga,item.state].filter(Boolean).join(', ')),image:/^(https?:\/\/|data:image\/)/i.test(safePhoto)?safePhoto:'',verified,landlordId:clean(String(item.landlordId||item.hostId||''))};
  }
  const sourceRecords=()=> {
    const data=window.NYSC_PUBLIC_ACCOMMODATIONS;
    return data&&Array.isArray(data.items)?data.items.map(normalise).filter(Boolean):preview?previewRecords:[];
  };
  let records=sourceRecords();
  const savedKey='nyscMemberSavedProperties';
  let saved=new Set(read(savedKey).filter(value=>typeof value==='string'));
  const url=new URLSearchParams(location.search);
  const allowedTypes=new Set(['all','rooms','self-contain','mini-flat','flat','shared']);
  const allowedBudgets=new Set(['any','under','middle']);
  const comingFromSearch=['q','type','budget','verified'].some(k=>url.has(k));
  // Keep the existing Search Accommodation screenshot's local examples reachable
  // after Find Listings, without changing the four-card Listings screenshot preview.
  if(preview && comingFromSearch && !(window.NYSC_PUBLIC_ACCOMMODATIONS && Array.isArray(window.NYSC_PUBLIC_ACCOMMODATIONS.items))) {
    records=records.concat([
      {id:'design-peace-haven',title:'Peace Haven Self-Contain Lodge',type:'self-contain',price:220000,location:'Garki 2, Abuja Municipal (AMAC)',image:'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85',verified:true},
      {id:'design-legacy-lodge',title:'Legacy Lodge Annex (Single Room)',type:'self-contain',price:180000,location:'Kubwa Express Bypass, Abuja',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85',verified:true}
    ]);
  }
  const initialType=allowedTypes.has(url.get('type'))?url.get('type'):'all';
  const initialBudget=allowedBudgets.has(url.get('budget'))?url.get('budget'):'any';
  const initialVerified=url.get('verified')==='1';
  let applied={type:initialType,budget:initialBudget,verified:initialVerified};
  let draft={...applied};
  // Match screenshot's *open, unsent* filter selections in local design previews.
  if (preview && !comingFromSearch) draft={type:'self-contain',budget:'any',verified:true};
  let query=clean(url.get('q')||'').toLowerCase();
  let tab='all';
  let open=!window.matchMedia('(max-width:790px)').matches;
  function typeMatches(item,type){
    if(type==='all')return true;
    if(type==='flat'||type==='flats')return item.type==='flat'||item.type==='mini-flat';
    if(type==='shared')return item.type==='rooms';
    return item.type===type;
  }
  function matchesQuery(item) {
    if(!query)return true;
    const terms=query.toLowerCase().replace(/[()\-]/g,' ').replace(/\s+/g,' ').trim();
    const haystack=[item.title,item.location,item.type].join(' ').toLowerCase().replace(/[()\-]/g,' ');
    if(terms.includes('self contain')&&terms.includes('abuja'))return item.type==='self-contain'&&haystack.includes('abuja');
    const words=terms.split(' ').filter(word=>word.length>2&&!['near','the','for','with','and'].includes(word));
    return words.length?words.every(word=>haystack.includes(word)):haystack.includes(terms);
  }
  function fits(item,filter,tabValue=tab){
    if(!typeMatches(item,tabValue)||!typeMatches(item,filter.type))return false;
    if(filter.budget==='under'&&!(item.price<150000))return false;
    if(filter.budget==='middle'&&!(item.price>=150000&&item.price<=300000))return false;
    if(filter.verified&&!item.verified)return false;
    if(!matchesQuery(item))return false;
    return true;
  }
  const filtered=(filter=applied)=>records.filter(item=>fits(item,filter));
  function toast(message) {
    const node=$('mlToast');node.textContent=message;node.hidden=false;
    clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.hidden=true,3400);
  }
  const dlg=$('mlDialog');
  function showDialog(title,nodes){$('mlDialogTitle').textContent=title;$('mlDialogBody').replaceChildren(...nodes);if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');}
  $('mlDialogClose').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  document.querySelectorAll('[data-feature]').forEach(button=>button.addEventListener('click',()=>{
    const feature=button.dataset.feature;const label={settings:'Settings'}[feature]||feature;
    showDialog(label,[create('p','',`${label} will be available when this section is connected to NYSC Connect.`)]);
    closeMenu();
  }));
  function toggleSaved(id){
    const before=new Set(saved);
    if(saved.has(id))saved.delete(id);else saved.add(id);
    if(!save(savedKey,[...saved])){saved=before;toast('Unable to save this accommodation in your browser.');return;}
    render();toast(saved.has(id)?'Accommodation saved':'Accommodation removed from saved');
  }
  function details(item) {
    // Open the dedicated property details screen with this selected listing.
    window.location.href = 'member-listing-details.html?id=' + encodeURIComponent(item.id);
  }
  function card(item){
    const article=create('article','ml-card');
    const photo=create('div','ml-picture');
    if(item.image){const image=create('img');image.src=item.image;image.alt=`${item.title} accommodation`;image.loading='lazy';image.addEventListener('error',()=>image.remove());photo.append(image);}
    photo.addEventListener('click',()=>details(item));
    const heart=create('button',`ml-heart${saved.has(item.id)?' is-saved':''}`);heart.type='button';heart.setAttribute('aria-label',`${saved.has(item.id)?'Remove':'Save'} ${item.title}`);heart.setAttribute('aria-pressed',String(saved.has(item.id)));heart.append(svg('heart'));
    heart.addEventListener('click',event=>{event.stopPropagation();toggleSaved(item.id);});photo.append(heart);
    const openButton=create('button','ml-open');openButton.type='button';openButton.setAttribute('aria-label',`View ${item.title}`);
    const title=create('span','ml-title',item.title);
    const address=create('span','ml-location');address.append(svg('pin'),create('span','',item.location||'Location not provided'));
    const rent=create('span','ml-rent',item.price?`₦${item.price.toLocaleString('en-NG')}`:'Price not provided');if(item.price)rent.append(create('small','','/year'));
    openButton.append(title,address,rent);openButton.addEventListener('click',()=>details(item));
    article.append(photo,openButton);return article;
  }
  function renderPanel(){
    document.querySelectorAll('#mlTypes button').forEach(button=>{const isSelected=button.dataset.type===draft.type;button.classList.toggle('is-selected',isSelected);button.setAttribute('aria-pressed',String(isSelected));});
    document.querySelectorAll('input[name="mlBudget"]').forEach(r=>{r.checked=r.value===draft.budget;});
    $('mlVerified').checked=draft.verified;
    $('mlApplyCount').textContent=String(filtered(draft).length);
    $('mlFilterPanel').hidden=!open;
    $('mlFilterTrigger').setAttribute('aria-expanded',String(open));
  }
  function render(){
    document.querySelectorAll('.ml-tabs button').forEach(button=>{const selected=button.dataset.tab===tab;button.classList.toggle('is-selected',selected);button.setAttribute('aria-pressed',String(selected));});
    const items=filtered();
    $('mlResultCount').textContent=String(items.length);
    $('mlCards').replaceChildren(...items.map(card));
    $('mlEmpty').hidden=items.length>0;
    const noFilters=tab==='all'&&applied.type==='all'&&applied.budget==='any'&&!applied.verified&&!query;
    $('mlEmptyHeading').textContent=noFilters?'No listings available yet':'No listings found';
    $('mlEmptyCopy').textContent=noFilters?'Approved properties will appear here when published.':'Try changing your filters.';
    renderPanel();
  }
  function clearFilters(){applied={type:'all',budget:'any',verified:false};draft={...applied};query='';try{window.history.replaceState({},'', 'member-listings.html');}catch(_){/* Isolated file previews may not have a navigable origin. */}render();}
  function closePanel(){open=false;renderPanel();}
  $('mlFilterTrigger').addEventListener('click',()=>{open=!open;renderPanel();});
  $('mlClosePanel').addEventListener('click',closePanel);
  document.querySelectorAll('.ml-tabs button').forEach(button=>button.addEventListener('click',()=>{tab=button.dataset.tab;render();}));
  document.querySelectorAll('#mlTypes button').forEach(button=>button.addEventListener('click',()=>{draft.type=button.dataset.type;renderPanel();}));
  document.querySelectorAll('input[name="mlBudget"]').forEach(button=>button.addEventListener('change',()=>{draft.budget=button.value;renderPanel();}));
  $('mlVerified').addEventListener('change',()=>{draft.verified=$('mlVerified').checked;renderPanel();});
  $('mlReset').addEventListener('click',clearFilters);
  $('mlResetEmpty').addEventListener('click',()=>{tab='all';clearFilters();});
  $('mlApply').addEventListener('click',()=>{applied={...draft};closePanel();render();});
  const shell=$('mhShell');
  function closeMenu(){shell.classList.remove('is-menu-open');$('mhCover').hidden=true;$('mhOpenMenu').setAttribute('aria-expanded','false');}
  $('mhOpenMenu').addEventListener('click',()=>{const isOpen=!shell.classList.contains('is-menu-open');shell.classList.toggle('is-menu-open',isOpen);$('mhCover').hidden=!isOpen;$('mhOpenMenu').setAttribute('aria-expanded',String(isOpen));});
  $('mhCover').addEventListener('click',closeMenu);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePanel();closeMenu();}});
  window.addEventListener('nysc:accommodations-updated',()=>{records=sourceRecords();render();});
  window.addEventListener('storage',e=>{if(e.key===savedKey){saved=new Set(read(savedKey).filter(v=>typeof v==='string'));render();}});
  render();
})();
