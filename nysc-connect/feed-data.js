/* =====================================================================
   NYSC Connect community feed data
   This is the ONE file to edit for post content, names and pictures.

   Each community has its own sample posts that mention real places in that
   state or LGA, for example Ikeja and Surulere for Lagos, Bodija for Oyo.
   A community with no list of its own gets a short set built from its name.

   Every post is written like this:
   post("Chinedu", "5h", "Information", "Who has started CDS registration?\nLet’s share updates", 42, 18)
   which means: name, time, tag, text, likes, comments.

   TO CHANGE A PERSON'S PICTURE: add your link in quotes as a last item, for example
   post("Chinedu", "5h", "Information", "Who has started CDS registration?", 42, 18, "https://i.ibb.co/your-link/chinedu.png")
   Anyone without a link keeps the placeholder picture.

   Information, Accommodation and PPA have their own colour styles.

   A post can also carry extras, added as one last item in curly brackets:
   images: ["https://i.ibb.co/your-link/room.png"]          pictures shown under the text
   chips:  [{ icon: "cash", label: "₦120k / yr" }]         small labels (icons: cash, power, water)
   tags:   ["CDS", "Poll"]                                  hashtags shown above the text
   poll:   { question, options: [{ text, votes }], endsInDays, youVoted }
   When there is no picture to skip over, write undefined where the picture link would go:
   post("Name", "5h", "Accommodation", "Text", 31, 14, undefined, { images: [...] })
   The posts, counts and names are sample content. Replace them with real data
   from your backend when you have one.
   ===================================================================== */

const PLACEHOLDER_AVATAR = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80";

/* Your own picture, shown next to "What's on your mind?" */
const MY_AVATAR = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80"; // Temporary photo. Replace this URL when you have your own profile photo.

/* Numbers shown under each community's name. A community that is not listed here shows
   its member count from community-data.js and hides the "online" part. */
const COMMUNITY_STATS = {
  lagos: { members: "35.2k", online: "412" }
};

/* Replace this with your own picture when you have one */
function post(author, time, tag, text, votes, comments, avatar, extra) {
  return { author, time, tag, text, votes, comments, avatar: avatar || PLACEHOLDER_AVATAR, ...(extra || {}) };
}

