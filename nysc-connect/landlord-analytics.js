(() => {
  'use strict';
  // Integration contract for the backend team:
  // Set window.NYSC_LANDLORD_ANALYTICS before this script runs with:
  // viewsByDate: [{date:'YYYY-MM-DD', views: Number}],
  // inquiriesByDate: [{date:'YYYY-MM-DD', count: Number}],
  // payments: [{date:'YYYY-MM-DD', amount: Number}],
  // units: [{occupied: Boolean, count: Number}],
  // memberName: String.
  // No fabricated views, enquiries, occupancy, or earnings are generated.
  const $ = id => document.getElementById(id);
  const source = (window.NYSC_LANDLORD_ANALYTICS && typeof window.NYSC_LANDLORD_ANALYTICS === 'object')
    ? window.NYSC_LANDLORD_ANALYTICS : {};
  const events = {
    views: Array.isArray(source.viewsByDate) ? source.viewsByDate : [],
    inquiries: Array.isArray(source.inquiriesByDate) ? source.inquiriesByDate : [],
    payments: Array.isArray(source.payments) ? source.payments : [],
    units: Array.isArray(source.units) ? source.units : []
  };
  const fmt = new Intl.NumberFormat('en-NG');
  const naira = new Intl.NumberFormat('en-NG', {style:'currency',currency:'NGN',maximumFractionDigits:0});
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const dayCode = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const addDays = (date, offset) => {const next = new Date(date);next.setDate(next.getDate() + offset);return next;};
  const startDay = days => dayCode(addDays(today, -(days-1)));
  const endDay = dayCode(today);
  function validDate(text) {return typeof text==='string' && /^\d{4}-\d{2}-\d{2}$/.test(text);}
  function sumWithin(items, days, field, offset = 0) {
    const begin = dayCode(addDays(today, -((days-1) + offset)));
    const end = dayCode(addDays(today, -offset));
    return items.reduce((sum, row) => {
      if (!row || !validDate(row.date) || row.date < begin || row.date > end) return sum;
      const val = Number(row[field]);
      return Number.isFinite(val) && val > 0 ? sum + val : sum;
    }, 0);
  }
  function countUnits() {
    let total = 0, occupied = 0;
    for (const entry of events.units) {
      if (!entry) continue;
      const count = Number(entry.count ?? 1);
      if (!Number.isFinite(count) || count <= 0) continue;
      total += count;
      if (entry.occupied === true || entry.status === 'occupied') occupied += count;
    }
    return {total, occupied, vacant: Math.max(0, total - occupied), percent: total ? Math.round(occupied/total*100) : null};
  }
  function trend(current, previous, noun) {
    if (current === 0) return `No ${noun} recorded`;
    if (previous <= 0) return `${fmt.format(current)} ${noun} in this period`;
    const delta = Math.round((current-previous)/previous * 100);
    return `${delta > 0 ? '+' : ''}${delta}% compared with previous period`;
  }
  function getWeek() {
    const monday = addDays(today, -(today.getDay()+6)%7);
    return Array.from({length:7}, (_,i) => {
      const date = dayCode(addDays(monday,i));
      const value = events.views.reduce((sum,item) => sum + (item && item.date===date && Number.isFinite(Number(item.views)) ? Math.max(0,Number(item.views)) : 0),0);
      return {date, day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i], value};
    });
  }
  let exportSnapshot = null;
  function update() {
    const days = Number($('anaRange').value) || 30;
    const views = sumWithin(events.views, days, 'views');
    const enquiries = sumWithin(events.inquiries, days, 'count');
    const earnings = sumWithin(events.payments, days, 'amount');
    const units = countUnits();
    $('anaTotalViews').textContent=fmt.format(views);
    $('anaInquiries').textContent=fmt.format(enquiries);
    $('anaEarnings').textContent=naira.format(earnings);
    $('anaViewsTrend').textContent=trend(views,sumWithin(events.views,days,'views',days),'views');
    $('anaInquiriesTrend').textContent=trend(enquiries,sumWithin(events.inquiries,days,'count',days),'inquiries');
    $('anaOccupancy').textContent=units.percent===null?'—':`${units.percent}%`;
    $('anaUnitsLine').textContent=units.total?`${fmt.format(units.occupied)} of ${fmt.format(units.total)} units occupied`:'No rental units recorded';
    $('anaTotalUnits').textContent=`${fmt.format(units.total)} total rental ${units.total===1?'unit':'units'}`;
    $('anaDonutPercent').textContent=units.percent===null?'—':`${units.percent}%`;
    $('anaOccupiedUnits').textContent=`${fmt.format(units.occupied)} ${units.occupied===1?'unit':'units'}`;
    $('anaAvailableUnits').textContent=`${fmt.format(units.vacant)} ${units.vacant===1?'unit':'units'}`;
    const donut=$('anaDonut');
    donut.style.setProperty('--ana-occupied',`${units.percent ?? 0}%`);
    donut.setAttribute('aria-label',units.percent===null?'Occupancy not available':`${units.percent}% of units occupied`);
    if(units.percent===null) donut.classList.add('ana-no-units'); else donut.classList.remove('ana-no-units');
    const week=getWeek();
    const max=Math.max(0,...week.map(x=>x.value));
    const bars=$('anaBars');bars.replaceChildren();
    const labels=$('anaDayLabels');labels.replaceChildren();
    for(const item of week){
      const bar=document.createElement('div');bar.className='ana-bar';
      if(item.value===0)bar.classList.add('is-empty');
      bar.style.height= item.value ? `${Math.max(4,Math.round((item.value/max)*94))}%` : '4px';
      bar.title=`${item.day}: ${fmt.format(item.value)} views`;
      bars.append(bar);
      const label=document.createElement('div');label.className='ana-day';
      const title=document.createElement('b');title.textContent=item.day;
      const amount=document.createElement('span');amount.textContent=fmt.format(item.value);
      label.append(title,amount);labels.append(label);
    }
    const highest=week.reduce((best,current)=>current.value>best.value?current:best,week[0]);
    $('anaPeak').textContent=highest.value?`Peak on ${highest.day} (${fmt.format(highest.value)} views)`:'No weekly views recorded';
    bars.setAttribute('aria-label',week.map(item=>`${item.day}: ${fmt.format(item.value)} views`).join(', '));
    exportSnapshot={days, start:startDay(days), end:endDay, views, enquiries, earnings, units, week};
    $('anaExportStatus').textContent='';
  }
  function exportCSV() {
    if(!exportSnapshot)update();
    const s=exportSnapshot;
    const rows=[
      ['NYSC Connect','Performance Analytics'],
      ['Date range',`${s.start} to ${s.end}`],
      ['Total views',s.views],
      ['Inquiries received',s.enquiries],
      ['Occupancy rate',s.units.percent===null?'Not available':`${s.units.percent}%`],
      ['Occupied units',s.units.occupied],
      ['Total rental units',s.units.total],
      ['Total earnings (NGN)',s.earnings],
      [],['Weekly views date','Day','Views'],
      ...s.week.map(x=>[x.date,x.day,x.value])
    ];
    const escape=value=>`"${String(value ?? '').replace(/"/g,'""')}"`;
    const csv='\ufeff'+rows.map(row=>row.map(escape).join(',')).join('\r\n');
    const file=new Blob([csv],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(file);
    const a=document.createElement('a');a.href=url;a.download=`nysc-landlord-analytics-${s.start}-to-${s.end}.csv`;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('anaExportStatus').textContent='Analytics exported.';
  }
  function accountName(){
    let contact={};
    try{contact=JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'{}')||{};}catch(_){}
    const name=typeof source.memberName==='string'&&source.memberName.trim()?source.memberName.trim():
      typeof contact.fullName==='string'&&contact.fullName.trim()?contact.fullName.trim():
      (()=>{try{return localStorage.getItem('nyscLandlordDisplayName')||'David O.';}catch{return 'David O.';}})();
    $('anaName').textContent=name;
    $('anaInitial').textContent=name[0]?.toUpperCase()||'D';
  }
  const messages={
    messages:['Messages','You have no messages yet.'],
    support:['Help & Support','For account assistance, contact NYSC Connect through its official support channels.'],
    settings:['Settings','You can update your personal details from your Profile page.'],
    notification:['Notifications','No notifications to display.']
  };
  const dialog=$('anaDialog');
  function openDialog(name){const [title,text]=messages[name]||messages.notification;$('anaDialogTitle').textContent=title;$('anaDialogText').textContent=text;if(!dialog.open)dialog.showModal();}
  $('anaRange').addEventListener('change',update);
  $('anaExport').addEventListener('click',exportCSV);
  $('anaNotify').addEventListener('click',()=>openDialog('notification'));
  document.querySelectorAll('[data-ana-dialog]').forEach(item=>item.addEventListener('click',()=>openDialog(item.dataset.anaDialog)));
  $('anaDialogClose').addEventListener('click',()=>dialog.close());
  $('anaDialogOkay').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  accountName();update();
})();
