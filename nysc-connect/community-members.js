/* NYSC Connect community member directory. Frontend sample records only.
   Temporary photograph URLs are directly in the avatar fields below.
   Replace any URL with your own hosted image when available. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const communities = [...COMMUNITIES, ...LGA_COMMUNITIES];
  const params = new URLSearchParams(window.location.search);
  const current = communities.find(c => c.id === params.get("c")) || COMMUNITIES[0];
  const escapeHtml = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const photoUrl = value => /^https:\/\/[^\s"'<>]+$/i.test(String(value || "")) ? String(value) : "";
  const safePhoto = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80";
  const members = [
    { id: "adekunle-bello", name: "Adekunle Bello", handle: "@Adekunle_NYSC", lga: "Surulere LGA", online: true, avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "adeola-esther", name: "Adeola Esther", handle: "@adeola_esther", lga: "Surulere LGA", online: true, avatar: "https://images.unsplash.com/photo-1580383922741-c7e160e88953?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "amaka-blessing", name: "Amaka Blessing", handle: "@amakablessing", lga: "Yaba LGA", online: false, avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "tobi-frank", name: "Tobi Frank", handle: "@tobi_frank", lga: "Yaba LGA", online: true, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "maryam-usman", name: "Maryam Usman", handle: "@maryamusman", lga: "Agege LGA", online: false, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "chinedu-okafor", name: "Chinedu Okafor", handle: "@chineduokafor", lga: "Ikeja LGA", online: true, avatar: "https://images.unsplash.com/photo-1584713945776-55f3daca7a5b?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "adaeze-obi", name: "Adaeze Obi", handle: "@adaezeobi", lga: "Eti-Osa LGA", online: true, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "ibrahim-musa", name: "Ibrahim Musa", handle: "@ibrahimmusa", lga: "Alimosho LGA", online: false, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "funke-balogun", name: "Funke Balogun", handle: "@funkebalogun", lga: "Surulere LGA", online: true, avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "seyi-adewale", name: "Seyi Adewale", handle: "@seyiadewale", lga: "Kosofe LGA", online: true, avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "halima-yusuf", name: "Halima Yusuf", handle: "@halimayusuf", lga: "Ikeja LGA", online: false, avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "emeka-nwosu", name: "Emeka Nwosu", handle: "@emekanwosu", lga: "Lagos Mainland LGA", online: true, avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&h=240&q=80" },
    { id: "zainab-sani", name: "Zainab Sani", handle: "@zainabsani", lga: "Ikorodu LGA", online: false, avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=240&h=240&q=80" }
  ];

  const lgaNames = {
    osun: ["Osogbo LGA", "Ife Central LGA", "Ilesa East LGA", "Ede North LGA"],
    adamawa: ["Yola North LGA", "Yola South LGA", "Girei LGA", "Mubi North LGA"],
    kano: ["Nassarawa LGA", "Fagge LGA", "Tarauni LGA", "Gwale LGA"],
    oyo: ["Ibadan North LGA", "Ibadan South West LGA", "Akinyele LGA", "Egbeda LGA"],
    fct: ["AMAC", "Bwari Area Council", "Gwagwalada Area Council", "Kuje Area Council"],
    edo: ["Oredo LGA", "Egor LGA", "Ikpoba-Okha LGA", "Ovia North-East LGA"],
    rivers: ["Obio-Akpor LGA", "Port Harcourt LGA", "Eleme LGA", "Oyigbo LGA"],
    ogun: ["Abeokuta South LGA", "Ado-Odo/Ota LGA", "Sagamu LGA", "Ijebu Ode LGA"],
    kaduna: ["Kaduna North LGA", "Chikun LGA", "Sabon Gari LGA", "Zaria LGA"],
    enugu: ["Enugu North LGA", "Nsukka LGA", "Enugu East LGA", "Udi LGA"],
    delta: ["Oshimili South LGA", "Warri South LGA", "Sapele LGA", "Ughelli North LGA"]
  };
  const stateId = current.id.startsWith("lagos-") ? "lagos" : current.id;
  if (lgaNames[stateId]) {
    members.forEach((m, i) => { m.lga = lgaNames[stateId][i % lgaNames[stateId].length]; });
  } else if (current.id.startsWith("lagos-")) {
    // Use the selected LGA for these demonstration profiles.
    members.forEach(m => { m.lga = current.name; });
  }

  function readJoined() {
    try { const value = JSON.parse(localStorage.getItem("nyscJoinedCommunities") || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  const mine = [...new Set([...DEFAULT_MINE, ...readJoined()])];
  $("myList").innerHTML = mine.map(id => communities.find(c => c.id === id)).filter(Boolean).map(c => {
    const image = photoUrl(c.image) || photoUrl(PLACEHOLDER_IMAGE);
    return `<li><a href="community-feed.html?c=${encodeURIComponent(c.id)}" class="${c.id === current.id ? "is-active" : ""}"><span class="crest" aria-hidden="true"><img src="${escapeHtml(image)}" alt="" loading="lazy"></span><span>${escapeHtml(c.name)}</span><span class="my-dot"></span></a></li>`;
  }).join("");
  $("userName").textContent = (() => { try { return localStorage.getItem("nyscUserName") || "Sarah David"; } catch { return "Sarah David"; } })();
  $("membersCommunityName").textContent = current.name;
  document.title = `Community Members | ${current.name} | NYSC Connect`;
  $("createPostLink").href = `create-post.html?c=${encodeURIComponent(current.id)}`;

  const toggle = $("navToggle");
  const nav = $("mainNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open"); toggle.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false");
  }));

  const online = members.filter(member => member.online);
  $("membersOnlineStrip").innerHTML = online.slice(0, 5).map(m => `<img src="${escapeHtml(photoUrl(m.avatar) || safePhoto)}" alt="${escapeHtml(m.name)}" title="${escapeHtml(m.name)}" loading="lazy">`).join("") + (online.length > 5 ? `<span class="members-online-more" aria-label="${online.length - 5} more online members">+${online.length - 5}</span>` : "");

  let shown = 4;
  const PAGE_SIZE = 4;
  const search = $("membersSearch");
  const list = $("membersList");
  const loadMore = $("membersLoadMore");
  function filteredMembers() {
    const term = search.value.trim().toLocaleLowerCase();
    return members.filter(m => !term || `${m.name} ${m.handle} ${m.lga}`.toLocaleLowerCase().includes(term));
  }
  function render() {
    const filtered = filteredMembers();
    const visible = filtered.slice(0, shown);
    list.innerHTML = visible.map(m => `<article class="members-card">
      <img class="members-card-avatar" src="${escapeHtml(photoUrl(m.avatar) || safePhoto)}" alt="" loading="lazy">
      <div class="members-card-info"><h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.handle)}</p><span class="members-lga">${escapeHtml(m.lga)}</span></div>
      <div class="members-card-action"><span class="members-presence ${m.online ? "is-online" : "is-offline"}"><span class="members-presence-dot"></span>${m.online ? "online" : "offline"}</span><button type="button" class="members-profile-button" data-member-id="${escapeHtml(m.id)}">View Profile</button></div>
    </article>`).join("");
    $("membersEmpty").hidden = filtered.length !== 0;
    $("membersCount").textContent = filtered.length ? `Showing ${visible.length} of ${filtered.length} members` : "No matching members";
    loadMore.hidden = visible.length >= filtered.length;
  }
  search.addEventListener("input", () => { shown = PAGE_SIZE; render(); });
  loadMore.addEventListener("click", () => { shown += PAGE_SIZE; render(); });

  const dialog = $("memberProfileDialog");
  list.addEventListener("click", e => {
    const button = e.target.closest("[data-member-id]");
    if (!button) return;
    const member = members.find(m => m.id === button.dataset.memberId);
    if (!member) return;
    window.location.href = `member-profile.html?c=${encodeURIComponent(current.id)}&member=${encodeURIComponent(member.id)}`;
  });
  $("memberProfileClose").addEventListener("click", () => dialog.close());
  $("memberProfileDone").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  render();
})();
