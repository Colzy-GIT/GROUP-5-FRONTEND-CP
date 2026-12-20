(() => {
  'use strict';
  // The landlord dashboard and this page share the same locally stored property records.
  // Replace this read/write layer with authenticated property API calls at integration.
  const STORAGE_KEY = 'nyscLandlordPropertyDrafts';
  const ACTIVITY_KEY = 'nyscLandlordRecentActivity';
  const $ = id => document.getElementById(id);
  const fmt = new Intl.NumberFormat('en-NG');
  const money = value => `₦${fmt.format(value)}`;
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
  const stateNames = Object.keys(lgasByState).sort((a,b)=>a.localeCompare(b));
  const normalizePlace = text => String(text||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function includesPlace(address, term) {
    const a=` ${normalizePlace(address)} `,t=` ${normalizePlace(term)} `;
    return a.includes(t);
  }
  function inferState(address) {
    const a=normalizePlace(address);
    if(/\b(fct|abuja|federal capital territory)\b/.test(a)) return 'Federal Capital Territory';
    return stateNames.find(s=>includesPlace(address,s)) || '';
  }
  function inferArea(address,state) {
    return (lgasByState[state]||[]).find(area=>includesPlace(address,area))||'';
  }
  function populateStates(select, firstLabel, firstValue) {
    select.replaceChildren(new Option(firstLabel,firstValue));
    stateNames.forEach(state=>select.add(new Option(state==='Federal Capital Territory'?'FCT (Abuja)':state,state)));
  }
  function populateAreas(select,state,firstLabel,firstValue) {
    const prev=select.value;
    select.replaceChildren(new Option(firstLabel,firstValue));
    const areas=lgasByState[state]||[];
    areas.forEach(area=>select.add(new Option(area,area)));
    select.disabled=!areas.length;
    if(areas.includes(prev))select.value=prev;
  }

  const validPhoto = url => {
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) return url;
    try { const u = new URL(url); return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : ''; }
    catch { return ''; }
  };
  const clean = (value, max=200) => String(value ?? '').trim().slice(0,max);
  const readArray = key => {
    try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const saveArray = (key, values) => {
    try { localStorage.setItem(key, JSON.stringify(values)); return true; }
    catch { showInfo('Unable to save', 'Your browser could not save this change.'); return false; }
  };
  const makeId = () => (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
  const saved = readArray(STORAGE_KEY);
  // Reclassify previously submitted drafts saved by older frontend versions.
  // Preserve the record when storage is unavailable; the display remains correct.
  let legacyReviewFound = false;
  saved.forEach(item => {
    if(item && item.publishRequested===true && item.status==='draft'){
      item.status='review';item.publicVisible=false;legacyReviewFound=true;
    }
  });
  if(legacyReviewFound)saveArray(STORAGE_KEY,saved);
  let listings = saved.filter(x => x && typeof x === 'object' && (x.title || x.name)).map((item, index) => ({
    ...item, id: clean(item.id || `property-${index}`), title: clean(item.title || item.name,120),
    address: clean(item.address || item.location), price: Math.max(0, Number(item.price || 0) || 0),
    type: ['self-contained','flat','executive','shared'].includes(item.type) ? item.type : 'self-contained',
    status: ['available','occupied','review','draft','paused'].includes(item.status) ? item.status : 'draft',
    photo: validPhoto(item.photo || item.image || ''), state: lgasByState[item.state] ? item.state : inferState(item.address || item.location),
    area: clean(item.area||item.lga||inferArea(item.address||item.location,item.state||inferState(item.address||item.location))),
    units: Math.max(1, Number(item.units || 1) || 1),
    createdAt: Number(item.createdAt) || Date.now()-index*1000
  }));
  const filterDefaults = () => ({status:'all',type:'all',state:'all',area:'all',min:0,max:2000000});
  let filters = filterDefaults();
  let pending = {...filters};
  let tab = 'all', query = '', sort = 'newest', editingId = null, deletingId = null;
  let selectedPhoto = '', uploadInProgress = false;
  const filterPanel = $('llFilters');
  const editor = $('llEditor'), confirm = $('llConfirm'), info = $('llMessage');
  const statuses = {available:'Available',occupied:'Occupied / Taken',review:'Under Review',draft:'Draft',paused:'Paused',approved:'Approved',declined:'Verification declined'};
  const effective = item => window.NYSC_VERIFICATION_UI?.propertyState(item)?.displayStatus || (item?.status==='draft'?'draft':'review');
  const statusClasses = {available:'',occupied:'occupied',review:'review',draft:'draft',paused:'paused',approved:'review',declined:'review'};
  const typeNames = {'self-contained':'Self-contained','flat':'1–2 Bed Flat','executive':'3+ Bed Exec','shared':'Shared'};

  function node(tag, cls, content) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (content !== undefined) el.textContent = String(content);
    return el;
  }
  function svg(name) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('aria-hidden','true');
    const use = document.createElementNS('http://www.w3.org/2000/svg','use');
    use.setAttribute('href',`#l-${name}`);
    icon.append(use);return icon;
  }
  function showInfo(title,text) {
    $('llMessageTitle').textContent=title;
    $('llMessageBody').textContent=text;
    if (!info.open) info.showModal();
  }
  function logActivity(description) {
    const records = readArray(ACTIVITY_KEY);
    records.unshift({id:makeId(), text:description, createdAt:Date.now()});
    saveArray(ACTIVITY_KEY,records.slice(0,20));
  }
  function refreshLocations() {
    const stateSelect=$('llLocationState'),areaSelect=$('llLocationArea');
    stateSelect.value=pending.state;
    populateAreas(areaSelect,pending.state,'All areas','all');
    const available=lgasByState[pending.state]||[];
    if(available.includes(pending.area)) areaSelect.value=pending.area;
    else {pending.area='all';areaSelect.value='all';}
  }
  function setChoices(group, selector, active) {
    group.querySelectorAll(selector).forEach(button=>{
      const match=button.dataset[selector==='[data-status]'?'status':'type'] === active;
      button.classList.toggle('is-active',match);
      button.setAttribute('aria-pressed',String(match));
    });
  }
  function filterCount(f) {
    return Number(f.status!=='all') + Number(f.type!=='all') + Number(f.state!=='all') + Number(f.area!=='all') + Number(f.min>0) + Number(f.max<2000000);
  }
  function updateRange() {
    pending.min=Math.min(Number($('llMin').value),Number($('llMax').value));
    pending.max=Math.max(Number($('llMin').value),Number($('llMax').value));
    const high=pending.max>=2000000?'₦2M+':money(pending.max);
    $('llRangeText').textContent=`${money(pending.min)} – ${high}`;
    $('llFilterCount').textContent=`${filterCount(pending)} active`;
  }
  function syncFilterControls(){
    setChoices($('llStatusChoices'),'[data-status]',pending.status);
    setChoices($('llTypeChoices'),'[data-type]',pending.type);
    refreshLocations();
    $('llMin').value=pending.min;$('llMax').value=pending.max;updateRange();
  }
  function toggleFilter(open) {
    filterPanel.hidden=!open;
    $('llOpenFilters').setAttribute('aria-expanded',String(open));
    if(open){pending={...filters};syncFilterControls();$('llCloseFilters').focus();}
    else $('llOpenFilters').focus();
  }
  function updateCounts() {
    $('llAllCount').textContent=listings.length;
    $('llActiveCount').textContent=listings.filter(p=>effective(p)==='available').length;
    $('llOccupiedCount').textContent=listings.filter(p=>effective(p)==='occupied').length;
    $('llReviewCount').textContent=listings.filter(p=>effective(p)==='review').length;
  }
  function filteredListings(){
    const lowquery=query.toLocaleLowerCase();
    const found=listings.filter(item=>{
      if(tab!=='all'&&effective(item)!==tab)return false;
      if(lowquery && ![item.title,item.address,item.id].some(s=>String(s||'').toLocaleLowerCase().includes(lowquery)))return false;
      if(filters.status!=='all'&&effective(item)!==filters.status)return false;
      if(filters.type!=='all'&&item.type!==filters.type)return false;
      if(filters.state!=='all'&&(item.state||inferState(item.address))!==filters.state)return false;
      if(filters.area!=='all'&&(item.area||inferArea(item.address,item.state||inferState(item.address)))!==filters.area)return false;
      if(item.price<filters.min)return false;
      if(filters.max<2000000&&item.price>filters.max)return false;
      return true;
    });
    found.sort((a,b)=>{
      if(sort==='oldest')return a.createdAt-b.createdAt;
      if(sort==='price-asc')return a.price-b.price;
      if(sort==='price-desc')return b.price-a.price;
      return b.createdAt-a.createdAt;
    });
    return found;
  }
  function smallButton(label,icon,cls,fn) {
    const button=node('button',`ll-small-btn ${cls}`,undefined);
    button.type='button';button.append(svg(icon),document.createTextNode(label));
    button.addEventListener('click',fn);
    return button;
  }
  function renderCard(item){
    const visibleStatus=effective(item);
    const card=node('article',`ll-listing-card is-${visibleStatus}`);
    const image=node('div','ll-image-frame');
    if(item.photo){
      const img=document.createElement('img');img.src=item.photo;img.alt=`${item.title} property`;img.loading='lazy';
      img.addEventListener('error',()=>{image.classList.add('has-no-image');img.remove();image.prepend(svg('image'));});
      image.append(img);
    } else {image.classList.add('has-no-image');image.append(svg('image'));}
    if(visibleStatus==='occupied')image.append(node('span','ll-occupied-flag','RENTED'));
    const main=node('div','ll-listing-main');const meta=node('div','ll-listing-meta');
    const badge=node('span',`ll-status ${statusClasses[visibleStatus]||''}`,statuses[visibleStatus]||'Under Review');
    meta.append(badge,node('span','ll-id',`ID: ${item.id.slice(0,15)}`));
    main.append(meta,node('h2','',item.title));
    const address=node('p','ll-address');address.append(svg('pin'),document.createTextNode(item.address));main.append(address);
    const price=node('p','ll-rent');price.textContent=item.price>0?money(item.price):'Price not set';
    if(item.price>0)price.append(node('small','', ' /year'));
    main.append(price);
    if(item.notes)main.append(node('p','ll-notes',clean(item.notes,200)));
    const controls=node('div','ll-listing-actions');
    const views=Math.max(0,Number(item.views)||0), saves=Math.max(0,Number(item.saves)||0),inquiries=Math.max(0,Number(item.inquiries)||0);
    const metrics=node('div','ll-mini-metrics',`${fmt.format(views)} Views   •   ${fmt.format(saves)} Saves   •   ${fmt.format(inquiries)} Inquiries`);
    controls.append(metrics);
    const actions=node('div','ll-btn-row');
    // The publish/occupancy controls cannot mutate a server-confirmed listing
    // until an authenticated availability update endpoint has been implemented.
    if(['available','occupied','paused'].includes(visibleStatus)){
      const isOccupied=visibleStatus==='occupied';
      const label=isOccupied||visibleStatus==='paused'?'Mark as Available':'Mark as Occupied';
      const button=smallButton(label,'check',isOccupied?'is-available':'is-occupation',()=>changeStatus(item.id,isOccupied||visibleStatus==='paused'?'available':'occupied'));
      button.disabled=true;button.title='Availability changes require backend integration';actions.append(button);
    }
    actions.append(smallButton('View Status','eye','',()=>{window.location.href=`landlord-property-status.html?id=${encodeURIComponent(item.id)}`;}));
    actions.append(smallButton('Edit','edit','',()=>{window.location.href=`landlord-manage-listing.html?id=${encodeURIComponent(item.id)}`;}));
    actions.append(smallButton('Delete','trash','is-delete',()=>openDelete(item.id)));
    controls.append(actions);card.append(image,main,controls);
    return card;
  }
  function render() {
    updateCounts();
    const result=filteredListings(), host=$('llListingList');host.replaceChildren();
    $('llResultsCount').textContent=`Showing ${result.length} of ${listings.length}`;
    $('llTabs').querySelectorAll('[data-tab]').forEach(button=>{const match=button.dataset.tab===tab;button.classList.toggle('is-active',match);button.setAttribute('aria-pressed',String(match));});
    if(result.length)result.forEach(item=>host.append(renderCard(item)));
    else {
      const empty=node('div','ll-empty');const ico=node('div','ll-empty-icon');ico.append(svg('building'));empty.append(ico);
      const hasAny=listings.length>0;
      empty.append(node('h2','',hasAny?'No matching properties':'No Properties Yet'));
      empty.append(node('p','',hasAny?'Try another status, search or filter to view your properties.':'Start by adding your first property. It will appear here and on your dashboard.'));
      host.append(empty);
    }
  }
  function changeStatus(id,status){
    const item=listings.find(p=>p.id===id);if(!item)return;
    // No local-storage action may manufacture an official publication decision.
    return;

  }
  function previewPhoto(url){
    const panel=$('llPhotoPreview'),img=$('llPhotoPreviewImg');
    if(!url){panel.hidden=true;img.removeAttribute('src');$('llRemovePhoto').hidden=true;return;}
    img.src=url;panel.hidden=false;$('llRemovePhoto').hidden=false;
  }
  async function compressPhoto(file){
    const allowed=['image/jpeg','image/png','image/webp'];
    if(!allowed.includes(file.type)||file.size>5*1024*1024||file.size===0){throw new Error('Choose a JPG, PNG or WebP image up to 5 MB.');}
    const tempUrl=URL.createObjectURL(file);
    try {
      const image=new Image();
      image.src=tempUrl;
      await image.decode();
      const ratio=Math.min(1,1280/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
      const ctx=canvas.getContext('2d');
      if(!ctx)throw new Error('This browser could not process the photo.');
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      let out=canvas.toDataURL('image/jpeg',.73);
      if(out.length>850000)out=canvas.toDataURL('image/jpeg',.48);
      if(out.length>1050000)throw new Error('This photo is too large to save. Please choose a smaller image.');
      return out;
    } finally {URL.revokeObjectURL(tempUrl);}
  }
  function changeEditorLocation(stateValue,areaValue=''){
    $('llPropertyState').value=stateValue;
    populateAreas($('llPropertyArea'),stateValue,'Select LGA / area','');
    if((lgasByState[stateValue]||[]).includes(areaValue))$('llPropertyArea').value=areaValue;
  }
  function openEditor(id){
    editingId=id??null;
    const existing=listings.find(p=>p.id===id);
    $('llEditorTitle').textContent=existing?'Edit Property':'Add New Property';
    $('llSave').textContent=existing?'Save Changes':'Save Property Draft';
    $('llTitle').value=existing?.title||'';$('llAddress').value=existing?.address||'';
    $('llPrice').value=existing?.price||'';$('llType').value=existing?.type||'self-contained';
    selectedPhoto=existing?.photo&&existing.photo.startsWith('data:image/jpeg;')?existing.photo:'';
    $('llPhoto').value=selectedPhoto?'':existing?.photo||'';
    $('llPhotoFile').value=''; uploadInProgress=false; previewPhoto(existing?.photo||'');
    changeEditorLocation(existing?.state||'',existing?.area||'');
    $('llUnits').value=existing?.units||1;$('llNotes').value=existing?.notes||'';
    $('llFormError').textContent='';
    if(!editor.open)editor.showModal();$('llTitle').focus();
  }
  function saveEditor(event){
    event.preventDefault();
    const title=clean($('llTitle').value,120),address=clean($('llAddress').value);
    if(!title||!address){$('llFormError').textContent='Enter a property title and location.';(!title?$('llTitle'):$('llAddress')).focus();return;}
    if(uploadInProgress){$('llFormError').textContent='Please finish selecting your photo.';return;}
    const photoRaw=$('llPhoto').value.trim(),photo=selectedPhoto||(photoRaw?validPhoto(photoRaw):'');
    if(photoRaw&&!selectedPhoto&&!photo){$('llFormError').textContent='Enter a valid image URL beginning with https:// or http://.';$('llPhoto').focus();return;}
    const rawPrice=$('llPrice').value;
    if(rawPrice!==''&&(!Number.isFinite(Number(rawPrice))||Number(rawPrice)<0)){$('llFormError').textContent='Enter a valid annual rent.';return;}
    const units=Number($('llUnits').value);
    if(!Number.isInteger(units)||units<1||units>9999){$('llFormError').textContent='Rental units must be a whole number between 1 and 9,999.';return;}
    const state=$('llPropertyState').value||inferState(address);
    const area=$('llPropertyArea').value||inferArea(address,state);
    const detail={title,address,state,area,price:Number(rawPrice)||0,type:$('llType').value,photo,units,notes:clean($('llNotes').value,500)};
    const original=listings.find(x=>x.id===editingId);
    // Commit to memory only after storage succeeds, preserving the previous record on quota errors.
    const next=original?listings.map(x=>x.id===editingId?{...x,...detail}:x):[{...detail,id:`property-${makeId()}`,status:'draft',createdAt:Date.now(),views:0,saves:0,inquiries:0},...listings];
    if(saveArray(STORAGE_KEY,next)){
      listings=next;
      logActivity(original?'Property details updated':'Property draft saved');
      if(!original){tab='all';filters=filterDefaults();query='';$('llSearch').value='';}
      editor.close();render();refreshLocations();
    }
  }
  function openDelete(id){
    const item=listings.find(p=>p.id===id);if(!item)return;
    deletingId=id;$('llConfirmBody').textContent=`Delete “${item.title}” from your property records?`;
    if(!confirm.open)confirm.showModal();
  }
  function deleteProperty(){
    if(!deletingId)return;
    const previous=listings;
    listings=listings.filter(p=>p.id!==deletingId);
    if(saveArray(STORAGE_KEY,listings)){logActivity('Property listing deleted');deletingId=null;confirm.close();render();refreshLocations();}
    else listings=previous;
  }
  function readContact(){try{return JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'{}')||{};}catch{return {};}}
  const savedName=(()=>{try{return localStorage.getItem('nyscLandlordDisplayName')||'';}catch{return '';}})();
  const fullName=clean(readContact().fullName)||clean(savedName)||'David';
  const firstName=fullName.split(/\s+/)[0];
  $('llName').textContent=firstName;$('llSideName').textContent=firstName;
  window.addEventListener('nysc:verification-updated',render);
  $('llTabs').addEventListener('click',event=>{const button=event.target.closest('button[data-tab]');if(button){tab=button.dataset.tab;render();}});
  $('llSearch').addEventListener('input',event=>{query=event.target.value.trim();render();});
  $('llSort').addEventListener('change',event=>{sort=event.target.value;render();});
  $('llOpenFilters').addEventListener('click',()=>toggleFilter(filterPanel.hidden));
  $('llCloseFilters').addEventListener('click',()=>toggleFilter(false));
  $('llStatusChoices').addEventListener('click',event=>{const b=event.target.closest('[data-status]');if(!b)return;pending.status=b.dataset.status;syncFilterControls();});
  $('llTypeChoices').addEventListener('click',event=>{const b=event.target.closest('[data-type]');if(!b)return;pending.type=b.dataset.type;syncFilterControls();});
  $('llLocationState').addEventListener('change',event=>{pending.state=event.target.value;pending.area='all';refreshLocations();$('llFilterCount').textContent=`${filterCount(pending)} active`;});
  $('llLocationArea').addEventListener('change',event=>{pending.area=event.target.value;$('llFilterCount').textContent=`${filterCount(pending)} active`;});
  $('llMin').addEventListener('input',updateRange);$('llMax').addEventListener('input',updateRange);
  $('llApply').addEventListener('click',()=>{filters={...pending};toggleFilter(false);render();});
  $('llReset').addEventListener('click',()=>{pending=filterDefaults();filters=filterDefaults();syncFilterControls();render();});
  document.addEventListener('pointerdown',event=>{if(!filterPanel.hidden&&!$('llFilterAnchor').contains(event.target))toggleFilter(false);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!filterPanel.hidden)toggleFilter(false);});
  populateStates($('llLocationState'),'All states','all');
  populateStates($('llPropertyState'),'Select state','');
  $('llPropertyState').addEventListener('change',e=>changeEditorLocation(e.target.value));
  $('llPhoto').addEventListener('input',e=>{
    selectedPhoto='';$('llPhotoFile').value='';
    previewPhoto(validPhoto(e.target.value.trim()));
    $('llFormError').textContent='';
  });
  $('llPhotoFile').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    uploadInProgress=true;$('llSave').disabled=true;$('llFormError').textContent='';
    try {selectedPhoto=await compressPhoto(file);$('llPhoto').value='';previewPhoto(selectedPhoto);}
    catch(err){e.target.value='';$('llFormError').textContent=err.message||'Could not open this photo.';}
    finally{uploadInProgress=false;$('llSave').disabled=false;}
  });
  $('llRemovePhoto').addEventListener('click',()=>{
    selectedPhoto='';$('llPhoto').value='';$('llPhotoFile').value='';previewPhoto('');
  });
  $('llAdd').addEventListener('click',()=>{window.location.href='landlord-add-property.html';});
  $('llEditorForm').addEventListener('submit',saveEditor);
  $('llConfirmDelete').addEventListener('click',deleteProperty);
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
  [editor,confirm,info].forEach(d=>d.addEventListener('click',event=>{if(event.target===d)d.close();}));
  const infoText={messages:['Messages','No messages to display.'],settings:['Settings','Open Profile to update your personal information.'],support:['Support','Contact NYSC Connect through the official support channels.']};
  document.querySelectorAll('[data-info]').forEach(button=>button.addEventListener('click',()=>showInfo(...infoText[button.dataset.info])));
  $('llBell').addEventListener('click',()=>showInfo('Notifications','No notifications to display.'));
  render();refreshLocations();
})();