const POSTS_BY_COMMUNITY = {

  /* ---------- State communities ---------- */

  lagos: [
    post("Adekunle Bello", "1h", "", "Comparing dates across MDAs and private firms in Lagos so we can coordinate camp clear-outs.", 42, 19, "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80", {
      id: "lagos-feat-poll",
      authorId: "adekunle-bello",
      featured: true,
      tags: ["CDS", "Poll", "PostingMatters"],
      poll: {
        question: "When is your PPA resumption date?",
        options: [
          { text: "Immediate (This week)", votes: 127 },
          { text: "Next week Monday", votes: 76 },
          { text: "Next month", votes: 33 }
        ],
        endsInDays: 2,
        youVoted: 0
      }
    }),
    // Temporary accommodation photos: replace each URL in the images array below.
    post("Amaka", "5h", "Accommodation", "Found a clean, fenced 2-bedroom self-contain near the State Secretariat. Looking for a female corps member to co-share rent (₦120,000 each per annum). Constant water and solar backup installed by the verified landlord.", 31, 14, "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=240&h=240&q=80", {
      id: "lagos-feat-room",
      featured: true,
      images: ["https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1100&q=80"],
      chips: [
        { icon: "cash", label: "₦120k / yr" },
        { icon: "power", label: "Solar Backup" },
        { icon: "water", label: "Borehole Water" }
      ]
    }),
    post("Chinedu", "5h", "Information", "Who has started CDS registration?\nLet’s share updates", 42, 18),
    // Temporary room photos for the Post Details gallery: replace each URL below.
    post("Adeola Esther", "2h", "Accommodation", "Looking for a room around surulere. Budget 100k-150k\nAnyone interested?", 42, 18, "https://images.unsplash.com/photo-1580383922741-c7e160e88953?auto=format&fit=crop&w=240&h=240&q=80", {
      id: "lagos-adeola-room",
      authorId: "adeola-esther",
      images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1100&q=80"],
      detailComments: [
        // Match the local Notifications link to the actual reply in this thread.
        ...(location.protocol === "file:" || ["localhost","127.0.0.1","[::1]"].includes(location.hostname) ? [
          { id: "adeola-reply-john", author: "John", time: "15mins ago", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=80", text: "Check this out!", votes: 0, comments: 0 }
        ] : []),
        { id: "adeola-reply-chinedu", memberId: "chinedu-okafor", author: "Chinedu", time: "35mins ago", avatar: "https://images.unsplash.com/photo-1584713945776-55f3daca7a5b?auto=format&fit=crop&w=240&h=240&q=80", text: "I’m interested, i just messaged you, check your DM", votes: 42, comments: 18, lga: "Ikeja" },
        { id: "adeola-reply-amaka", memberId: "amaka-blessing", author: "Amaka", time: "35mins ago", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=240&h=240&q=80", text: "Thanks I’ll check", votes: 42, comments: 18, lga: "Surulere" }
      ]
    }),
    post("Tobi", "1d", "PPA", "PPA inside Lagos Mainland.\nDrop questions here", 42, 18),
    post("Funke", "1d", "Information", "Anyone heading to the CDS meeting in Ikeja this Thursday?\nLet’s share a ride.", 27, 9),
    post("Ibrahim", "2d", "Accommodation", "Two bedroom flat available near Ikeja.\nNo agent fees.", 35, 14),
    post("Ngozi", "2d", "PPA", "My PPA in Victoria Island is asking for a clearance letter.\nDoes anyone know the format?", 19, 11),
    post("Segun", "3d", "Information", "Best bank for corps members around Lekki?\nShare your experience.", 22, 16),
    // Adekunle's profile posts also appear in this community's All Posts feed.
    // Keep these IDs stable so bookmarks, likes and Post Details use the same records.
    post("Adekunle Bello", "3d", "Accommodation", "Looking for a room around Surulere. Budget: ₦100k – ₦150k. Anyone interested or pairing up for a flat? Pls hit me up!", 56, 21,
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80", {
        id: "profile-adekunle-room", authorId: "adekunle-bello",
        images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1100&q=80", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=80"]
      }),
    post("Adekunle Bello", "3w", "Events", "Great session at the NYSC orientation today. Excited for what’s ahead! Under the sun or in the rain, with dedication and selfless service. 🇳🇬", 56, 21,
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80", {
        id: "profile-adekunle-cds", authorId: "adekunle-bello",
        images: ["https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=80"]
      }),
    post("Adekunle Bello", "3w", "Information", "The Lagos NYSC orientation was amazing! Met so many incredible people across all platoons. Who else is posted to Surulere for primary assignment?", 56, 21,
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80", {
        id: "profile-adekunle-orientation", authorId: "adekunle-bello", images: []
      })
  ],

  osun: [
    post("Tunde", "4h", "Information", "Who has started CDS registration in Osogbo?\nLet’s share updates.", 31, 12),
    post("Bisi", "3h", "Accommodation", "Room available near Fiwasaye, Osogbo.\nQuiet area, good water.", 24, 9),
    post("Kemi", "Yesterday", "Accommodation", "Looking for a roommate in Ile-Ife.\nSomewhere close to OAU.", 18, 14),
    post("Dayo", "1d", "PPA", "PPA at a school in Ilesa.\nAnyone else posted there?", 15, 7),
    post("Sola", "2d", "Information", "Planning ahead for the Osun-Osogbo festival in August.\nAnyone interested in going together?", 46, 21),
    post("Wale", "3d", "Information", "Best way to travel from Osogbo to Ibadan?\nShare prices and parks you trust.", 20, 17)
  ],

  adamawa: [
    post("Aisha", "5h", "Information", "Who has started clearance in Yola?\nPlease share the office hours.", 28, 13),
    post("Musa", "3h", "Accommodation", "Room for rent around Jimeta.\nClose to the main market.", 22, 10),
    post("Hauwa", "Yesterday", "Accommodation", "Looking for a female roommate near the American University of Nigeria.\nAnyone interested?", 17, 8),
    post("Ibrahim", "1d", "PPA", "PPA at Modibbo Adama University, Yola.\nDrop questions here.", 14, 9),
    post("Zainab", "2d", "Information", "Travelling from Yola to Mubi this weekend.\nAnyone want to share a ride?", 25, 12),
    post("Bako", "3d", "Information", "The dry season heat in Yola is serious.\nAny tips for staying cool?", 19, 15)
  ],

  kano: [
    post("Usman", "5h", "Information", "Who has started CDS registration in Kano?\nLet’s share updates.", 40, 17),
    post("Fatima", "2h", "Accommodation", "Looking for a room around Nassarawa GRA.\nAnyone with leads?", 29, 11),
    post("Abdullahi", "Yesterday", "Accommodation", "Found a verified landlord near Sabon Gari.\nContact me if you need details.", 21, 16),
    post("Rabi", "1d", "PPA", "PPA close to Bayero University.\nAny other corps members here?", 16, 8),
    post("Sani", "2d", "Information", "Heading to Kantin Kwari market this Saturday.\nAnyone want to come along?", 33, 19),
    post("Maryam", "3d", "Information", "What is the best way to get around Kano daily?\nKeke, bus or bike?", 18, 22)
  ],

  oyo: [
    post("Segun", "5h", "Information", "Who has started CDS registration in Ibadan?\nLet’s share updates.", 37, 15),
    post("Bukola", "2h", "Accommodation", "Room available around Bodija.\nClose to the market.", 26, 12),
    post("Femi", "Yesterday", "Accommodation", "Looking for a roommate near the University of Ibadan.\nAnyone interested?", 20, 10),
    post("Tolani", "1d", "PPA", "PPA at a school in Ogbomoso.\nAnyone else posted here?", 13, 6),
    post("Kayode", "2d", "Information", "Best place to buy foodstuff in Ibadan?\nBodija market or somewhere cheaper?", 30, 18),
    post("Yetunde", "3d", "Information", "Moving from Dugbe to Challenge every day.\nWhat is the cheapest transport?", 17, 14)
  ],

  fct: [
    post("Chika", "5h", "Information", "Who has started CDS registration in Abuja?\nLet’s share updates.", 44, 20),
    post("Emeka", "3h", "Accommodation", "Looking for a room in Kubwa.\nAnyone with affordable options?", 31, 13),
    post("Halima", "Yesterday", "Accommodation", "Found a verified landlord around Lugbe.\nContact me if you need details.", 22, 11),
    post("Joy", "1d", "PPA", "PPA in Maitama.\nWhat is the best way to get there from Gwarinpa?", 18, 12),
    post("Ahmed", "2d", "Information", "Is Wuse Market cheaper than Garki Market?\nShare your experience.", 27, 16),
    post("Blessing", "3d", "Information", "Any CDS group around Jabi?\nLooking to join one.", 15, 9)
  ],

  edo: [
    post("Osaze", "5h", "Information", "Who has started CDS registration in Benin City?\nLet’s share updates.", 35, 14),
    post("Ehi", "2h", "Accommodation", "Looking for a room around Ugbowo.\nAnyone with leads?", 24, 10),
    post("Iyobosa", "Yesterday", "Accommodation", "Room available near Ring Road, Benin.\nContact me for details.", 19, 12),
    post("Efosa", "1d", "PPA", "PPA in Ekpoma.\nAnyone else posted here?", 12, 7),
    post("Osas", "2d", "Information", "Planning a trip from Benin City to Auchi this weekend.\nAnyone want to share a ride?", 21, 11),
    post("Nosa", "3d", "Information", "Where can I get good food around Sapele Road?\nShare your favourites.", 28, 20)
  ],

  rivers: [
    post("Tamuno", "5h", "Information", "Who has started CDS registration in Port Harcourt?\nLet’s share updates.", 39, 16),
    post("Ibinabo", "2h", "Accommodation", "Looking for a room around Rumuokoro.\nAnyone with affordable options?", 28, 11),
    post("Chinedu", "Yesterday", "Accommodation", "Found a verified landlord near Choba, close to UNIPORT.\nContact me for details.", 20, 13),
    post("Ebiye", "1d", "PPA", "PPA in Trans-Amadi.\nAnyone else posted around here?", 15, 8),
    post("Ogechi", "2d", "Information", "What is the best way to get from Rumuola to GRA?\nShare your tips.", 23, 15),
    post("Preye", "3d", "Information", "Planning a weekend trip to Bonny.\nAnyone want to join?", 18, 10)
  ],

  ogun: [
    post("Kunle", "5h", "Information", "Who has started CDS registration in Abeokuta?\nLet’s share updates.", 33, 14),
    post("Damilola", "2h", "Accommodation", "Looking for a room around Sagamu.\nAnyone with leads?", 22, 9),
    post("Tosin", "Yesterday", "Accommodation", "Room available in Ota.\nClose to the main road. Contact me.", 19, 12),
    post("Bayo", "1d", "PPA", "PPA in Ijebu-Ode.\nAnyone else posted here?", 14, 7),
    post("Abiola", "2d", "Information", "Travelling from Abeokuta to Lagos every week.\nAny cheap transport tips?", 26, 17),
    post("Yinka", "3d", "Information", "Has anyone visited Olumo Rock?\nThinking of going this weekend.", 29, 16)
  ],

  kaduna: [
    post("Danjuma", "5h", "Information", "Who has started CDS registration in Kaduna?\nLet’s share updates.", 30, 13),
    post("Hajara", "3h", "Accommodation", "Looking for a room around Barnawa.\nAnyone with leads?", 21, 10),
    post("Yakubu", "Yesterday", "Accommodation", "Room available near Ungwan Rimi.\nContact me for details.", 17, 9),
    post("Ladi", "1d", "PPA", "PPA in Zaria.\nAnyone else posted near ABU?", 13, 8),
    post("Nuhu", "2d", "Information", "Travelling from Kaduna to Zaria this weekend.\nAnyone want to share a ride?", 24, 12),
    post("Rahila", "3d", "Information", "What is the best market in Kaduna for foodstuff?\nShare your tips.", 18, 14)
  ],

  enugu: [
    post("Obinna", "5h", "Information", "Who has started CDS registration in Enugu?\nLet’s share updates.", 34, 15),
    post("Nkechi", "2h", "Accommodation", "Looking for a room around Independence Layout.\nAnyone with leads?", 25, 11),
    post("Ugochukwu", "Yesterday", "Accommodation", "Room available near New Haven.\nContact me for details.", 18, 10),
    post("Ifeoma", "1d", "PPA", "PPA in Nsukka.\nAnyone else posted near UNN?", 14, 7),
    post("Chidera", "2d", "Information", "Planning a weekend trip around Enugu.\nAny places worth visiting?", 22, 13),
    post("Kelechi", "3d", "Information", "How do I get from Abakpa to Emene daily?\nShare your transport tips.", 16, 12)
  ],

  delta: [
    post("Ovie", "5h", "Information", "Who has started CDS registration in Asaba?\nLet’s share updates.", 32, 14),
    post("Tega", "2h", "Accommodation", "Looking for a room around Okpanam Road.\nAnyone with leads?", 23, 10),
    post("Ejiro", "Yesterday", "Accommodation", "Room available in Warri.\nClose to the main road. Contact me.", 18, 11),
    post("Oghenekaro", "1d", "PPA", "PPA in Sapele.\nAnyone else posted here?", 13, 6),
    post("Efe", "2d", "Information", "Travelling from Asaba to Warri this weekend.\nAnyone want to share a ride?", 25, 13),
    post("Ufuoma", "3d", "Information", "What is the best market in Asaba for foodstuff?\nShare your tips.", 17, 12)
  ],

  /* ---------- Lagos LGA communities ---------- */

  "lagos-ikeja": [
    post("Adaeze", "3h", "Information", "Who has started CDS registration in Ikeja?\nLet’s share updates.", 29, 12),
    post("Tayo", "2h", "Accommodation", "Looking for a room around Allen Avenue.\nAnyone with leads?", 24, 11),
    post("Bimpe", "Yesterday", "Accommodation", "Room available near Oba Akran.\nContact me for details.", 17, 9),
    post("Chuka", "1d", "PPA", "PPA around Alausa.\nHow do I get there from Maryland?", 14, 10),
    post("Hadiza", "2d", "Information", "What is the best time to go to Computer Village?\nIt always looks so busy.", 21, 15)
  ],

  "lagos-eti-osa": [
    post("Lola", "3h", "Information", "Who has started CDS registration in Eti-Osa?\nLet’s share updates.", 27, 12),
    post("Gbenga", "2h", "Accommodation", "Looking for a room around Ajah.\nAnyone with affordable options?", 25, 13),
    post("Tobenna", "Yesterday", "Accommodation", "Found a verified landlord near Lekki Phase 1.\nContact me if you need details.", 19, 10),
    post("Zuwaira", "1d", "PPA", "PPA on Victoria Island.\nWhat is the best way to get there from Ajah?", 16, 11),
    post("Niyi", "2d", "Information", "Lekki-Epe Expressway traffic is serious in the morning.\nAny tips for getting to work early?", 28, 18)
  ],

  "lagos-somolu": [
    post("Rotimi", "3h", "Information", "Who has started CDS registration in Somolu?\nLet’s share updates.", 24, 10),
    post("Kafayat", "2h", "Accommodation", "Looking for a room around Bariga.\nAnyone with leads?", 20, 9),
    post("Anu", "Yesterday", "Accommodation", "Room available near Pedro.\nContact me for details.", 15, 8),
    post("Okon", "1d", "PPA", "PPA around Onipanu.\nAnyone else posted here?", 12, 6),
    post("Sade", "2d", "Information", "What is the best way to get from Bariga to Yaba?\nShare your tips.", 18, 13)
  ],

  "lagos-kosofe": [
    post("Ayo", "3h", "Information", "Who has started CDS registration in Kosofe?\nLet’s share updates.", 25, 11),
    post("Rasheed", "2h", "Accommodation", "Looking for a room around Ketu.\nAnyone with leads?", 21, 10),
    post("Ify", "Yesterday", "Accommodation", "Room available near Ojota.\nContact me for details.", 16, 9),
    post("Yusuf", "1d", "PPA", "PPA around Ogudu.\nAnyone else posted here?", 13, 7),
    post("Chioma", "2d", "Information", "Is Mile 12 market good for foodstuff?\nShare your experience.", 23, 14)
  ],

  "lagos-surulere": [
    post("Folake", "3h", "Information", "Who has started CDS registration in Surulere?\nLet’s share updates.", 26, 11),
    post("Dele", "2h", "Accommodation", "Looking for a room around Adeniran Ogunsanya Street.\nAnyone with leads?", 22, 10),
    post("Nneka", "Yesterday", "Accommodation", "Room available near Aguda.\nContact me for details.", 17, 8),
    post("Ismail", "1d", "PPA", "PPA around Ojuelegba.\nAnyone else posted here?", 14, 7),
    post("Titi", "2d", "Information", "Has anyone been to the National Stadium?\nIs it worth a visit?", 19, 12)
  ],

  "lagos-lagos-mainland": [
    post("Wumi", "3h", "Information", "Who has started CDS registration in Lagos Mainland?\nLet’s share updates.", 28, 12),
    post("Ebuka", "2h", "Accommodation", "Looking for a room around Yaba.\nAnyone with leads?", 24, 11),
    post("Salma", "Yesterday", "Accommodation", "Room available near Ebute Metta.\nContact me for details.", 16, 9),
    post("Bode", "1d", "PPA", "PPA around Oyingbo.\nAnyone else posted here?", 13, 6),
    post("Ada", "2d", "Information", "What is the best bus from Yaba to Ikeja?\nShare your tips.", 20, 13)
  ],

  "lagos-lagos-island": [
    post("Kehinde", "3h", "Information", "Who has started CDS registration on Lagos Island?\nLet’s share updates.", 23, 10),
    post("Uche", "2h", "Accommodation", "Looking for a room around Obalende.\nAnyone with leads?", 19, 9),
    post("Latifat", "Yesterday", "Accommodation", "Room available near Marina.\nContact me for details.", 15, 7),
    post("Gozie", "1d", "PPA", "PPA around Idumota.\nAnyone else posted here?", 12, 6),
    post("Peju", "2d", "Information", "Is Balogun market cheaper for fabric?\nShare your experience.", 22, 14)
  ],

  "lagos-alimosho": [
    post("Remi", "3h", "Information", "Who has started CDS registration in Alimosho?\nLet’s share updates.", 30, 13),
    post("Chidi", "2h", "Accommodation", "Looking for a room around Egbeda.\nAnyone with affordable options?", 26, 12),
    post("Mariam", "Yesterday", "Accommodation", "Room available near Ikotun.\nContact me for details.", 18, 9),
    post("Seyi", "1d", "PPA", "PPA around Ipaja.\nAnyone else posted here?", 14, 8),
    post("Ify", "2d", "Information", "Going from Iyana-Ipaja to Ikeja daily.\nWhat is the cheapest transport?", 24, 16)
  ],

  "lagos-ikorodu": [
    post("Jide", "3h", "Information", "Who has started CDS registration in Ikorodu?\nLet’s share updates.", 27, 12),
    post("Nana", "2h", "Accommodation", "Looking for a room around Ikorodu Garage.\nAnyone with leads?", 23, 10),
    post("Oluchi", "Yesterday", "Accommodation", "Room available near Igbogbo.\nContact me for details.", 16, 8),
    post("Habeeb", "1d", "PPA", "PPA around Majidun.\nAnyone else posted here?", 13, 7),
    post("Temi", "2d", "Information", "Is the Ikorodu ferry faster than the road?\nShare your experience.", 25, 15)
  ]
};

