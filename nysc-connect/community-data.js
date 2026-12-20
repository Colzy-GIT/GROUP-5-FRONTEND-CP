/* =====================================================================
   NYSC Connect community data
   This is the ONE file to edit for community pictures and sample lists.

   Each community has its own direct online image URL in the image field.
   Replace that URL with your actual hosted state/LGA image when ready.
   The pictures below are temporary location/landscape photographs, not official
   state or LGA logos. Lagos LGA previews reuse general Lagos photographs until
   you replace them with photos relevant to each LGA.
   Online image hosts can change or block embedded images; use your own hosted
   links for production and check each image's permission/licence.

   The member counts are sample numbers. Replace these lists with real data
   from your backend when you have one.
   ===================================================================== */

const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1530785602389-07594beb8b73?auto=format&fit=crop&w=160&h=160&q=75";

/* ---------- States (the buttons on the first view) ---------- */
const STATES = [
  "Lagos State", "Abuja (FCT)", "Oyo State", "Osun State", "Kano State", "Edo State", "Rivers State", "Adamawa State"
];

/* ---------- State communities (Recently Added on the first view) ---------- */
const COMMUNITIES = [
  { id: "lagos", name: "Lagos State Community", members: "1.2k", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
  { id: "osun", name: "Osun State Community", members: "1.2k", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Osun_Sacred_Grove_forest_Osogbo.jpg?width=320" },
  { id: "adamawa", name: "Adamawa State Community", members: "1.2k", image: "https://upload.wikimedia.org/wikipedia/commons/7/78/Farm_land_and_mountain_range_Adamawa_State_Nigeria.jpg" },
  { id: "kano", name: "Kano State Community", members: "1.2k", image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Emirs_Palace_Gate_Kano_%2CKofar_Kudu.jpg" },
  { id: "oyo", name: "Oyo State Community", members: "980", image: "https://obamanproperties.com/wp-content/uploads/2024/08/ibadan.jpg" },
  { id: "fct", name: "Abuja (FCT) Community", members: "1.5k", image: "https://www.nairaland.com/attachments/11269632_711028594016433607598921785814566374542725n_jpeg2cffeddc03488defa5b702428c686ae0" },
  { id: "edo", name: "Edo State Community", members: "760", image: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Airport_Road%2C_Benin_City_01.jpg" },
  { id: "rivers", name: "Rivers State Community", members: "1.1k", image: "https://www.platow.de/app/uploads/bis-images/185593/adobestock_466007737-scaled-960x9999.jpeg" },
  { id: "ogun", name: "Ogun State Community", members: "890", image: "https://upload.wikimedia.org/wikipedia/commons/1/18/Olumo_rock_tourist.jpg" },
  { id: "kaduna", name: "Kaduna State Community", members: "640", image: "https://ik.imagekit.io/allofhealth/image_38983e51.png" },
  { id: "enugu", name: "Enugu State Community", members: "720", image: "https://ogbonoblog.com/wp-content/uploads/2024/09/IMG_1812.jpeg" },
  { id: "delta", name: "Delta State Community", members: "810", image: "https://www.nairaland.com/attachments/11774202_asaba2_jpgc7377eab60d469dd62a58d0b01cefa00" },
];

/* ---------- LGA communities, shown after a state is chosen ----------
   Only Lagos State is filled in. Add other states the same way: copy a line,
   change state, id, name and members. A state with no LGA lines shows a
   "not available yet" message. */
const LGA_COMMUNITIES = [
  { id: "lagos-ikeja", state: "Lagos State", name: "Ikeja LGA", members: "1.2k", image: "https://upload.wikimedia.org/wikipedia/commons/6/64/COMPUTER_VILLAGE_3%2C_IKEJA.jpg" },
  { id: "lagos-eti-osa", state: "Lagos State", name: "Eti-Osa LGA", members: "1.2k", image: "https://populationconnection.org/wp-content/uploads/2021/09/business-district_lagos_page-5.jpeg" },
  { id: "lagos-somolu", state: "Lagos State", name: "Somolu LGA", members: "1.2k", image: "https://africantechdaily.com/static/images/articles/nigeria-and-africa-pursue-seamless-digital-economy-as-race-approaches-20260201.jpg" },
  { id: "lagos-kosofe", state: "Lagos State", name: "Kosofe LGA", members: "1.2k", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
  { id: "lagos-surulere", state: "Lagos State", name: "Surulere LGA", members: "1.1k", image: "https://estateintel.com/assets-ei/2017/06/DSC06402.jpg" },
  { id: "lagos-agege", state: "Lagos State", name: "Agege LGA", members: "950", image: "https://populationconnection.org/wp-content/uploads/2021/09/business-district_lagos_page-5.jpeg" },
  { id: "lagos-apapa", state: "Lagos State", name: "Apapa LGA", members: "720", image: "https://africantechdaily.com/static/images/articles/nigeria-and-africa-pursue-seamless-digital-economy-as-race-approaches-20260201.jpg" },
  { id: "lagos-lagos-mainland", state: "Lagos State", name: "Lagos Mainland LGA", members: "880", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
  { id: "lagos-lagos-island", state: "Lagos State", name: "Lagos Island LGA", members: "790", image: "https://estateintel.com/assets-ei/2017/06/DSC06402.jpg" },
  { id: "lagos-epe", state: "Lagos State", name: "Epe LGA", members: "430", image: "https://populationconnection.org/wp-content/uploads/2021/09/business-district_lagos_page-5.jpeg" },
  { id: "lagos-badagry", state: "Lagos State", name: "Badagry LGA", members: "410", image: "https://africantechdaily.com/static/images/articles/nigeria-and-africa-pursue-seamless-digital-economy-as-race-approaches-20260201.jpg" },
  { id: "lagos-alimosho", state: "Lagos State", name: "Alimosho LGA", members: "1.4k", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
  { id: "lagos-ajeromi-ifelodun", state: "Lagos State", name: "Ajeromi-Ifelodun LGA", members: "560", image: "https://estateintel.com/assets-ei/2017/06/DSC06402.jpg" },
  { id: "lagos-amuwo-odofin", state: "Lagos State", name: "Amuwo-Odofin LGA", members: "620", image: "https://populationconnection.org/wp-content/uploads/2021/09/business-district_lagos_page-5.jpeg" },
  { id: "lagos-ibeju-lekki", state: "Lagos State", name: "Ibeju-Lekki LGA", members: "480", image: "https://africantechdaily.com/static/images/articles/nigeria-and-africa-pursue-seamless-digital-economy-as-race-approaches-20260201.jpg" },
  { id: "lagos-ifako-ijaiye", state: "Lagos State", name: "Ifako-Ijaiye LGA", members: "530", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
  { id: "lagos-ikorodu", state: "Lagos State", name: "Ikorodu LGA", members: "1.0k", image: "https://estateintel.com/assets-ei/2017/06/DSC06402.jpg" },
  { id: "lagos-mushin", state: "Lagos State", name: "Mushin LGA", members: "840", image: "https://populationconnection.org/wp-content/uploads/2021/09/business-district_lagos_page-5.jpeg" },
  { id: "lagos-ojo", state: "Lagos State", name: "Ojo LGA", members: "690", image: "https://africantechdaily.com/static/images/articles/nigeria-and-africa-pursue-seamless-digital-economy-as-race-approaches-20260201.jpg" },
  { id: "lagos-oshodi-isolo", state: "Lagos State", name: "Oshodi-Isolo LGA", members: "770", image: "https://agorapolicy.org/images/joomlart/news/detail/nigeria.jpg" },
];

/* The LGA buttons shown first for each state (the rest appear when searching) */
const LGA_FEATURED = {
  "Lagos State": ["Ikeja", "Surulere", "Agege", "Apapa", "Lagos Mainland", "Lagos Island", "Epe", "Badagry"]
};

/* The communities listed under "My communities" in the design */
const DEFAULT_MINE = (() => {
  const initiallyJoined = ["lagos", "osun", "adamawa", "kano"];
  // The first-visit defaults can be exited just like any other community.
  // Leave the predefined list unchanged until the user actually exits one.
  try {
    const exited = JSON.parse(localStorage.getItem("nyscExitedCommunities") || "[]");
    return Array.isArray(exited) ? initiallyJoined.filter(id => !exited.includes(id)) : initiallyJoined;
  } catch (err) {
    return initiallyJoined;
  }
})();
