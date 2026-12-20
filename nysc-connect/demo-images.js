/*
 * NYSC Connect demonstration photographs.
 * Replace these URLs with your own files when your final images are ready.
 * Example: roomLiving: "images/my-room.jpg"
 * Images from Unsplash are temporary sample photographs, not actual NYSC members
 * or verified properties. See IMAGE-PLACEHOLDERS-README.md for sources.
 */
(() => {
  "use strict";
  const photos = Object.freeze({
    profile: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80",
    roomLiving: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1100&q=80",
    roomKitchen: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1100&q=80",
    roomBedroom: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1100&q=80",
    roomBathroom: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1100&q=80",
    roomSecondLiving: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1100&q=80"
  });
  window.NYSC_DEMO_IMAGES = photos;

  // These files already exist in the project. They are offline fallback assets.
  const fallbackFor = Object.freeze({
    profile: "images/avatar-placeholder.png",
    roomLiving: "images/detail-room-cover.jpg",
    roomKitchen: "images/detail-room-kitchen.jpg",
    roomBedroom: "images/detail-room-bedroom.jpg",
    roomBathroom: "images/detail-room-bathroom.jpg",
    roomSecondLiving: "images/room-living.jpg"
  });
  const fallbackByUrl = new Map(Object.keys(photos).map(key => [photos[key], fallbackFor[key]]));
  document.addEventListener("error", event => {
    const element = event.target;
    if (!element || element.tagName !== "IMG") return;
    const fallback = fallbackByUrl.get(element.getAttribute("src"));
    if (!fallback) return;
    // Avoid loops if a fallback file is also unavailable.
    element.src = fallback;
  }, true);
})();