/* Any community without a list above (a state or an LGA) gets these four, built from its name */
function fallbackPosts(place) {
  return [
    post("Chidi", "4h", "Information", `Who is posted to ${place}?\nLet’s connect and share updates.`, 21, 9),
    post("Amina", "2h", "Accommodation", `Looking for a room in ${place}.\nAny leads on affordable places?`, 18, 8),
    post("Tunde", "Yesterday", "PPA", `Anyone with a PPA in ${place}?\nShare your experience so far.`, 12, 6),
    post("Ngozi", "1d", "Information", `What is the best way to move around ${place} daily?\nTips welcome.`, 15, 10)
  ];
}

/* Stable sample IDs keep votes, likes and saves attached to the same post
   if a new sample is inserted earlier in its community list. For live data,
   the backend will provide immutable IDs instead. */
function samplePostKey(p) {
  const content = [p.author, p.text, p.poll?.question || ""].join("|");
  let hash = 2166136261;
  for (let i = 0; i < content.length; i++) {
    hash ^= content.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function postsFor(community) {
  const place = community.name.replace(/ (State )?Community$/, "").replace(/ LGA$/, "");
  const list = POSTS_BY_COMMUNITY[community.id] || fallbackPosts(place);
  return list.map((p) => ({ ...p, id: p.id || `${community.id}-${samplePostKey(p)}` }));
}

/* People shown under "Online members" */
const ONLINE_MEMBERS = [
  { name: "Member 1", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80" },
  { name: "Member 2", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80" },
  { name: "Member 3", avatar: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?auto=format&fit=crop&w=240&h=240&q=80" },
  { name: "Member 4", avatar: "https://images.unsplash.com/photo-1584713945776-55f3daca7a5b?auto=format&fit=crop&w=240&h=240&q=80" },
  { name: "Member 5", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&h=240&q=80" }
];

/* The "+12" bubble after the pictures */
const ONLINE_MORE = 12;
