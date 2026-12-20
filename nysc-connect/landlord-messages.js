/* NYSC Connect landlord messaging frontend.
 * Local screenshot reference conversations appear ONLY on file:// and localhost.
 * They are not real users, enquiries, uploads or appointments and MUST NOT be
 * published as genuine records. Deployed environments without a messaging API
 * start with an empty inbox. Replace the read/write adapter with an authorised
 * server messaging service before enabling delivery, moderation or scheduling.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'nyscLandlordMessageThreadsV1';
  const isLocalPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const cover = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
  // UI/UX screenshot copy. Used locally for visual frontend testing only.
  const referenceThreads = [
    {id:'emeka',name:'Emeka Okafor',avatar:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',online:true,stamp:'10:45 AM',ref:'#KUB-22',unread:0,lastUpdated:500,previewText:'Is the 2-bedroom flat in Kubwa still available...',property:{title:'2-Bedroom Flat in Kubwa',name:'2-Bedroom Flat, Kubwa',address:'Phase 4, Near NYSC Secretariat',location:'Kubwa',price:450000,ref:'#KUB-22',cover,reference:true},messages:[
      {id:'e1',from:'contact',text:'Is the 2-bedroom flat in kubwa still available for inspection?',time:'10:15 AM'},
      {id:'e2',from:'landlord',text:'Hello Emeka! Yes, it is still available. Would you like to schedule a visit for tomorrow?',time:'10:20 AM'},
      {id:'e3',from:'contact',text:'Yes please, that would be great. Does 2PM work for you?',time:'10:22 AM'}],files:[{name:'Property_Rules.pdf',meta:'1.2 MB • Jun 12',kind:'pdf',reference:true},{name:'Kitchen_View.jpg',meta:'2.4 MB • Today',kind:'image',reference:true}]},
    {id:'amina',name:'Amina Yusuf',avatar:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',stamp:'Yesterday',ref:'',unread:0,lastUpdated:400,messages:[{id:'a1',from:'contact',text:"Thank you for the verification details. I'll get back...",time:'Yesterday'}]},
    {id:'chidi',name:'Chidi Azikiwe',avatar:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80',stamp:'Tuesday',ref:'',unread:0,lastUpdated:300,messages:[{id:'c1',from:'contact',text:'The payment for the first month h',time:'Tuesday'}]},
    {id:'tolu',name:'Tolu Adebayo',avatar:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&q=80',stamp:'Mon',ref:'',unread:2,lastUpdated:200,messages:[{id:'t1',from:'contact',text:"Can I send my guarantor's details via email or here?",time:'Mon'}]},
    {id:'fatima',name:'Fatima Lawal',avatar:'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',stamp:'Jun 12',ref:'',unread:0,lastUpdated:100,messages:[{id:'f1',from:'contact',text:'The lease agreement looks good.',time:'Jun 12'}]}
  ];
  const workspace = $('msgWorkspace');
  const serverThreads = window.NYSC_LANDLORD_MESSAGES?.threads;
  const parsed = (() => { try { const result = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(result) ? result : null; } catch (_) { return null; }})();
  // Local-only previews are never stored by simply opening the page.
  let threads = Array.isArray(serverThreads) ? serverThreads : (isLocalPreview ? (parsed || structuredClone(referenceThreads)) : []);
  let selected = null;
  let filter = 'all';
  let pendingAttachment = null;
  let dialogAction = null;
  const safeText = value => String(value == null ? '' : value);
  const safeURL = value => { try { const url = new URL(safeText(value)); return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''; } catch (_) { return ''; } };
  const safePhoto = value => /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(safeText(value)) ? safeText(value) : safeURL(value);
  function node(tag, className='', text) { const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=safeText(text);return e; }
  function icon(name) { const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('aria-hidden','true');const u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#m-'+name);e.append(u);return e; }
  function save() {
    if (!isLocalPreview) return false;
    try {localStorage.setItem(key,JSON.stringify(threads));return true;} catch (_) {showDialog('Information','Your browser could not save this change.');return false;}
  }
  function activeThread() {return threads.find(t=>t.id===selected) || null;}
  function preview(t) { const items=Array.isArray(t.messages)?t.messages:[];return t.previewText || (items.length?items[items.length-1].text||items[items.length-1].fileName||'':''); }
  function avatarImage(t) {const wrap=node('span','msg-avatar');const src=safeURL(t.avatar);if(src){const im=node('img');im.src=src;im.alt='';im.loading='lazy';im.onerror=()=>{im.remove();wrap.textContent=safeText(t.name).slice(0,1)};wrap.append(im);}else wrap.textContent=safeText(t.name).slice(0,1);return wrap;}
  function timeLabel(t) {return t.stamp || 'Today';}
  function showDialog(title, message, opts={}) {
    const dialog=$('msgDialog');$('msgDialogTitle').textContent=title;$('msgDialogText').textContent=message;
    $('msgDialogFields').replaceChildren();dialogAction=opts.onConfirm || null;
    $('msgDialogConfirm').textContent=opts.confirmText || 'Close';$('msgDialogCancel').hidden=!opts.onConfirm;
    if(opts.field){ const l=node('label','',opts.field.label);l.htmlFor='msgDialogInput';const input=node(opts.field.type==='textarea'?'textarea':'input');input.id='msgDialogInput';input.required=Boolean(opts.field.required);if(input.tagName==='INPUT')input.type=opts.field.type||'text';input.placeholder=opts.field.placeholder||'';$('msgDialogFields').append(l,input);}
    if(!dialog.open)dialog.showModal();
  }
  $('msgDialogCancel').addEventListener('click',()=>$('msgDialog').close());
  $('msgDialogForm').addEventListener('submit',e=>{
    e.preventDefault(); const input=$('msgDialogInput');
    if(input && !input.reportValidity())return;
    const action=dialogAction; $('msgDialog').close(); dialogAction=null;
    if(action)action(input?.value?.trim()||'');
  });
  function listThreads(){
    const host=$('msgThreads');host.replaceChildren();
    let items=threads.filter(t=>!t.deleted);
    if(filter==='unread')items=items.filter(t=>Number(t.unread)>0);
    if(filter==='recent')items=[...items].sort((a,b)=>Number(b.lastUpdated||0)-Number(a.lastUpdated||0));
    if(!items.length){host.append(node('p','msg-list-empty',filter==='unread'?'No unread messages.':'No conversations yet.'));return;}
    items.forEach(t=>{
      const btn=node('button','msg-thread'+(selected===t.id?' is-selected':'')+(t.unread?' is-unread':''));btn.type='button';btn.setAttribute('aria-label','Open conversation with '+t.name);btn.setAttribute('aria-pressed',String(selected===t.id));btn.append(avatarImage(t));
      const content=node('div','msg-thread-content');const heading=node('div','msg-thread-heading');heading.append(node('span','msg-thread-name',t.name),node('span','msg-thread-time',timeLabel(t)));content.append(heading,node('p','msg-thread-preview',preview(t)));
      const bottom=node('div','msg-thread-bottom');const label=node('span');if(t.ref)label.textContent=t.ref;if(t.online)label.prepend(node('span','msg-presence'));bottom.append(label);
      if(Number(t.unread)>0)bottom.append(node('span','msg-thread-unread',t.unread));
      content.append(bottom);btn.append(content);btn.addEventListener('click',()=>chooseThread(t.id));host.append(btn);
    });
  }
  function chooseThread(id){
    selected=id;const t=activeThread();if(t){t.unread=0;save();}workspace.classList.add('is-mobile-chat');workspace.classList.remove('is-details-open');
    listThreads();renderThread();
  }
  function propertyFor(t){
    const draftList=(()=>{try{const d=JSON.parse(localStorage.getItem('nyscLandlordPropertyDrafts')||'[]');return Array.isArray(d)?d:[];}catch(_){return [];}})();
    if(draftList.length){const property=t.propertyId?draftList.find(x=>x.id===t.propertyId):null;if(property){const status=window.NYSC_VERIFICATION_UI?.propertyState(property)||{};return {title:property.title||property.name||'Property',name:property.title||property.name||'Property',address:property.address||property.location||'',location:property.area||property.state||'',price:Number(property.price)||0,ref:t.ref||'',cover:safePhoto(property.photo||property.image),status:status.displayStatus||'draft',verified:Boolean(status.approved),reference:false,id:property.id};}}
    return t.property || null;
  }
  const price = n => '₦'+new Intl.NumberFormat('en-NG',{maximumFractionDigits:0}).format(Number(n)||0);
  function propertyStatus(property){
    if(property.reference && isLocalPreview)return 'AVAILABLE';
    return ({available:'AVAILABLE',approved:'APPROVED',review:'UNDER REVIEW',draft:'DRAFT',declined:'DECLINED',occupied:'OCCUPIED',paused:'PAUSED'})[property.status]||'UNDER REVIEW';
  }
  function referenceCard(t,property){const host=$('msgPropertyReference');host.replaceChildren();if(!property){host.hidden=true;return;}host.hidden=false;
    const image=node('img');image.src=property.cover||cover;image.alt='';image.onerror=()=>{image.style.visibility='hidden'};
    const info=node('span','msg-ref-copy');info.append(node('b','',property.title),node('small','',`Ref: ${property.ref||'—'} • ${price(property.price)}/yr`));host.append(image,info,icon('arrow'));
    host.onclick=()=>{workspace.classList.toggle('is-details-open');};
  }
  function addBubble(host,msg){const outgoing=msg.from==='landlord';const bubble=node('article','msg-bubble'+(outgoing?' msg-outgoing':''));bubble.append(node('p','',msg.text||''));if(msg.fileName){
      if(msg.dataUrl && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(msg.dataUrl)){const a=node('a','msg-bubble-file',msg.fileName);a.href=msg.dataUrl;a.download=msg.fileName;bubble.append(a);}else bubble.append(node('span','msg-bubble-file',msg.fileName));
    }bubble.append(node('time','',msg.time||''));host.append(bubble);
  }
  function renderThread(){const t=activeThread();const host=$('msgBubbles');host.replaceChildren();
    $('msgMenu').hidden=true;$('msgMenuToggle').setAttribute('aria-expanded','false');
    if(!t){$('msgContactAvatar').replaceChildren();$('msgContactName').textContent='';$('msgContactPresence').hidden=true;$('msgPropertyReference').hidden=true;$('msgPropertyBody').replaceChildren();$('msgSharedFiles').replaceChildren();$('msgComposer').hidden=true;host.append(node('div','msg-no-thread','Choose a conversation to get started.'));return;}
    $('msgContactAvatar').replaceChildren();const src=safeURL(t.avatar);if(src){const img=node('img');img.src=src;img.alt='';img.onerror=()=>{img.remove();$('msgContactAvatar').textContent=t.name.charAt(0)};$('msgContactAvatar').append(img);}else $('msgContactAvatar').textContent=safeText(t.name).charAt(0);
    $('msgContactName').textContent=t.name;$('msgContactPresence').hidden=!t.online;
    const property=propertyFor(t);referenceCard(t,property);renderProperty(t,property);
    (t.messages||[]).forEach(m=>addBubble(host,m));if(!(t.messages||[]).length)host.append(node('div','msg-no-message','No messages yet.'));
    $('msgComposer').hidden=false;
    $('msgComposer').classList.toggle('is-blocked',!!t.blocked);
    $('msgText').disabled=!!t.blocked;$('msgSend').disabled=!!t.blocked;$('msgBlockLabel').textContent=t.blocked?'Unblock Contact':'Block Contact';
    requestAnimationFrame(()=>{$('msgChatScroll').scrollTop=$('msgChatScroll').scrollHeight;});
  }
  function renderProperty(t,p){const host=$('msgPropertyBody');host.replaceChildren();const files=$('msgSharedFiles');files.replaceChildren();
    if(!p){host.append(node('p','msg-file-empty','No property linked to this conversation.'));$('msgViewAllFiles').hidden=true;return;}
    const panel=node('div','msg-property-card');const imageWrap=node('div','msg-property-image');const img=node('img');img.src=p.cover||cover;img.alt='Property photograph';img.onerror=()=>{img.style.opacity='0'};imageWrap.append(img,node('span','msg-listing-pill',propertyStatus(p)));panel.append(imageWrap);
    const info=node('div','msg-property-info');info.append(node('p','msg-property-name',p.name||p.title),node('p','',p.address||p.location));const row=node('div','msg-property-price');row.append(node('strong','',price(p.price)),node('small','','per annum'));info.append(row);panel.append(info);host.append(panel);
    const perks=node('div','msg-perks');const verified=Boolean((p.reference&&isLocalPreview)||p.verified);const verifiedBox=node('div','msg-perk');if(verified)verifiedBox.append(icon('badge'));verifiedBox.append(node('span','',verified?'Verified Listing':'Pending verification'));const roadBox=node('div','msg-perk');roadBox.append(icon('location'),node('span','','5 min to Road'));perks.append(verifiedBox);if(p.reference&&isLocalPreview)perks.append(roadBox);host.append(perks);
    const buttons=node('div','msg-property-buttons');const link=node('a','', 'View Listing');link.href=p.id?'landlord-property-status.html?id='+encodeURIComponent(p.id):'landlord-listings.html';const schedule=node('button','', 'Schedule Inspection');schedule.type='button';schedule.onclick=()=>{try{sessionStorage.setItem('nyscLandlordInspectionContext',JSON.stringify({thread:t,property:p}));}catch(_){/* The schedule page can also resolve the thread by ID. */}if(isLocalPreview)save();window.location.href='landlord-schedule-inspection.html?thread='+encodeURIComponent(t.id);};buttons.append(link,schedule);host.append(buttons);
    const data=Array.isArray(t.files)?t.files:[];$('msgViewAllFiles').hidden=!data.length;
    if(!data.length){files.append(node('p','msg-file-empty','No shared files yet.'));return;}
    data.slice(0,t.allFiles?data.length:2).forEach(file=>{const b=node('button','msg-file-row');b.type='button';const ficon=node('span','msg-file-icon'+(file.kind==='pdf'?' pdf':''));ficon.append(icon(file.kind==='pdf'?'pdf':'image'));const detail=node('span','msg-file-info');detail.append(node('strong','',file.name),node('small','',file.meta||''));b.append(ficon,detail);b.onclick=()=>{
      if(file.dataUrl&&/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(file.dataUrl)){const a=document.createElement('a');a.href=file.dataUrl;a.download=file.name;a.click();}
      else showDialog('Shared Files','This file cannot be opened until actual file storage is connected.');
    };files.append(b);});
  }
  function clearAttachment(){pendingAttachment=null;$('msgFileInput').value='';$('msgAttachment').hidden=true;$('msgAttachment').textContent='';}
  $('msgFileInput').addEventListener('change',event=>{const file=event.target.files?.[0];if(!file)return;
    if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type)){clearAttachment();showDialog('Attachment','Choose a JPG, PNG, WebP or PDF file.');return;}
    if(file.size>500000){clearAttachment();showDialog('Attachment','Choose a file smaller than 500 KB for browser storage. Larger files require backend upload support.');return;}
    const reader=new FileReader();reader.onload=()=>{pendingAttachment={name:file.name,kind:file.type==='application/pdf'?'pdf':'image',dataUrl:reader.result};$('msgAttachment').textContent=file.name+'  ×';$('msgAttachment').hidden=false;};reader.onerror=()=>showDialog('Attachment','This file could not be read.');reader.readAsDataURL(file);
  });
  $('msgAttachment').addEventListener('click',clearAttachment);
  $('msgComposer').addEventListener('submit',e=>{e.preventDefault();const t=activeThread();if(!t||t.blocked)return;
    const content=$('msgText').value.trim();if(!content&&!pendingAttachment)return;
    if(!isLocalPreview){showDialog('Messages','Sending messages requires a connected messaging service. No message has been delivered.');return;}
    const d=new Date();const entry={id:'message-'+d.getTime(),from:'landlord',text:content,time:d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:true})};
    if(pendingAttachment){entry.fileName=pendingAttachment.name;entry.dataUrl=pendingAttachment.dataUrl;t.files=[...(t.files||[]),{name:pendingAttachment.name,meta:'Local file',kind:pendingAttachment.kind,dataUrl:pendingAttachment.dataUrl}];}
    t.messages=[...(t.messages||[]),entry];t.previewText=content||entry.fileName;t.stamp='Now';t.lastUpdated=Date.now();
    if(!save()){t.messages.pop();return;}
    $('msgText').value='';clearAttachment();listThreads();renderThread();
    showDialog('Message saved','Your reply is saved in this browser only. It has not been delivered to a corps member.');
  });
  $('msgText').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('msgComposer').requestSubmit();}});
  $('msgEmojiToggle').addEventListener('click',()=>$('msgEmojiList').hidden=!$('msgEmojiList').hidden);
  $('msgEmojiList').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{$('msgText').value+=btn.textContent;$('msgEmojiList').hidden=true;$('msgText').focus();}));
  $('msgMenuToggle').addEventListener('click',()=>{const menu=$('msgMenu');menu.hidden=!menu.hidden;$('msgMenuToggle').setAttribute('aria-expanded',String(!menu.hidden));});
  document.addEventListener('click',event=>{if(!event.target.closest('.msg-menu-wrap')){$('msgMenu').hidden=true;$('msgMenuToggle').setAttribute('aria-expanded','false');}});
  document.querySelectorAll('[data-menu-action]').forEach(b=>b.addEventListener('click',()=>{
    $('msgMenu').hidden=true;const t=activeThread();if(!t)return;
    if(!isLocalPreview){showDialog('Conversation actions','Reporting, blocking and deleting conversations require the connected messaging service. No action has been submitted.');return;}
    if(b.dataset.menuAction==='report')showDialog('Report Contact','Describe why you want to report this contact.',{confirmText:'Save Report',field:{label:'Reason',type:'textarea',required:true},onConfirm:value=>{t.localReport=value;save();showDialog('Report Contact','This report is saved locally. It has not been submitted to a moderation team.');}});
    if(b.dataset.menuAction==='block'){t.blocked=!t.blocked;save();renderThread();return;}
    if(b.dataset.menuAction==='delete')showDialog('Delete Chat','Delete this conversation from this browser?',{confirmText:'Delete Chat',onConfirm:()=>{threads=threads.filter(x=>x.id!==t.id);save();selected=threads[0]?.id||null;listThreads();renderThread();}});
  }));
  $('msgViewAllFiles').addEventListener('click',()=>{const t=activeThread();if(!t)return;t.allFiles=!t.allFiles;$('msgViewAllFiles').textContent=t.allFiles?'Show Less':'View All Files';renderProperty(t,propertyFor(t));});
  $('msgInfoToggle').addEventListener('click',()=>workspace.classList.toggle('is-details-open'));
  $('msgCloseDetails').addEventListener('click',()=>workspace.classList.remove('is-details-open'));
  $('msgBack').addEventListener('click',()=>workspace.classList.remove('is-mobile-chat','is-details-open'));
  document.querySelectorAll('[data-msg-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.msgFilter;document.querySelectorAll('[data-msg-filter]').forEach(x=>{const active=x===b;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active));});listThreads();}));
  document.querySelectorAll('[data-info]').forEach(b=>b.addEventListener('click',()=>showDialog(b.dataset.info,b.dataset.info==='Settings'?'Manage your personal details from your Profile.':'For account assistance, contact NYSC Connect through the official support channels.')));
  $('msgNotifications').addEventListener('click',()=>showDialog('Notifications','No notifications to display.'));
  if(threads.length){const requested=new URLSearchParams(location.search).get('thread');selected=threads.find(t=>String(t.id)===requested)?.id||threads[0].id;}
  listThreads();renderThread();
  window.addEventListener('storage',e=>{if(e.key!==key||!isLocalPreview)return;try{const x=JSON.parse(e.newValue||'[]');if(Array.isArray(x)){threads=x;if(!activeThread())selected=threads[0]?.id||null;listThreads();renderThread();}}catch(_){/* ignore invalid storage */}});
})();
