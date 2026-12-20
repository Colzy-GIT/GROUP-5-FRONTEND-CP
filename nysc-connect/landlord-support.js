/* NYSC Connect landlord support frontend.
 * Without a verified support service, support requests are SESSION-ONLY drafts;
 * attachments are not uploaded, delivery is never claimed, and screenshot
 * example tickets appear only in local development previews.
 * Integration contract documented in SUPPORT_BACKEND_INTEGRATION.md.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const preview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const bridge = () => window.NYSC_LANDLORD_SUPPORT && typeof window.NYSC_LANDLORD_SUPPORT === 'object' ? window.NYSC_LANDLORD_SUPPORT : {};
  function readJSON(store,key,fallback){try {const parsed=JSON.parse(store.getItem(key)||'null');return parsed ?? fallback;}catch(_){return fallback;}}
  const account = window.NYSC_LANDLORD_PROFILE || readJSON(localStorage,'nyscLandlordProfile',{}) || {};
  const pending = readJSON(sessionStorage,'nyscLandlordPendingContact',{}) || {};
  const savedName = (()=>{try{return localStorage.getItem('nyscLandlordDisplayName')||'';}catch(_){return '';}})();
  const name = String(account.fullName||pending.fullName||savedName||(preview?'David':'Landlord')).trim();
  $('suLandlordName').textContent = name.split(/\s+/)[0] || 'Landlord';
  const dialog = $('suDialog');
  function alertInfo(title,message) {
    $('suDialogTitle').textContent=title;
    $('suDialogText').textContent=message;
    if(!dialog.open)dialog.showModal();
  }
  $('suClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  $('suBell').addEventListener('click',()=>alertInfo('Notifications','No notifications to display.'));
  $('suHelp').addEventListener('click',()=>alertInfo('Contact Support','Submit a Support Request using the form on this page.'));
  $('suCompose').addEventListener('click',()=>{
    const email=String(bridge().email||'').trim();
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      window.location.href=`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('NYSC Connect landlord support')}`;
      return;
    }
    alertInfo('Email Support','A verified support email address has not been configured yet.');
  });
  $('suCall').addEventListener('click',()=>{
    const tel=String(bridge().phone||'').replace(/[^\d+]/g,'');
    if(/^\+?\d{7,15}$/.test(tel)){window.location.href='tel:'+tel;return;}
    alertInfo('Phone Support','A verified support phone number has not been configured yet.');
  });

  const storageKey='nyscLandlordSupportDrafts';
  const getDrafts=()=>{const items=readJSON(sessionStorage,storageKey,[]);return Array.isArray(items)?items.filter(v=>v&&typeof v==='object'):[];};
  function feedback(message,error=false){const node=$('suFeedback');node.hidden=false;node.textContent=message;node.classList.toggle('is-error',error);}
  const selected=[];
  const sizeLimit=5*1024*1024;
  function attachmentsList(){
    const region=$('suFileList');region.replaceChildren();
    selected.forEach((file,i)=>{
      const item=document.createElement('div');item.className='su-file-item';
      const name=document.createElement('span');name.textContent=`${file.name} (${(file.size/1024/1024).toFixed(2)} MB)`;
      const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label',`Remove ${file.name}`);
      remove.addEventListener('click',()=>{selected.splice(i,1);attachmentsList();});item.append(name,remove);region.append(item);
    });
  }
  function addFiles(files) {
    const allowed=['application/pdf','image/png','image/jpeg'];
    let error='';
    for (const file of files) {
      if(!allowed.includes(file.type) && !/\.(pdf|png|jpe?g)$/i.test(file.name)){error='Only PDF, PNG or JPG attachments are accepted.';continue;}
      if(file.size>sizeLimit){error='Each attachment must be 5 MB or smaller.';continue;}
      if(selected.length>=5){error='You can attach up to five files.';break;}
      if(selected.some(other=>other.name===file.name && other.size===file.size))continue;
      selected.push(file);
    }
    attachmentsList();
    if(error)feedback(error,true);
  }
  $('suFiles').addEventListener('change',e=>{addFiles(Array.from(e.target.files||[]));e.target.value='';});
  const drop=$('suDrop');
  drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('suFiles').click();}});
  for(const eventName of ['dragenter','dragover'])drop.addEventListener(eventName,e=>{e.preventDefault();drop.classList.add('dragging');});
  for(const eventName of ['dragleave','drop'])drop.addEventListener(eventName,e=>{e.preventDefault();drop.classList.remove('dragging');});
  drop.addEventListener('drop',e=>addFiles(Array.from(e.dataTransfer?.files||[])));

  const propertySelect=$('suProperty');
  const propertyRecords=Array.isArray(window.NYSC_LANDLORD_PROPERTIES?.items)?window.NYSC_LANDLORD_PROPERTIES.items:readJSON(localStorage,'nyscLandlordPropertyDrafts',[]);
  const properties=Array.isArray(propertyRecords)?propertyRecords.filter(p=>p&&typeof p==='object'):[];
  properties.forEach(p=>{
    const option=document.createElement('option');option.value=String(p.id||'');
    option.textContent=[p.title,p.area||p.neighbourhood||p.address].filter(Boolean).join(', ') || 'Property';
    if(option.value)propertySelect.appendChild(option);
  });
  const requestedId=new URLSearchParams(location.search).get('propertyId');
  if(requestedId && Array.from(propertySelect.options).some(opt=>opt.value===requestedId))propertySelect.value=requestedId;
  else if(properties.length===1 && properties[0].id)propertySelect.value=String(properties[0].id);
  else if(preview && properties.length===0){
    // This screenshot placeholder is NOT a genuine property record.
    const sample=document.createElement('option');sample.value='';sample.textContent='Modern Luxury Apartment, Victoria Island';propertySelect.replaceChildren(sample);
  }

  const sampleTickets=[
    {subject:'Property Verification',id:'#TKT-09412',status:'In Progress'},
    {subject:'Listing Update Delay',id:'#TKT-09388',status:'Resolved'},
    {subject:'Messaging Bug',id:'#TKT-09254',status:'Closed'}
  ];
  let showAll=false;
  const statusClasses={'In Progress':'su-status-progress','Resolved':'su-status-resolved','Closed':'su-status-closed','Draft':'su-status-draft'};
  function renderTickets(){
    const serviceTickets=Array.isArray(bridge().tickets)?bridge().tickets.filter(t=>t && typeof t==='object'):null;
    const localDrafts=getDrafts().map(d=>({subject:d.subject,id:'Saved in this browser session',status:'Draft'}));
    const items=serviceTickets || [...localDrafts,...(preview?sampleTickets:[])];
    const visible=showAll?items:items.slice(0,3);
    const list=$('suTicketRows');list.replaceChildren();
    if(items.length===0){const empty=document.createElement('p');empty.className='su-ticket-empty';empty.textContent='No support tickets to display.';list.appendChild(empty);}
    visible.forEach(t=>{
      const row=document.createElement('div');row.className='su-ticket-row';
      const details=document.createElement('div');const subject=document.createElement('strong');subject.textContent=String(t.subject||'Support Request').slice(0,160);
      const id=document.createElement('small');id.textContent=t.id ? `${t.status==='Draft'?'':'ID: '}${String(t.id).slice(0,70)}` : '';
      details.append(subject,id);
      const status=document.createElement('span');const statusText=String(t.status||'In Progress');
      status.className='su-status '+(statusClasses[statusText]||'su-status-progress');status.textContent=statusText;
      row.append(details,status);list.append(row);
    });
    $('suViewAll').hidden=false;
    $('suViewAll').textContent=showAll && items.length>3?'Show Less':'View All';
  }
  $('suViewAll').addEventListener('click',()=>{
    const count=Array.isArray(bridge().tickets)?bridge().tickets.length:getDrafts().length+(preview?sampleTickets.length:0);
    if(count<=3){alertInfo('Recent Tickets',count?'All available tickets are displayed.':'No support tickets to display.');return;}
    showAll=!showAll;renderTickets();
  });
  renderTickets();
  window.addEventListener('nysc:support-updated',renderTickets);

  $('suRequestForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const subject=$('suSubject').value.trim();const description=$('suDescription').value.trim();
    if(!subject){$('suSubject').focus();feedback('Please enter a subject.',true);return;}
    if(!description){$('suDescription').focus();feedback('Please enter a description.',true);return;}
    const priority=document.querySelector('input[name="priority"]:checked')?.value||'Low';
    const request={category:$('suCategory').value,propertyId:propertySelect.value||null,subject,description,priority,files:selected.slice()};
    const service=bridge();
    if(typeof service.submitRequest==='function'){
      $('suSubmit').disabled=true;
      try{
        // The backend must authenticate, validate, upload attachments and create
        // a ticket before returning a confirmed submitted result.
        const result=await service.submitRequest(request);
        if(result && result.submitted===true && typeof result.ticketId==='string' && result.ticketId.trim()){
          feedback('Support request submitted successfully. Ticket ID: '+result.ticketId);
          $('suRequestForm').reset();selected.length=0;attachmentsList();
          window.dispatchEvent(new Event('nysc:support-updated'));
        }else feedback('The support service did not confirm submission. Your request has not been sent.',true);
      }catch(_){feedback('The support request could not be submitted. Please try again later.',true);}
      finally{$('suSubmit').disabled=false;}
      return;
    }
    try{
      const draft={category:request.category,propertyId:request.propertyId,subject,description,priority,attachments:selected.map(file=>({name:file.name,size:file.size,type:file.type})),savedAt:new Date().toISOString()};
      const drafts=getDrafts();drafts.unshift(draft);sessionStorage.setItem(storageKey,JSON.stringify(drafts.slice(0,20)));
      feedback('Saved as a local draft. This request has not been sent to support. Attachments have not been uploaded.');
      renderTickets();
    }catch(_){feedback('Unable to save this draft in the current browser session. The request has not been sent.',true);}
  });
})();
