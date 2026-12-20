(() => {
  'use strict';
  // Frontend-only onboarding. A backend must validate, protect and store real account details.
  const form = document.getElementById('landlordProfileForm');
  const name = document.getElementById('lpName');
  const email = document.getElementById('lpEmail');
  const phone = document.getElementById('lpPhone');
  const state = document.getElementById('lpState');
  const lga = document.getElementById('lpLga');
  const address = document.getElementById('lpAddress');
  const photo = document.getElementById('lpPhoto');
  const photoPreview = document.getElementById('lpPhotoPreview');
  const photoError = document.getElementById('lpPhotoError');
  const percentage = document.getElementById('lpPercent');
  const progress = document.getElementById('lpProgress');
  const bar = document.getElementById('lpProgressBar');
  const dialog = document.getElementById('lpDialog');
  let photoUrl = null;

  // Nigeria: 36 states + FCT, 774 local government areas / FCT area councils.
  // Reference: https://github.com/temikeezy/nigeria-geojson-data (MIT)
  // Cross-checked state LGA counts with the Open Admin Data Nigeria list (CC BY 4.0).
  // Common spelling variations have been normalised for form display.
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
  for (const label of Object.keys(lgasByState).sort((a, b) => a.localeCompare(b))) {
    state.add(new Option(label, label));
  }
  state.value = '';

  function populateLgas() {
    const previous = lga.value;
    const options = lgasByState[state.value] || [];
    lga.replaceChildren(new Option('Select LGA', ''));
    for (const label of options) lga.add(new Option(label, label));
    lga.value = options.includes(previous) ? previous : '';
    lga.disabled = options.length === 0;
    clearError(lga);
    updateProgress();
  }
  state.addEventListener('change', () => {
    // A different state must never retain an LGA from the previous state.
    lga.value = '';
    clearError(state);
    populateLgas();
  });
  lga.addEventListener('change', () => { clearError(lga); updateProgress(); });

  try {
    const pending = JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact') || '{}');
    if (pending && typeof pending === 'object') {
      if (typeof pending.fullName === 'string') name.value = pending.fullName;
      if (typeof pending.email === 'string') email.value = pending.email;
      if (typeof pending.phone === 'string') phone.value = pending.phone;
    }
  } catch (_) { /* The form is still usable without saved registration details. */ }
  if (!name.value.trim()) { try { name.value=localStorage.getItem('nyscLandlordDisplayName')||''; } catch (_) {} }
  // Existing account details are kept separately from temporary signup contact.
  // Edit mode returns to Profile Overview instead of repeating identity onboarding.
  const editMode = new URLSearchParams(window.location.search).get('edit') === '1';
  const savedProfile = (() => {
    try { const data=JSON.parse(localStorage.getItem('nyscLandlordProfile')||'null');return data && typeof data==='object' && !Array.isArray(data) ? data : {}; }
    catch (_) {return {};}
  })();
  // Never reuse another account's details during a fresh registration.
  const reusableProfile = (() => {
    if (editMode) return savedProfile;
    try {
      const contact=JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact')||'null');
      const email=String(contact?.email||'').trim().toLowerCase();
      return email && email===String(savedProfile.email||'').trim().toLowerCase() ? savedProfile : {};
    } catch (_) {return {};}
  })();
  if (editMode) {
    document.title='Edit Profile | NYSC Connect Landlord';
    const heading=document.querySelector('.lp-topbar h1');
    if (heading) heading.textContent='Edit Profile';
    const subheading=document.querySelector('.lp-topbar p');
    if (subheading) subheading.textContent='Update your personal information.';
    const action=form.querySelector('button[type="submit"]');
    if (action) action.textContent='Save Changes';
    const back=form.querySelector('.lp-back');
    if (back) {back.href='landlord-profile-overview.html';back.textContent='Back to My Profile';}
    const intro=document.querySelector('.lp-card-heading h2');
    if (intro) intro.textContent='Personal Information';
  }
  for (const [field,value] of [[name,reusableProfile.fullName],[email,reusableProfile.email],
      [phone,reusableProfile.phone],[address,reusableProfile.address]]) {
    if (typeof value==='string' && value.trim()) field.value=value;
  }
  if (typeof reusableProfile.state==='string' && lgasByState[reusableProfile.state]) state.value=reusableProfile.state;
  populateLgas();
  if(typeof reusableProfile.lga==='string' && (lgasByState[state.value]||[]).includes(reusableProfile.lga)) lga.value=reusableProfile.lga;
  let profilePhoto = typeof reusableProfile.photo==='string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(reusableProfile.photo) ? reusableProfile.photo : '';
  if (profilePhoto) {const img=document.createElement('img');img.src=profilePhoto;img.alt='Your profile photo';photoPreview.replaceChildren(img);}
  let photoReady=Promise.resolve();


  function setError(input, message, errorId) {
    const error = document.getElementById(errorId);
    error.textContent = message;
    input.classList.toggle('is-error', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }
  function clearError(input) {
    const map = {lpName:'lpNameError',lpEmail:'lpEmailError',lpPhone:'lpPhoneError',lpState:'lpStateError',lpLga:'lpLgaError',lpAddress:'lpAddressError'};
    if (map[input.id]) setError(input,'',map[input.id]);
  }
  function checkLga() { return Boolean(state.value && (lgasByState[state.value] || []).includes(lga.value)); }
  function updateProgress() {
    // Only required profile fields contribute. The optional photo does not.
    // An empty form starts at 0%; six valid required fields make 100%.
    const complete = [
      name.value.trim().length >= 3,
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()),
      /^\+?\d{10,15}$/.test(phone.value.replace(/[\s()-]/g,'')),
      Boolean(state.value && lgasByState[state.value]),
      checkLga(),
      address.value.trim().length >= 10
    ].filter(Boolean).length;
    const value = Math.round(complete / 6 * 100);
    percentage.textContent = value + '%';
    bar.style.width = value + '%';
    progress.setAttribute('aria-valuenow', String(value));
  }
  for (const input of [name,email,phone,address]) input.addEventListener('input', () => { clearError(input); updateProgress(); });
  updateProgress();

  function releasePhoto() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = null;
  }
  photo.addEventListener('change', () => {
    const file = photo.files && photo.files[0];
    photoError.textContent = '';
    if (!file) return;
    if (!['image/jpeg','image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      photoError.textContent = 'Choose a JPG or PNG image no larger than 5MB.';
      photo.value = '';
      return;
    }
    releasePhoto();
    photoUrl = URL.createObjectURL(file);
    const image = document.createElement('img');
    image.src = photoUrl;
    image.alt = 'Your selected profile photo';
    photoPreview.replaceChildren(image);
    // Keep a small avatar only. Full-size files and identity documents are not
    // saved in browser storage; production photos need a secure upload service.
    photoReady = new Promise(resolve => {
      const reader=new FileReader();
      reader.onerror=()=>{photoError.textContent='Could not read the photograph.';resolve();};
      reader.onload=()=>{
        const original=new Image();
        original.onerror=()=>{photoError.textContent='Could not process the photograph.';resolve();};
        original.onload=()=>{
          try {
            const ratio=Math.min(1,360/Math.max(original.width,original.height));
            const canvas=document.createElement('canvas');
            canvas.width=Math.max(1,Math.round(original.width*ratio));
            canvas.height=Math.max(1,Math.round(original.height*ratio));
            canvas.getContext('2d').drawImage(original,0,0,canvas.width,canvas.height);
            profilePhoto=canvas.toDataURL('image/jpeg',.78);
          } catch (_) {photoError.textContent='Could not process the photograph.';}
          resolve();
        };
        original.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
  });
  document.getElementById('lpRemovePhoto').addEventListener('click', () => {
    releasePhoto();
    photo.value = '';
    photoPreview.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.1"/><path d="M5.5 20c0-4 2.9-6.5 6.5-6.5s6.5 2.5 6.5 6.5"/></svg>';
    profilePhoto=''; photoReady=Promise.resolve();
    photoError.textContent = '';
  });
  window.addEventListener('pagehide',releasePhoto);

  function openDialog(title, message) {
    document.getElementById('lpDialogTitle').textContent = title;
    document.getElementById('lpDialogMessage').textContent = message;
    if (!dialog.open) dialog.showModal();
  }
  document.getElementById('lpDialogClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.getElementById('lpSupport').addEventListener('click', () => { window.location.href = 'landlord-support.html'; });
  document.getElementById('lpNotifications').addEventListener('click', () => openDialog('Notifications', 'No notifications to display.'));
  document.getElementById('lpAccount').addEventListener('click', () => openDialog('Account', 'Complete your personal information to continue to identity verification.'));
  document.querySelectorAll('[data-lp-info]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    openDialog('NYSC Connect', 'Unable to open this page. Please use the available navigation links.');
  }));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const checks = [
      [name, name.value.trim().length >= 3 ? '' : 'Enter your full name (at least 3 characters).','lpNameError'],
      [email,/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter a valid email address.','lpEmailError'],
      [phone,/^\+?\d{10,15}$/.test(phone.value.replace(/[\s()-]/g,'')) ? '' : 'Enter a valid phone number (10 to 15 digits).','lpPhoneError'],
      [state,state.value ? '' : 'Choose your state of residence.','lpStateError'],
      [lga,checkLga() ? '' : 'Choose your LGA.','lpLgaError'],
      [address,address.value.trim().length >= 10 ? '' : 'Enter your residential address (at least 10 characters).','lpAddressError']
    ];
    let firstInvalid = null;
    for (const [input,message,id] of checks) {
      if (!setError(input,message,id) && !firstInvalid) firstInvalid = input;
    }
    if (firstInvalid) {firstInvalid.focus();return;}
    updateProgress();
    await photoReady;
    if (photoError.textContent) return;
    // Preserve the original signup date for this email. Editing must not manufacture a joining date.
    const emailKey = email.value.trim().toLowerCase();
    const isValidDate = value => typeof value === 'string' && !Number.isNaN(Date.parse(value)) && Date.parse(value) <= Date.now();
    const registration = (() => {
      try { return JSON.parse(localStorage.getItem('nyscLandlordRegistration') || 'null'); }
      catch (_) { return null; }
    })();
    const pendingRegistration = (() => {
      try { return JSON.parse(sessionStorage.getItem('nyscLandlordPendingContact') || 'null'); }
      catch (_) { return null; }
    })();
    const matchingDate = source => source && emailKey === String(source.email || '').trim().toLowerCase() && isValidDate(source.createdAt)
      ? source.createdAt : null;
    const originalDate = (isValidDate(reusableProfile.createdAt) ? reusableProfile.createdAt : null)
      || matchingDate(registration) || matchingDate(pendingRegistration);
    const profile = {
      fullName:name.value.trim(),email:email.value.trim(),phone:phone.value.trim(),
      state:state.value,lga:lga.value,address:address.value.trim(),
      photo:profilePhoto,createdAt:originalDate || (editMode ? undefined : new Date().toISOString())
    };
    try {
      localStorage.setItem('nyscLandlordProfile',JSON.stringify(profile));
      localStorage.setItem('nyscLandlordDisplayName',profile.fullName);
    } catch (_) {
      openDialog('Unable to Save','Your browser could not save the profile information. Please check available storage and try again.');
      return;
    }
    // Saving an edited profile is not identity approval or a new verification.
    window.location.href = editMode ? 'landlord-profile-overview.html' : 'landlord-identity.html';
  });
})();
