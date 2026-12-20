/* Property submission summary, rendered from the saved landlord listing record.
   Backend integration: a review status and official reference must come from the server.
   The local reference is a browser record identifier, not proof of external receipt. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const key='nyscLandlordPropertyDrafts';
  const query=new URLSearchParams(location.search);
  const id=query.get('id')||'';
  function readItems(){try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:[];}catch{return [];}}
  const record=readItems().find(item=>String(item.id)===id&&item.publishRequested===true);
  $('scTrackStatus').href=id?`landlord-property-status.html?id=${encodeURIComponent(id)}`:'landlord-listings.html';
  function safeText(value){return String(value??'').trim();}
  function set(id,value){$(id).textContent=safeText(value);}
  const money=n=>'₦'+new Intl.NumberFormat('en-NG',{maximumFractionDigits:0}).format(Number(n)||0);
  function fmtDate(timestamp){if(!timestamp||!Number.isFinite(Number(timestamp)))return 'Date unavailable';return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Africa/Lagos'}).format(new Date(Number(timestamp)))+' WAT';}
  function photoSrc(s){if(typeof s!=='string')return '';if(/^https:\/\//i.test(s)||/^data:image\/(?:jpeg|png|webp);base64,/i.test(s))return s;return '';}
  function showNotice(title,message){set('scNoticeHeading',title);set('scNoticeText',message);$('scNotice').showModal();}
  $('scNoticeClose').addEventListener('click',()=>$('scNotice').close());
  $('scBell').addEventListener('click',()=>showNotice('Notifications','You can check your latest property updates in My Listings.'));
  document.querySelectorAll('[data-sc-notice]').forEach(button=>button.addEventListener('click',()=>showNotice(button.dataset.scNotice,button.dataset.scNotice==='Support'?'Contact NYSC Connect using the official support contact options.':button.dataset.scNotice==='Settings'?'Your account details can be managed from your profile.':'Open the landlord messaging section to view enquiries.')));
  try{const c=JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'{}');const n=c.fullName||localStorage.getItem('nyscLandlordDisplayName');if(n){set('scUserName',String(n).trim().split(/\s+/)[0]);}}catch{}
  if(!record){
    $('scContent').innerHTML='<section class="sc-missing"><h1>Listing not found</h1><p>This submission record is not available. Open My Listings to select an existing property.</p><a class="sc-btn sc-btn-green" href="landlord-listings.html">Go to My Listings</a></section>';
    return;
  }
  const reviewState=safeText(record.reviewStatus||'').toLowerCase();
  const inReview=['in-review','under-review','reviewing','under_review'].includes(reviewState);
  const reviewed=['approved','verified'].includes(reviewState);
  const denied=['rejected','declined'].includes(reviewState);
  const stage=reviewed||denied?3:inReview?2:1;
  const status=reviewed?'Approved':denied?'Review Completed':inReview?'Under Official Review':'Pending Review';
  set('scStatusBadge',status);
  $('scStatusBadge').prepend((()=>{const el=document.createElementNS('http://www.w3.org/2000/svg','svg');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#sc-clock');el.append(use);return el;})());
  if(reviewed)$('scStatusBadge').classList.add('is-approved');
  if(denied)$('scStatusBadge').classList.add('is-denied');
  const reference=safeText(record.submissionReference)||'PROP-'+safeText(record.id).replace(/[^a-zA-Z0-9]/g,'').slice(-14).toUpperCase();
  const submitted=Number(record.submittedAt||record.updatedAt||record.createdAt)||null;
  set('scReference',reference);
  set('scSubmittedAt','Recorded '+fmtDate(submitted));
  set('scTimelineTime',fmtDate(submitted));
  set('scStepLabel',stage);
  const progress=Math.round(stage/3*100);
  set('scProgressText',`${progress}%`);
  const tag=document.createElement('small');tag.textContent='Complete';$('scProgressText').append(tag);
  $('scProgressFill').style.width=progress+'%';
  if(stage>=2){const el=$('scReviewStep');el.classList.add('is-completed');el.querySelector('.sc-step-dot').textContent='✓';set('scReviewMessage','Review in progress');}
  else{$('scReviewStep').classList.add('is-current');}
  if(stage===3){const el=$('scDecisionStep');el.classList.add('is-completed');el.querySelector('.sc-step-dot').textContent='✓';set('scDecisionMessage',status);}
  if(inReview){set('scHeroHeading','Listing Submitted for Verification');set('scHeroMessage',`Your listing for “${safeText(record.title)}” is now being reviewed by the NYSC Connect. This protects corps members and expedites verified host placement.`);}
  if(reviewed){set('scHeroHeading','Listing Verification Completed');set('scHeroMessage',`Your listing for “${safeText(record.title)}” has been approved. You can manage it from My Listings.`);}
  if(denied){set('scHeroHeading','Listing Review Completed');set('scHeroMessage',`A decision has been recorded for “${safeText(record.title)}”. Check My Listings for the current status.`);}
  if(!inReview&&!reviewed&&!denied){set('scHeroMessage',`Your listing for “${safeText(record.title)}” has been saved and marked for verification. You can follow its status in My Listings.`);}
  const name=safeText(record.title)||'Untitled property';
  const area=safeText(record.area||record.lga);
  const state=safeText(record.state);
  const neighbourhood=safeText(record.neighbourhood);
  const locationText=[neighbourhood,area,state].filter(Boolean).join(', ')||safeText(record.address)||'Location not specified';
  set('scPlace',locationText);$('scPlace').prepend((()=>{const el=document.createElementNS('http://www.w3.org/2000/svg','svg');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#sc-pin');el.append(use);return el;})());
  set('scListingType',safeText(record.listingType||record.type)||'Property');
  set('scPropertyTitle',name);
  set('scAddress',safeText(record.address)||locationText);
  set('scRent',money(record.price));
  const beds=record.bedrooms??record.beds;
  const baths=record.bathrooms??record.baths;
  set('scBeds',beds===0?'Studio':beds==null?'Not specified':`${beds} Bed${Number(beds)===1?'':'s'}`);
  set('scBaths',baths==null?'Not specified':`${baths} Bathroom${Number(baths)===1?'':'s'}`);
  set('scSuitable',safeText(record.suitableFor)||'Any');
  const nearby=safeText(record.landmark);set('scProximity',nearby||'Not specified');
  const pics=(Array.isArray(record.photos)?record.photos:[]).map(photoSrc).filter(Boolean);
  if(!pics.length&&record.photo&&photoSrc(record.photo))pics.push(photoSrc(record.photo));
  const chosen=pics[0]||'';
  if(chosen){$('scCover').src=chosen;$('scMobileCover').src=chosen;}
  else{$('scCover').alt='No property cover photograph';$('scMobileCover').alt='No property cover photograph';}
  set('scMobileStatus',status);
  set('scMobilePrice',money(record.price));const suffix=document.createElement('small');suffix.textContent=' / yr';$('scMobilePrice').append(suffix);
  set('scMobileTitle',name);set('scMobileLocation',locationText);
  set('scMobileBeds',beds==null?'—':beds+' Bed');
  set('scMobileBaths',baths==null?'—':baths+' Bath');
  set('scMobileSecurity',safeText(record.security)||'Not specified');
  set('scMediaCount',`(${pics.length} of 10)`);
  // Explicit photo tags follow the same order as record.photos. Older listings have no tags.
  const labels=Array.isArray(record.photoTags)?record.photoTags:[];
  pics.slice(0,8).forEach((source,i)=>{
    const box=document.createElement('div');box.className='sc-media-image';
    const img=document.createElement('img');img.src=source;img.loading='lazy';img.alt=`Property photograph ${i+1}`;
    const name=document.createElement('span');name.textContent=safeText(labels[i])||`Photo ${i+1}`;
    box.append(img,name);$('scMediaGrid').append(box);
  });
  if(!pics.length){const p=document.createElement('p');p.className='sc-no-photo';p.textContent='No property photographs available';$('scMediaGrid').append(p);}
  // Only display the reference design's >1080p validation label when all photographs actually pass.
  // Original files may be online or local data URLs, so dimensions are checked after image loading.
  const mediaImages=[...$('scMediaGrid').querySelectorAll('img')];
  const updateMediaResolution=()=>{
    if(!mediaImages.length){set('scMediaHint','No images to validate');return;}
    const loaded=mediaImages.filter(img=>img.complete&&img.naturalWidth>0&&img.naturalHeight>0);
    if(loaded.length===mediaImages.length&&loaded.every(img=>img.naturalHeight>1080)){
      set('scMediaHint','Validated resolution: >1080p');
    }else if(mediaImages.some(img=>img.complete&&img.naturalWidth===0)){
      set('scMediaHint','Image resolution not verified');
    }else if(loaded.length===mediaImages.length){
      set('scMediaHint','Some images are below 1080p');
    }else{
      set('scMediaHint','Checking image resolution');
    }
  };
  mediaImages.forEach(img=>{img.addEventListener('load',updateMediaResolution);img.addEventListener('error',updateMediaResolution);});
  updateMediaResolution();
  function createPdf(){
    // A self-contained PDF generator avoids depending on third-party scripts and works offline.
    // This is a summary of data saved in the browser; server-issued receipts must replace it after integration.
    const pdfText=(value)=>String(value??'').replace(/₦/g,'NGN ').replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[’]/g,"'").normalize('NFKD').replace(/[^\x20-\x7E]/g,'?').replace(/[\\()]/g,c=>'\\'+c);
    const ops=[];
    const text=(value,x,y,size=12,bold=false)=>ops.push(`BT /${bold?'F2':'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${pdfText(value)}) Tj ET`);
    ops.push('0.05 0.36 0.26 rg 0 786 595 56 re f');
    ops.push('1 1 1 rg');text('NYSC CONNECT',45,808,19,true);
    ops.push('0.12 0.18 0.15 rg');text('PROPERTY SUBMISSION SUMMARY',45,775,11,true);
    let y=743;
    const row=(label,value)=>{
      text(label,45,y,11,true);
      const words=String(value??'').split(/\s+/);
      const lines=[];let line='';
      for(const word of words){
        if(line&&`${line} ${word}`.length>44){lines.push(line);line=word;}
        else line=line?`${line} ${word}`:word;
      }
      if(line)lines.push(line);
      for(let i=0;i<Math.min(lines.length,3);i++)text(lines[i],210,y-i*14,11);
      y-=30+14*(Math.min(lines.length,3)-1);
    };
    row('Reference',reference);row('Status',status);row('Date recorded',fmtDate(submitted));
    y-=5;ops.push('0.8 0.86 0.81 RG 45 '+y+' m 545 '+y+' l S');y-=30;
    text('PROPERTY DETAILS',45,y,13,true);y-=30;
    row('Property',name);row('Location',locationText);row('Address',record.address||'Not specified');
    row('Listing type',record.listingType||record.type||'Not specified');row('Annual rent',`NGN ${new Intl.NumberFormat('en-NG').format(Number(record.price)||0)}`);
    row('Bedrooms',beds==null?'Not specified':beds);row('Bathrooms',baths==null?'Not specified':baths);
    row('Security',record.security||'Not specified');row('Tenant preference',record.suitableFor||'Any');row('Photographs',pics.length);
    y-=12;
    text('Keep this reference when contacting support about your property.',45,y,10);
    text('This PDF summarises a saved listing. It is not proof of official approval.',45,y-20,10);
    const content=ops.join('\n')+'\n';
    const enc=new TextEncoder();
    const objs=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      `<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`
    ];
    let body='%PDF-1.4\n', offsets=[0];
    for(let i=0;i<objs.length;i++){offsets.push(enc.encode(body).length);body+=`${i+1} 0 obj\n${objs[i]}\nendobj\n`;}
    const xref=enc.encode(body).length;
    body+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`;
    for(let i=1;i<offsets.length;i++)body+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
    body+=`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([enc.encode(body)],{type:'application/pdf'});
  }
  $('scDownload').addEventListener('click',()=>{
    try{
      const file=createPdf();const href=URL.createObjectURL(file);
      const link=document.createElement('a');link.href=href;link.download=`property-submission-${reference.replace(/[^a-z0-9_-]/gi,'')}.pdf`;
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),1500);
    }catch{showNotice('PDF not available','Your submission summary could not be downloaded. Please try again.');}
  });
})();
