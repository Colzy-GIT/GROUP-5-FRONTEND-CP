(()=>{
'use strict';
  const lgasByState = {
  "Abia": [
    "Aba North",
    "Aba South",
    "Arochukwu",
    "Bende",
    "Ikwuano",
    "Isiala Ngwa North",
    "Isiala Ngwa South",
    "Isuikwuato",
    "Obingwa",
    "Ohafia",
    "Osisioma Ngwa",
    "Ugwunagbo",
    "Ukwa East",
    "Ukwa West",
    "Umu Nneochi",
    "Umuahia North",
    "Umuahia South"
  ],
  "Adamawa": [
    "Demsa",
    "Fufore",
    "Ganye",
    "Girei",
    "Gombi",
    "Guyuk",
    "Hong",
    "Jada",
    "Lamurde",
    "Madagali",
    "Maiha",
    "Mayo-Belwa",
    "Michika",
    "Mubi North",
    "Mubi South",
    "Numan",
    "Shelleng",
    "Song",
    "Toungo",
    "Yola North",
    "Yola South"
  ],
  "Akwa Ibom": [
    "Abak",
    "Eastern Obolo",
    "Eket",
    "Esit Eket",
    "Essien Udim",
    "Etim Ekpo",
    "Etinan",
    "Ibeno",
    "Ibesikpo Asutan",
    "Ibiono Ibom",
    "Ika",
    "Ikono",
    "Ikot Abasi",
    "Ikot Ekpene",
    "Ini",
    "Itu",
    "Mbo",
    "Mkpat Enin",
    "Nsit Atai",
    "Nsit Ibom",
    "Nsit Ubium",
    "Obot Akara",
    "Okobo",
    "Onna",
    "Oron",
    "Oruk Anam",
    "Udung Uko",
    "Ukanafun",
    "Uruan",
    "Urue-Offong/Oruko",
    "Uyo"
  ],
  "Anambra": [
    "Aguata",
    "Anambra East",
    "Anambra West",
    "Anaocha",
    "Awka North",
    "Awka South",
    "Ayamelum",
    "Dunukofia",
    "Ekwusigo",
    "Idemili North",
    "Idemili South",
    "Ihiala",
    "Njikoka",
    "Nnewi North",
    "Nnewi South",
    "Ogbaru",
    "Onitsha North",
    "Onitsha South",
    "Orumba North",
    "Orumba South",
    "Oyi"
  ],
  "Bauchi": [
    "Alkaleri",
    "Bauchi",
    "Bogoro",
    "Damban",
    "Darazo",
    "Dass",
    "Gamawa",
    "Ganjuwa",
    "Giade",
    "Itas/Gadau",
    "Jama'are",
    "Katagum",
    "Kirfi",
    "Misau",
    "Ningi",
    "Shira",
    "Tafawa Balewa",
    "Toro",
    "Warji",
    "Zaki"
  ],
  "Bayelsa": [
    "Brass",
    "Ekeremor",
    "Kolokuma/Opokuma",
    "Nembe",
    "Ogbia",
    "Sagbama",
    "Southern Ijaw",
    "Yenagoa"
  ],
  "Benue": [
    "Ado",
    "Agatu",
    "Apa",
    "Buruku",
    "Gboko",
    "Guma",
    "Gwer East",
    "Gwer West",
    "Katsina-Ala",
    "Konshisha",
    "Kwande",
    "Logo",
    "Makurdi",
    "Obi",
    "Ogbadibo",
    "Ohimini",
    "Oju",
    "Okpokwu",
    "Otukpo",
    "Tarka",
    "Ukum",
    "Ushongo",
    "Vandeikya"
  ],
  "Borno": [
    "Abadam",
    "Askira/Uba",
    "Bama",
    "Bayo",
    "Biu",
    "Chibok",
    "Damboa",
    "Dikwa",
    "Gubio",
    "Guzamala",
    "Gwoza",
    "Hawul",
    "Jere",
    "Kaga",
    "Kala/Balge",
    "Konduga",
    "Kukawa",
    "Kwaya Kusar",
    "Mafa",
    "Magumeri",
    "Maiduguri",
    "Marte",
    "Mobbar",
    "Monguno",
    "Ngala",
    "Nganzai",
    "Shani"
  ],
  "Cross River": [
    "Abi",
    "Akamkpa",
    "Akpabuyo",
    "Bakassi",
    "Bekwarra",
    "Biase",
    "Boki",
    "Calabar Municipal",
    "Calabar South",
    "Etung",
    "Ikom",
    "Obanliku",
    "Obubra",
    "Obudu",
    "Odukpani",
    "Ogoja",
    "Yakurr",
    "Yala"
  ],
  "Delta": [
    "Aniocha North",
    "Aniocha South",
    "Bomadi",
    "Burutu",
    "Ethiope East",
    "Ethiope West",
    "Ika North East",
    "Ika South",
    "Isoko North",
    "Isoko South",
    "Ndokwa East",
    "Ndokwa West",
    "Okpe",
    "Oshimili North",
    "Oshimili South",
    "Patani",
    "Sapele",
    "Udu",
    "Ughelli North",
    "Ughelli South",
    "Ukwuani",
    "Uvwie",
    "Warri North",
    "Warri South",
    "Warri South West"
  ],
  "Ebonyi": [
    "Abakaliki",
    "Afikpo North",
    "Afikpo South",
    "Ebonyi",
    "Ezza North",
    "Ezza South",
    "Ikwo",
    "Ishielu",
    "Ivo",
    "Izzi",
    "Ohaozara",
    "Ohaukwu",
    "Onicha"
  ],
  "Edo": [
    "Akoko-Edo",
    "Egor",
    "Esan Central",
    "Esan North East",
    "Esan South East",
    "Esan West",
    "Etsako Central",
    "Etsako East",
    "Etsako West",
    "Igueben",
    "Ikpoba-Okha",
    "Oredo",
    "Orhionmwon",
    "Ovia North East",
    "Ovia South West",
    "Owan East",
    "Owan West",
    "Uhunmwonde"
  ],
  "Ekiti": [
    "Ado Ekiti",
    "Efon",
    "Ekiti East",
    "Ekiti South West",
    "Ekiti West",
    "Emure",
    "Gbonyin",
    "Ido Osi",
    "Ijero",
    "Ikere",
    "Ikole",
    "Ilejemeje",
    "Irepodun/Ifelodun",
    "Ise/Orun",
    "Moba",
    "Oye"
  ],
  "Enugu": [
    "Aninri",
    "Awgu",
    "Enugu East",
    "Enugu North",
    "Enugu South",
    "Ezeagu",
    "Igbo Etiti",
    "Igbo Eze North",
    "Igbo Eze South",
    "Isi Uzo",
    "Nkanu East",
    "Nkanu West",
    "Nsukka",
    "Oji River",
    "Udenu",
    "Udi",
    "Uzo Uwani"
  ],
  "Federal Capital Territory": [
    "Abaji",
    "Abuja Municipal Area Council",
    "Bwari",
    "Gwagwalada",
    "Kuje",
    "Kwali"
  ],
  "Gombe": [
    "Akko",
    "Balanga",
    "Billiri",
    "Dukku",
    "Funakaye",
    "Gombe",
    "Kaltungo",
    "Kwami",
    "Nafada",
    "Shongom",
    "Yamaltu/Deba"
  ],
  "Imo": [
    "Aboh Mbaise",
    "Ahiazu Mbaise",
    "Ehime Mbano",
    "Ezinihitte Mbaise",
    "Ideato North",
    "Ideato South",
    "Ihitte/Uboma",
    "Ikeduru",
    "Isiala Mbano",
    "Isu",
    "Mbaitoli",
    "Ngor Okpala",
    "Njaba",
    "Nkwerre",
    "Nwangele",
    "Obowo",
    "Oguta",
    "Ohaji/Egbema",
    "Okigwe",
    "Orlu",
    "Orsu",
    "Oru East",
    "Oru West",
    "Owerri Municipal",
    "Owerri North",
    "Owerri West",
    "Unuimo"
  ],
  "Jigawa": [
    "Auyo",
    "Babura",
    "Biriniwa",
    "Birnin Kudu",
    "Buji",
    "Dutse",
    "Gagarawa",
    "Garki",
    "Gumel",
    "Guri",
    "Gwaram",
    "Gwiwa",
    "Hadejia",
    "Jahun",
    "Kafin Hausa",
    "Kaugama",
    "Kazaure",
    "Kiri Kasama",
    "Kiyawa",
    "Maigatari",
    "Malam Madori",
    "Miga",
    "Ringim",
    "Roni",
    "Sule Tankarkar",
    "Taura",
    "Yankwashi"
  ],
  "Kaduna": [
    "Birnin Gwari",
    "Chikun",
    "Giwa",
    "Igabi",
    "Ikara",
    "Jaba",
    "Jema'a",
    "Kachia",
    "Kaduna North",
    "Kaduna South",
    "Kagarko",
    "Kajuru",
    "Kaura",
    "Kauru",
    "Kubau",
    "Kudan",
    "Lere",
    "Makarfi",
    "Sabon Gari",
    "Sanga",
    "Soba",
    "Zangon Kataf",
    "Zaria"
  ],
  "Kano": [
    "Ajingi",
    "Albasu",
    "Bagwai",
    "Bebeji",
    "Bichi",
    "Bunkure",
    "Dala",
    "Dambatta",
    "Dawakin Kudu",
    "Dawakin Tofa",
    "Doguwa",
    "Fagge",
    "Gabasawa",
    "Garko",
    "Garun Mallam",
    "Gaya",
    "Gezawa",
    "Gwale",
    "Gwarzo",
    "Kabo",
    "Kano Municipal",
    "Karaye",
    "Kibiya",
    "Kiru",
    "Kumbotso",
    "Kunchi",
    "Kura",
    "Madobi",
    "Makoda",
    "Minjibir",
    "Nasarawa",
    "Rano",
    "Rimin Gado",
    "Rogo",
    "Shanono",
    "Sumaila",
    "Takai",
    "Tarauni",
    "Tofa",
    "Tsanyawa",
    "Tudun Wada",
    "Ungogo",
    "Warawa",
    "Wudil"
  ],
  "Katsina": [
    "Bakori",
    "Batagarawa",
    "Batsari",
    "Baure",
    "Bindawa",
    "Charanchi",
    "Dandume",
    "Danja",
    "Dan Musa",
    "Daura",
    "Dutsi",
    "Dutsin Ma",
    "Faskari",
    "Funtua",
    "Ingawa",
    "Jibia",
    "Kafur",
    "Kaita",
    "Kankara",
    "Kankia",
    "Katsina",
    "Kurfi",
    "Kusada",
    "Mai'Adua",
    "Malumfashi",
    "Mani",
    "Mashi",
    "Matazu",
    "Musawa",
    "Rimi",
    "Sabuwa",
    "Safana",
    "Sandamu",
    "Zango"
  ],
  "Kebbi": [
    "Aleiro",
    "Arewa Dandi",
    "Argungu",
    "Augie",
    "Bagudo",
    "Birnin Kebbi",
    "Bunza",
    "Dandi",
    "Danko/Wasagu",
    "Fakai",
    "Gwandu",
    "Jega",
    "Kalgo",
    "Koko/Besse",
    "Maiyama",
    "Ngaski",
    "Sakaba",
    "Shanga",
    "Suru",
    "Yauri",
    "Zuru"
  ],
  "Kogi": [
    "Adavi",
    "Ajaokuta",
    "Ankpa",
    "Bassa",
    "Dekina",
    "Ibaji",
    "Idah",
    "Igalamela/Odolu",
    "Ijumu",
    "Kabba/Bunu",
    "Kogi (Koton Karfe)",
    "Lokoja",
    "Mopa Muro",
    "Ofu",
    "Ogori/Magongo",
    "Okehi",
    "Okene",
    "Olamaboro",
    "Omala",
    "Yagba East",
    "Yagba West"
  ],
  "Kwara": [
    "Asa",
    "Baruten",
    "Edu",
    "Ekiti",
    "Ifelodun",
    "Ilorin East",
    "Ilorin South",
    "Ilorin West",
    "Irepodun",
    "Isin",
    "Kaiama",
    "Moro",
    "Offa",
    "Oke Ero",
    "Oyun",
    "Pategi"
  ],
  "Lagos": [
    "Agege",
    "Ajeromi-Ifelodun",
    "Alimosho",
    "Amuwo-Odofin",
    "Apapa",
    "Badagry",
    "Epe",
    "Eti-Osa",
    "Ibeju-Lekki",
    "Ifako-Ijaiye",
    "Ikeja",
    "Ikorodu",
    "Kosofe",
    "Lagos Island",
    "Lagos Mainland",
    "Mushin",
    "Ojo",
    "Oshodi-Isolo",
    "Somolu",
    "Surulere"
  ],
  "Nasarawa": [
    "Akwanga",
    "Awe",
    "Doma",
    "Karu",
    "Keana",
    "Keffi",
    "Kokona",
    "Lafia",
    "Nasarawa",
    "Nasarawa Egon",
    "Obi",
    "Toto",
    "Wamba"
  ],
  "Niger": [
    "Agaie",
    "Agwara",
    "Bida",
    "Borgu",
    "Bosso",
    "Chanchaga",
    "Edati",
    "Gbako",
    "Gurara",
    "Katcha",
    "Kontagora",
    "Lapai",
    "Lavun",
    "Magama",
    "Mariga",
    "Mashegu",
    "Mokwa",
    "Muya",
    "Paikoro",
    "Rafi",
    "Rijau",
    "Shiroro",
    "Suleja",
    "Tafa",
    "Wushishi"
  ],
  "Ogun": [
    "Abeokuta North",
    "Abeokuta South",
    "Ado-Odo/Ota",
    "Ewekoro",
    "Ifo",
    "Ijebu East",
    "Ijebu North",
    "Ijebu North East",
    "Ijebu Ode",
    "Ikenne",
    "Imeko Afon",
    "Ipokia",
    "Obafemi Owode",
    "Odeda",
    "Odogbolu",
    "Ogun Waterside",
    "Remo North",
    "Sagamu",
    "Yewa North",
    "Yewa South"
  ],
  "Ondo": [
    "Akoko North East",
    "Akoko North West",
    "Akoko South East",
    "Akoko South West",
    "Akure North",
    "Akure South",
    "Ese Odo",
    "Idanre",
    "Ifedore",
    "Ilaje",
    "Ile Oluji/Okeigbo",
    "Irele",
    "Odigbo",
    "Okitipupa",
    "Ondo East",
    "Ondo West",
    "Ose",
    "Owo"
  ],
  "Osun": [
    "Atakunmosa East",
    "Atakunmosa West",
    "Ayedaade",
    "Ayedire",
    "Boluwaduro",
    "Boripe",
    "Ede North",
    "Ede South",
    "Egbedore",
    "Ejigbo",
    "Ife Central",
    "Ife East",
    "Ife North",
    "Ife South",
    "Ifedayo",
    "Ifelodun",
    "Ila",
    "Ilesa East",
    "Ilesa West",
    "Irepodun",
    "Irewole",
    "Isokan",
    "Iwo",
    "Obokun",
    "Odo Otin",
    "Ola Oluwa",
    "Olorunda",
    "Oriade",
    "Orolu",
    "Osogbo"
  ],
  "Oyo": [
    "Afijio",
    "Akinyele",
    "Atiba",
    "Atisbo",
    "Egbeda",
    "Ibadan North",
    "Ibadan North East",
    "Ibadan North West",
    "Ibadan South East",
    "Ibadan South West",
    "Ibarapa Central",
    "Ibarapa East",
    "Ibarapa North",
    "Ido",
    "Irepo",
    "Iseyin",
    "Itesiwaju",
    "Iwajowa",
    "Kajola",
    "Lagelu",
    "Ogbomoso North",
    "Ogbomoso South",
    "Ogo Oluwa",
    "Olorunsogo",
    "Oluyole",
    "Ona Ara",
    "Orelope",
    "Ori Ire",
    "Oyo East",
    "Oyo West",
    "Saki East",
    "Saki West",
    "Surulere"
  ],
  "Plateau": [
    "Barkin Ladi",
    "Bassa",
    "Bokkos",
    "Jos East",
    "Jos North",
    "Jos South",
    "Kanam",
    "Kanke",
    "Langtang North",
    "Langtang South",
    "Mangu",
    "Mikang",
    "Pankshin",
    "Qua'an Pan",
    "Riyom",
    "Shendam",
    "Wase"
  ],
  "Rivers": [
    "Abua/Odual",
    "Ahoada East",
    "Ahoada West",
    "Akuku-Toru",
    "Andoni",
    "Asari-Toru",
    "Bonny",
    "Degema",
    "Eleme",
    "Emohua",
    "Etche",
    "Gokana",
    "Ikwerre",
    "Khana",
    "Obio/Akpor",
    "Ogba/Egbema/Ndoni",
    "Ogu/Bolo",
    "Okrika",
    "Omuma",
    "Opobo/Nkoro",
    "Oyigbo",
    "Port Harcourt",
    "Tai"
  ],
  "Sokoto": [
    "Binji",
    "Bodinga",
    "Dange Shuni",
    "Gada",
    "Goronyo",
    "Gudu",
    "Gwadabawa",
    "Illela",
    "Isa",
    "Kebbe",
    "Kware",
    "Rabah",
    "Sabon Birni",
    "Shagari",
    "Silame",
    "Sokoto North",
    "Sokoto South",
    "Tambuwal",
    "Tangaza",
    "Tureta",
    "Wamakko",
    "Wurno",
    "Yabo"
  ],
  "Taraba": [
    "Ardo Kola",
    "Bali",
    "Donga",
    "Gashaka",
    "Gassol",
    "Ibi",
    "Jalingo",
    "Karim Lamido",
    "Kurmi",
    "Lau",
    "Sardauna",
    "Takum",
    "Ussa",
    "Wukari",
    "Yorro",
    "Zing"
  ],
  "Yobe": [
    "Bade",
    "Bursari",
    "Damaturu",
    "Fika",
    "Fune",
    "Geidam",
    "Gujba",
    "Gulani",
    "Jakusko",
    "Karasuwa",
    "Machina",
    "Nangere",
    "Nguru",
    "Potiskum",
    "Tarmuwa",
    "Yunusari",
    "Yusufari"
  ],
  "Zamfara": [
    "Anka",
    "Bakura",
    "Birnin Magaji/Kiyaw",
    "Bukkuyum",
    "Bungudu",
    "Gummi",
    "Gusau",
    "Kaura Namoda",
    "Maradun",
    "Maru",
    "Shinkafi",
    "Talata Mafara",
    "Tsafe",
    "Zurmi"
  ]
};
  const STORAGE_KEY='nyscLandlordPropertyDrafts';
  const requestedEditId=new URLSearchParams(window.location.search).get('edit');
  const WORKING_FORM_KEY=requestedEditId?`nyscLandlordEditPropertyWorkingForm:${requestedEditId}`:'nyscLandlordNewPropertyWorkingForm';
  const ACTIVITY_KEY='nyscLandlordRecentActivity';
  const $ = id=>document.getElementById(id);
  const money = n=>'₦'+new Intl.NumberFormat('en-NG').format(n);
  const stateNames=Object.keys(lgasByState).sort((a,b)=>a.localeCompare(b));
  const photoDefault=$('apCoverImg').getAttribute('src');
  const uploads=[];
  let existingPhotos=[];
  // Photo tags always follow the same index as their saved image URL.
  let existingPhotoTags=[];
  let onlinePhotoTag='';
  let editingRecord=null;
  let proofFile=null, saving=false;
  const readArray=key=>{try {const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[];}catch{return []}};
  const short=(v,length=200)=>String(v??'').trim().slice(0,length);
  const makeId=()=>`property-${(crypto.randomUUID?.() || (Date.now()+'-'+Math.random().toString(36).slice(2)))}`;
  const svg=name=>`<svg><use href="#${name}"></use></svg>`;
  const TAG_OPTIONS=['Living Room','Kitchen','Master Bedroom','Ensuite','Bedroom','Bathroom','Dining Room','Balcony','Exterior','Compound','Parking','Garden','Corridor','Other'];
  const CUSTOM_TAG_VALUE='__custom__';
  function cleanTag(value){return short(value,40);}

  // Used by uploaded, previously saved and online photographs. No labels are inferred
  // from photo order, since upload order does not identify what a room depicts.
  function photoTagEditor(label,getTag,setTag){
    const wrapper=document.createElement('div');wrapper.className='ap-tag-editor';
    const title=document.createElement('label');title.className='ap-tag-caption';title.textContent=label;
    const select=document.createElement('select');select.className='ap-tag-select';
    select.setAttribute('aria-label',label);
    select.add(new Option('No tag',''));
    for(const option of TAG_OPTIONS)select.add(new Option(option,option));
    select.add(new Option('Custom tag',CUSTOM_TAG_VALUE));
    const custom=document.createElement('input');custom.type='text';custom.className='ap-tag-custom';
    custom.maxLength=40;custom.placeholder='Enter your photo tag';custom.setAttribute('aria-label',`${label}: custom name`);
    const current=cleanTag(getTag());
    if(current&&!TAG_OPTIONS.includes(current)){
      select.value=CUSTOM_TAG_VALUE;custom.value=current;custom.hidden=false;
    }else{select.value=current;custom.hidden=true;}
    select.addEventListener('change',()=>{
      const useCustom=select.value===CUSTOM_TAG_VALUE;
      custom.hidden=!useCustom;
      setTag(useCustom?cleanTag(custom.value):select.value);
      if(useCustom)custom.focus();
    });
    custom.addEventListener('input',()=>setTag(cleanTag(custom.value)));
    wrapper.append(title,select,custom);
    return wrapper;
  }
  function showOnlineTag(){
    const host=$('apUrlTagHost');
    const visible=Boolean(validUrl($('apPhotoUrl').value.trim()));
    host.hidden=!visible;
    if(visible&&!host.childElementCount){
      host.append(photoTagEditor('Online photo tag (optional)',()=>onlinePhotoTag,value=>{onlinePhotoTag=value;}));
    }
  }

  function fillStates(){
    for(const name of stateNames){const option=new Option(name,name);$('apState').add(option);}
  }
  function fillAreas(){
    const select=$('apArea');select.replaceChildren(new Option('Select LGA / area',''));
    const options=lgasByState[$('apState').value]||[];
    select.disabled=!options.length;
    for(const name of options) select.add(new Option(name,name));
  }
  function validUrl(url){
    if(!url)return '';
    try {const u=new URL(url); return u.protocol==='https:' ? u.href : '';}
    catch {return '';}
  }
  function selectedSuitable(){return document.querySelector('input[name="suitable"]:checked')?.value||'';}
  function firstPhoto(){
    const uploaded=uploads.find(x=>x.kind==='image');
    if(uploaded)return uploaded.preview;
    return validUrl($('apPhotoUrl').value.trim()) || existingPhotos[0] || '';
  }
  function hasPhoto(){return uploads.some(x=>x.kind==='image')||Boolean(validUrl($('apPhotoUrl').value.trim()))||existingPhotos.length>0;}
  function imageTotal(){return uploads.filter(x=>x.kind==='image').length+existingPhotos.length+(validUrl($('apPhotoUrl').value.trim())?1:0);}
  function fields(){return {
    title:short($('apTitle').value,120),type:$('apType').value,listingType:$('apListingType').value,
    units:Number($('apUnits').value)||0,suitableFor:selectedSuitable(),price:Number($('apPrice').value)||0,
    beds:$('apBeds').value,baths:$('apBaths').value,security:$('apSecurity').value,
    address:short($('apAddress').value),landmark:short($('apLandmark').value,120),
    neighbourhood:short($('apNeighbourhood').value,120),state:$('apState').value,area:$('apArea').value,
    notes:short($('apDescription').value,500)
  };}
  function checks(f){return {
    property:Boolean(f.title&&f.type&&f.listingType&&f.units&&f.suitableFor&&f.beds!==''&&f.baths&&f.security),
    location:Boolean(f.address&&f.landmark&&f.neighbourhood&&f.state&&f.area),
    media:hasPhoto(),pricing:f.price>0&&f.units>0&&Boolean(f.listingType),
    description:f.notes.length>=20,proof:Boolean(proofFile)
  };}
  const weights={property:22,location:18,media:20,pricing:15,description:10,proof:15};
  function render(){
    const f=fields(),done=checks(f);
    const progress=Object.entries(weights).reduce((a,[key,weight])=>a+(done[key]?weight:0),0);
    $('apProgressPercent').textContent=`${progress}%`;
    $('apProgressFill').style.width=progress+'%';
    $('apProgressBar').setAttribute('aria-valuenow',String(progress));
    $('apChecklist').querySelectorAll('[data-check]').forEach(li=>{
      const yes=done[li.dataset.check];li.classList.toggle('is-done',yes);
      li.querySelector('.ap-checkmark').textContent=yes?'✓':'○';li.querySelector('small').textContent=yes?'Done':'Pending';
    });
    $('apPreviewTitle').textContent=f.title||'Your property name';
    $('apPreviewRent').replaceChildren(document.createTextNode(f.price?money(f.price):'₦0 '));
    const suffix=document.createElement('small');suffix.textContent=' /year';$('apPreviewRent').append(suffix);
    $('apPreviewLocation').textContent=[f.neighbourhood,f.area,f.state].filter(Boolean).join(', ')||'Select a location';
    // Features come from the dedicated selectors, not inferred from the title or description.
    $('apPreviewBeds').textContent=f.beds!==''?`${f.beds} Bed`:'Bed';
    $('apPreviewBaths').textContent=f.baths?`${f.baths} Bath`:'Bath';
    $('apPreviewSecurity').textContent=f.security||'Security';
    const url=firstPhoto()||photoDefault;
    if($('apCoverImg').getAttribute('src')!==url) $('apCoverImg').src=url;
    $('apDescCount').textContent=`${f.notes.length} / 500`;
    const near=/\b(near|nearby|close|distance|walk|minutes?|mins?|km|camp|ppa|secretariat)\b/i.test(f.notes);
    const utilities=/\b(water|electricity|power|solar|borehole|security|generator|meter|internet|light)\b/i.test(f.notes);
    for(const [id,flag] of [['apProximityFlag',near],['apUtilitiesFlag',utilities]]){
      $(id).classList.toggle('is-done',flag);$(id).textContent=(flag?'✓ ':'○ ')+(id==='apProximityFlag'?'Proximity mentioned':'Utilities detailed');
    }
    $('apImagesChecklistLabel').textContent=`High-Res Images (${imageTotal()})`;
    $('apPhotoCount').textContent=`${uploads.length+existingPhotos.length+(validUrl($('apPhotoUrl').value.trim())?1:0)} / 10 Uploaded`;
    const verification=window.NYSC_VERIFICATION_UI?.propertyState(editingRecord||{});
    const verified=Boolean(editingRecord&&verification?.approved);
    $('apPreviewVerified').hidden=!verified;
    // New property data is a draft; a public badge requires a server decision.
    const availability=document.querySelector('.ap-cover-availability');
    if(availability)availability.textContent=verification?.published?'Available':verification?.displayStatus==='review'?'Under Review':verified?'Approved':'Draft';
    $('apPreviewStatus').textContent='Immediate Inspection';
    showOnlineTag();
  }

  function addFiles(files){
    $('apMediaError').textContent='';
    let total=uploads.reduce((sum,x)=>sum+x.file.size,0);
    for(const file of files){
      if(uploads.length+existingPhotos.length>=10){$('apMediaError').textContent='You can add up to 10 media files.';break;}
      if(!['image/jpeg','image/png','image/webp','video/mp4'].includes(file.type)){
        $('apMediaError').textContent='Choose JPG, PNG, WebP or MP4 files.';continue;
      }
      if(file.size===0 || total+file.size>50*1024*1024){
        $('apMediaError').textContent='Total media size must not exceed 50 MB.';break;
      }
      total+=file.size;
      const obj={file,kind:file.type.startsWith('image/')?'image':'video',preview:URL.createObjectURL(file)};
      uploads.push(obj);
    }
    drawThumbs();render();
  }
  function drawThumbs(){
    const host=$('apThumbnails');host.replaceChildren();
    // Display saved photos and their existing tags together while editing.
    existingPhotos.forEach((src,index)=>{
      const wrapper=document.createElement('div');wrapper.className='ap-media-item';
      const card=document.createElement('div');card.className='ap-thumb';
      const media=document.createElement('img');media.src=src;media.loading='lazy';media.alt=`Saved property photograph ${index+1}`;
      const remove=document.createElement('button');remove.type='button';remove.className='ap-remove';remove.setAttribute('aria-label',`Remove saved photograph ${index+1}`);remove.textContent='×';
      remove.addEventListener('click',()=>{existingPhotos.splice(index,1);existingPhotoTags.splice(index,1);drawThumbs();render();});
      card.append(media,remove);
      if(index===0&&!uploads.some(x=>x.kind==='image')&&!validUrl($('apPhotoUrl').value.trim())){
        const badge=document.createElement('span');badge.className='ap-cover-tag';badge.textContent='Cover Photo';card.append(badge);
      }
      wrapper.append(card,photoTagEditor(`Saved photo ${index+1} tag (optional)`,()=>existingPhotoTags[index]||'',value=>{existingPhotoTags[index]=value;}));
      host.append(wrapper);
    });
    for(const [index,item] of uploads.entries()){
      const wrapper=document.createElement('div');wrapper.className='ap-media-item';
      const card=document.createElement('div');card.className='ap-thumb';
      const media=document.createElement(item.kind==='image'?'img':'video');
      media.src=item.preview;media.loading='lazy';
      if(item.kind==='image')media.alt=`Property photograph ${index+1}`;
      else {media.muted=true;media.controls=true;media.playsInline=true;}
      const del=document.createElement('button');del.type='button';del.className='ap-remove';del.setAttribute('aria-label',`Remove media ${index+1}`);del.textContent='×';
      del.addEventListener('click',()=>{URL.revokeObjectURL(item.preview);uploads.splice(index,1);drawThumbs();render();});
      card.append(media,del);
      if(item.kind==='image'&&uploads.findIndex(x=>x.kind==='image')===index){
        const badge=document.createElement('span');badge.className='ap-cover-tag';badge.textContent='Cover Photo';card.append(badge);
      }
      wrapper.append(card);
      if(item.kind==='image'){
        wrapper.append(photoTagEditor(`Uploaded photo ${index+1} tag (optional)`,()=>item.tag||'',value=>{item.tag=value;}));
      }
      host.append(wrapper);
    }
  }
  function note(title,message,success){
    $('apNoticeTitle').textContent=title;
    $('apNoticeMessage').textContent=message;
    $('apGoListings').hidden=!success;
    $('apNoticeClose').textContent=success?'Stay on page':'Continue editing';
    $('apNotice').showModal();
  }
  function clearErrors(){ $('apFormError').textContent=''; $('apMediaError').textContent=''; }

  async function encodePhoto(file){
    const src=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=src;await img.decode();
      const ratio=Math.min(1,950/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
      const ctx=canvas.getContext('2d');if(!ctx)throw new Error('The photo could not be processed.');
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      let result=canvas.toDataURL('image/jpeg',0.6);if(result.length>250000)result=canvas.toDataURL('image/jpeg',0.42);
      if(result.length>450000)throw new Error('Please choose a smaller photograph.');
      return result;
    }finally{URL.revokeObjectURL(src);}
  }
  async function saveVideos(id){
    const videos=uploads.filter(x=>x.kind==='video');if(!videos.length)return;
    // Use new keys when adding videos to an existing listing; do not overwrite old clips.
    const offset=editingRecord?.videoNames?.length||0;
    if(!('indexedDB' in window))throw new Error('This browser could not save the selected video files.');
    await new Promise((resolve,reject)=>{
      const request=indexedDB.open('nyscLandlordMedia',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('videos',{keyPath:'id'});
      request.onerror=()=>reject(new Error('Unable to save video files.'));
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction('videos','readwrite');
        const store=tx.objectStore('videos');
        videos.forEach((item,index)=>store.put({id:`${id}-video-${offset+index}`,propertyId:id,name:item.file.name,blob:item.file}));
        tx.oncomplete=()=>{db.close();resolve();};
        tx.onerror=()=>{db.close();reject(new Error('Unable to save video files.'));};
      };
    });
  }
  async function save(asPublish){
    if(saving||requestedEditId&&!editingRecord)return;
    clearErrors();
    const f=fields(),done=checks(f);
    if(asPublish){
      const missing={title:'Property Name',type:'Property Type',listingType:'Listing Type',units:'Number of Available Units',
        suitableFor:'Suitable For',beds:'Bedrooms',baths:'Bathrooms',security:'Security',price:'Annual Rent Price',address:'Exact Property Address',landmark:'Closest Landmark',
        neighbourhood:'Area / Neighbourhood',state:'State',area:'Local Government Area'};
      const key=Object.keys(missing).find(k=>!f[k]);
      if(key){$('apFormError').textContent=`Complete the required field: ${missing[key]}.`;$('apFormError').focus();return;}
      if(!done.media){$('apFormError').textContent='Add at least one property photograph.';$('apFormError').focus();return;}
      if(!done.description){$('apFormError').textContent='Add a property description of at least 20 characters.';$('apFormError').focus();return;}
      if(!done.proof){$('apFormError').textContent='Attach the ownership or authorisation document.';$('apFormError').focus();return;}
    }
    const photoURL=$('apPhotoUrl').value.trim();
    if(photoURL&&!validUrl(photoURL)){$('apFormError').textContent='Enter a valid HTTPS property photo URL.';$('apFormError').focus();return;}
    saving=true;$('apSaveDraft').disabled=true;$('apPublish').disabled=true;
    const id=editingRecord?.id||makeId();
    try{
      const images=[];
      const photoTags=[];
      for(const media of uploads){
        if(media.kind==='image'){
          images.push(await encodePhoto(media.file));
          photoTags.push(cleanTag(media.tag));
        }
      }
      if(photoURL){images.push(validUrl(photoURL));photoTags.push(cleanTag(onlinePhotoTag));}
      for(const [index,src] of existingPhotos.entries()){
        images.push(src);
        photoTags.push(cleanTag(existingPhotoTags[index]));
      }
      const item={...(editingRecord||{}),id,title:f.title||'Untitled property',address:f.address||[f.neighbourhood,f.area,f.state].filter(Boolean).join(', ')||'Location not set',
        state:f.state,area:f.area,landmark:f.landmark,neighbourhood:f.neighbourhood,type:f.type||'self-contained',listingType:f.listingType,
        units:f.units||1,price:f.price,suitableFor:f.suitableFor,
        bedrooms:f.beds===''?null:Number(f.beds),bathrooms:f.baths?Number(f.baths):null,security:f.security,
        notes:f.notes,description:f.notes,photo:images[0]||'',photos:images,photoTags,
        mediaCount:uploads.length+existingPhotos.length+(editingRecord?.videoNames?.length||0),
        videoNames:[...(editingRecord?.videoNames||[]),...uploads.filter(x=>x.kind==='video').map(x=>x.file.name)],
        // Keep existing occupancy / review status and accumulated metrics when editing.
        // A first submission moves the property to the review queue. Only an external review decision can make it available.
        status:(asPublish && (!editingRecord || editingRecord.status==='draft')) ||
          (editingRecord?.publishRequested===true && editingRecord.status==='draft') ? 'review' : (editingRecord?.status||'draft'),
        publicVisible:(asPublish && (!editingRecord || editingRecord.status==='draft')) ||
          (editingRecord?.publishRequested===true && editingRecord.status==='draft') ? false : Boolean(editingRecord?.publicVisible),
        publishRequested:Boolean(asPublish||editingRecord?.publishRequested),
        // Save a stable local reference and timestamp for the confirmation page.
        // This local status means queued for review, not officially verified or approved.
        // Actual submission receipts and review decisions are the backend's responsibility.
        submissionReference:editingRecord?.submissionReference||(asPublish?`LND-${new Date().getFullYear()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`:null),
        submittedAt:asPublish?Date.now():(editingRecord?.submittedAt||null),
        createdAt:editingRecord?.createdAt||Date.now(),updatedAt:Date.now(),
        views:editingRecord?.views||0,saves:editingRecord?.saves||0,inquiries:editingRecord?.inquiries||0};
      const items=readArray(STORAGE_KEY);
      if(editingRecord&&!items.some(x=>String(x.id)===String(editingRecord.id)))throw new Error('This listing could not be found. Return to My Listings and try again.');
      const next=editingRecord?items.map(x=>String(x.id)===String(editingRecord.id)?item:x):[item,...items];
      try { localStorage.setItem(STORAGE_KEY,JSON.stringify(next)); }
      catch { throw new Error('Unable to save this listing. Try fewer or smaller photographs.'); }
      try {await saveVideos(id);}catch(error){
        // Revert local listing so user does not see a saved listing with missing videos.
        try {localStorage.setItem(STORAGE_KEY,JSON.stringify(items));}catch{}
        throw error;
      }
      const activity=readArray(ACTIVITY_KEY);activity.unshift({id:Date.now()+'-'+Math.random().toString(36).slice(2,5),text:asPublish?'Listing marked for verification':(editingRecord?'Property details updated':'Property details saved'),createdAt:Date.now()});
      try {localStorage.setItem(ACTIVITY_KEY,JSON.stringify(activity.slice(0,20)));}catch{}
      clearTimeout(autosaveTimer);
      try{sessionStorage.removeItem(WORKING_FORM_KEY);}catch{}
      if(editingRecord)editingRecord=item;
      if(asPublish){
        // Open confirmation only after local save has completed successfully.
        // Replace this redirect with a successful API response during backend integration.
        window.location.assign(`landlord-submission.html?id=${encodeURIComponent(id)}`);
        return;
      }
      note(editingRecord?'Changes saved':'Property saved', 'Your property details have been saved. You can view or edit the listing in My Listings.',true);
    }catch(err){ $('apFormError').textContent=err.message||'Unable to save this property.';$('apFormError').focus(); }
    finally{saving=false;$('apSaveDraft').disabled=false;$('apPublish').disabled=false;}
  }

  function beginEditing(){
    if(!requestedEditId)return;
    editingRecord=readArray(STORAGE_KEY).find(item=>String(item.id)===requestedEditId)||null;
    if(!editingRecord){
      $('apPageTitle').textContent='Listing not found';
      $('apPageDescription').textContent='Return to My Listings and choose a property to edit.';
      $('apFormError').textContent='This property is no longer available in your saved listings.';
      $('apSaveDraft').disabled=true;$('apPublish').disabled=true;
      return;
    }
    document.title='Edit Property | NYSC Connect';
    $('apModeBreadcrumb').textContent='Edit Property';
    $('apPageTitle').textContent='Edit Property';
    $('apPageDescription').textContent='Update the details of your existing property listing.';
    $('apSaveDraft').replaceChildren(document.createTextNode('Save Changes'));
    $('apPublish').replaceChildren(document.createTextNode('Submit Changes'));
    const r=editingRecord;
    const assign=(id,value)=>{if(value!==undefined&&value!==null)$(id).value=String(value);};
    const values={apTitle:r.title||r.name,apType:r.type,apListingType:r.listingType,apUnits:r.units,
      apBeds:r.bedrooms??r.beds,apBaths:r.bathrooms??r.baths,apSecurity:r.security,
      apPrice:r.price,apAddress:r.address||r.location,apLandmark:r.landmark,
      apNeighbourhood:r.neighbourhood,apDescription:r.description||r.notes};
    for(const [id,value] of Object.entries(values))assign(id,value);
    if(r.state&&lgasByState[r.state]){$('apState').value=r.state;fillAreas();assign('apArea',r.area||r.lga);}
    const suitable=Array.from(document.querySelectorAll('input[name="suitable"]')).find(x=>x.value===r.suitableFor);
    if(suitable)suitable.checked=true;
    existingPhotos=Array.isArray(r.photos)?r.photos.filter(x=>typeof x==='string'&&x.length>0).slice(0,10):[];
    if(!existingPhotos.length&&typeof r.photo==='string'&&r.photo)existingPhotos=[r.photo];
    existingPhotoTags=existingPhotos.map((_,index)=>cleanTag(Array.isArray(r.photoTags)?r.photoTags[index]:''));
    // Browsers cannot prefill a file input. Ownership documents are never stored here.
    $('apProofName').textContent='Attach a legal document if you want to submit a new publication request.';
    drawThumbs();
  }
  $('apState').addEventListener('change',()=>{fillAreas();render();scheduleAutosave();});
  // Restore only ordinary property form fields for this browser tab. Never store proof documents or uploaded media here.
  function restoreWorkingForm(){
    try{
      const record=JSON.parse(sessionStorage.getItem(WORKING_FORM_KEY)||'null');
      if(!record || !record.fields)return;
      for(const [id,val] of Object.entries(record.fields)){
        const control=$(id);if(control && typeof val==='string' && !['apState','apArea'].includes(id))control.value=val;
      }
      if(typeof record.fields.apState==='string')$('apState').value=record.fields.apState;
      fillAreas();
      if(typeof record.fields.apArea==='string')$('apArea').value=record.fields.apArea;
      const suitable=document.querySelector(`input[name="suitable"][value="${record.suitable||''}"]`);
      if(suitable)suitable.checked=true;
      if(typeof record.onlinePhotoTag==='string')onlinePhotoTag=cleanTag(record.onlinePhotoTag);
      if(record.savedAt)updateAutosaveLabel(record.savedAt);
    }catch{}
  }
  function updateAutosaveLabel(savedAt){
    const minutes=Math.floor((Date.now()-savedAt)/60000);
    $('apAutosaveStatus').textContent=minutes<1?'Auto-saved just now':`Auto-saved ${minutes} min${minutes===1?'':'s'} ago`;
  }
  let autosaveTimer=null;
  function scheduleAutosave(){
    $('apAutosaveStatus').textContent='Saving…';
    clearTimeout(autosaveTimer);
    autosaveTimer=setTimeout(()=>{
      const ids=['apTitle','apType','apListingType','apUnits','apBeds','apBaths','apSecurity','apPrice','apAddress','apLandmark','apNeighbourhood','apState','apArea','apPhotoUrl','apDescription'];
      const record={fields:Object.fromEntries(ids.map(id=>[id,$(id).value])),suitable:selectedSuitable(),onlinePhotoTag,savedAt:Date.now()};
      try{sessionStorage.setItem(WORKING_FORM_KEY,JSON.stringify(record));updateAutosaveLabel(record.savedAt);}
      catch{$('apAutosaveStatus').textContent='Changes not saved';}
    },750);
  }
  $('apDrop').addEventListener('paste',event=>{
    const files=Array.from(event.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'));
    if(files.length){event.preventDefault();addFiles(files);}
  });

  $('apForm').addEventListener('input',()=>{render();scheduleAutosave();});$('apForm').addEventListener('change',()=>{render();scheduleAutosave();});
  $('apSaveDraft').addEventListener('click',()=>save(false));
  $('apPublish').addEventListener('click',()=>save(true));
  $('apMediaFiles').addEventListener('change',event=>{addFiles(Array.from(event.target.files||[]));event.target.value='';});
  $('apPhotoUrl').addEventListener('input',()=>{showOnlineTag();});
  $('apBrowse').addEventListener('click',()=>$('apMediaFiles').click());
  $('apDrop').addEventListener('dragover',e=>{e.preventDefault();$('apDrop').classList.add('is-over');});
  $('apDrop').addEventListener('dragleave',()=>$('apDrop').classList.remove('is-over'));
  $('apDrop').addEventListener('drop',e=>{e.preventDefault();$('apDrop').classList.remove('is-over');addFiles(Array.from(e.dataTransfer.files||[]));});
  $('apProofButton').addEventListener('click',()=>$('apProof').click());
  $('apProof').addEventListener('change',e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(!['application/pdf','image/jpeg','image/png'].includes(f.type)||f.size>15*1024*1024||f.size===0){
      $('apFormError').textContent='Choose a PDF, JPG or PNG ownership document up to 15 MB.';e.target.value='';proofFile=null;$('apProofName').textContent='';
    }else{proofFile=f;$('apProofName').textContent=f.name;$('apFormError').textContent='';}
    render();
  });
  $('apNoticeClose').addEventListener('click',()=>$('apNotice').close());
  $('apNotice').addEventListener('click',e=>{if(e.target===$('apNotice'))$('apNotice').close();});
  $('apNotifications').addEventListener('click',()=>note('Notifications','No notifications to display.',false));
  window.addEventListener('nysc:verification-updated',render);
  document.querySelectorAll('[data-ap-info]').forEach(b=>b.addEventListener('click',()=>{
    const m={Messages:'No messages to display.',Settings:'Manage your details from Profile.',Support:'Contact NYSC Connect through the official support channels.'};
    note(b.dataset.apInfo,m[b.dataset.apInfo]||'',false);
  }));
  try {const c=JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'{}');const n=short(localStorage.getItem('nyscLandlordDisplayName')||c?.fullName||'');if(n)$('apUsername').textContent=n.split(/\s+/)[0];}catch{}
  fillStates();fillAreas();beginEditing();if(!requestedEditId||editingRecord)restoreWorkingForm();render();
})();
