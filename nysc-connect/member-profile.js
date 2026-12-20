/* NYSC Connect member profile frontend.
   Sample profiles and image URLs live here so you can replace them directly.
   The backend will provide the same fields later. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const escapeHtml = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const safeUrl = src => /^https:\/\/[^\s"'<>]+$/i.test(String(src || "")) ? String(src) : "";
  const read = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const communities = [...COMMUNITIES, ...LGA_COMMUNITIES];
  const params = new URLSearchParams(location.search);
  const current = communities.find(c => c.id === params.get("c")) || COMMUNITIES[0];
  const fallbackPhoto = "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&h=480&q=85";
  const defaultCover = "https://images.unsplash.com/photo-1744123101963-60e85ddb71fe?auto=format&fit=crop&w=1500&q=85";
  // Each member's photo appears beside their own record for simple replacement.
  const profiles = [
    { id:"adekunle-bello", name:"Adekunle Bello", handle:"@Adekunle_NYSC", lga:"Surulere LGA", state:"Lagos State", online:true,
      avatar:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&h=480&q=85", cover:"https://images.unsplash.com/photo-1744123101963-60e85ddb71fe?auto=format&fit=crop&w=1500&q=85",
      bio:"A proactive corper, passionate about community development and personal growth. Always ready to learn, share and make an impact. 💚", joined:"Jun 15, 2024", posts:42, comments:16, followers:1200, following:234 },
    { id:"adeola-esther", name:"Adeola Esther", handle:"@adeola_esther", lga:"Surulere LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1580383922741-c7e160e88953?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"amaka-blessing", name:"Amaka Blessing", handle:"@amakablessing", lga:"Yaba LGA", state:"Lagos State", online:false, avatar:"https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"tobi-frank", name:"Tobi Frank", handle:"@tobi_frank", lga:"Yaba LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"maryam-usman", name:"Maryam Usman", handle:"@maryamusman", lga:"Agege LGA", state:"Lagos State", online:false, avatar:"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"chinedu-okafor", name:"Chinedu Okafor", handle:"@chineduokafor", lga:"Ikeja LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1584713945776-55f3daca7a5b?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"adaeze-obi", name:"Adaeze Obi", handle:"@adaezeobi", lga:"Eti-Osa LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"ibrahim-musa", name:"Ibrahim Musa", handle:"@ibrahimmusa", lga:"Alimosho LGA", state:"Lagos State", online:false, avatar:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"funke-balogun", name:"Funke Balogun", handle:"@funkebalogun", lga:"Surulere LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"seyi-adewale", name:"Seyi Adewale", handle:"@seyiadewale", lga:"Kosofe LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"halima-yusuf", name:"Halima Yusuf", handle:"@halimayusuf", lga:"Ikeja LGA", state:"Lagos State", online:false, avatar:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"emeka-nwosu", name:"Emeka Nwosu", handle:"@emekanwosu", lga:"Lagos Mainland LGA", state:"Lagos State", online:true, avatar:"https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=480&h=480&q=85" },
    { id:"zainab-sani", name:"Zainab Sani", handle:"@zainabsani", lga:"Ikorodu LGA", state:"Lagos State", online:false, avatar:"https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=480&h=480&q=85" }
  ];
  const requestedMemberId = params.get("member");
  // Older links can still use Adeola’s previous demo ID.
  const resolvedMemberId = requestedMemberId === "adeola-bello" ? "adeola-esther" : requestedMemberId;
  const knownMember = profiles.find(p => p.id === resolvedMemberId);
  const previewName = String(params.get("name") || "").trim().slice(0, 90);
  const previewLga = String(params.get("lga") || "").trim().slice(0, 90);
  const previewAvatar = safeUrl(params.get("avatar"));
  const member = knownMember || (requestedMemberId ? {
    id: resolvedMemberId,
    name: previewName || "Community member",
    handle: "",
    lga: previewLga || "Not provided",
    state: current.id.startsWith("lagos") ? "Lagos State" : current.name.replace(/ Community$/, ""),
    online: false,
    avatar: previewAvatar || fallbackPhoto,
    bio: "Member of the NYSC Connect community.",
    joined: "Not available",
    posts: 0,
    comments: 0,
    followers: 0,
    following: 0
  } : profiles[0]);
  // Use the community directory's LGA labels when browsing another state or LGA.
  const communityLgas = {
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
  if (knownMember && member.id !== "adekunle-bello") {
    if (current.id.startsWith("lagos-")) member.lga = current.name;
    else if (communityLgas[current.id]) {
      const directoryIndex = profiles.findIndex(p => p.id === member.id) - 1;
      member.lga = communityLgas[current.id][Math.max(0,directoryIndex) % communityLgas[current.id].length];
      member.state = current.name.replace(/ Community$/, "").replace(/ State$/, "") + " State";
      if (current.id === "fct") member.state = "FCT";
    }
  }
  const isDefault = member.id === "adekunle-bello";
  const nameInFeed = isDefault ? "Adekunle" : member.name.split(" ")[0];
  const textFallback = "No posts yet";
  const svg = {
    up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
    down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>',
    comment:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M20 16a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z"/></svg>',
    share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m15 8 5 4-5 4"/><path d="M20 12H9a6 6 0 0 0-6 6"/></svg>',
    bookmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>'
  };
  // Every member's profile reads its posts from the same community feed records.
  // This keeps Post Details, bookmarks and All Posts in sync rather than copying posts.
  const postCommunities = isDefault ? [COMMUNITIES.find(c => c.id === "lagos") || current] : [current];
  const profilePosts = postCommunities.flatMap(community => postsFor(community)
    .filter(p => p.authorId ? p.authorId === member.id :
      String(p.author || "").toLowerCase() === (knownMember ? nameInFeed : member.name).toLowerCase())
    .map(p => ({...p, title: p.poll?.question || p.title, communityId: community.id, avatar: p.avatar || member.avatar})));

  // Display the commenter's existing replies on their profile when those replies are
  // part of the current frontend data. Other sections remain unchanged.
  const seededMemberComments = postsFor(current).flatMap(p => (p.detailComments || [])
    .filter(c => knownMember ? c.memberId === member.id : c.author === member.name)
    .map(c => ({...c, postId: p.id})));
  const currentUserName = (() => { try { return localStorage.getItem("nyscUserName") || "Sarah David"; } catch (_) { return "Sarah David"; } })();
  const localComments = !knownMember && member.name === currentUserName
    ? Object.entries(read("nyscPreviewComments", {})).filter(([postId]) =>
        [...postsFor(current), ...((read("nyscMyPosts", {})[current.id]) || [])].some(p => p.id === postId))
      .flatMap(([postId, items]) => Array.isArray(items) ? items.map(item => ({
        postId, time: typeof item === "object" ? item.time || "Just now" : "Just now",
        text: typeof item === "object" ? item.text || "" : String(item)
      })) : [])
    : [];
  const memberComments = [...seededMemberComments, ...localComments];

  function formatCount(value) { return Number(value) >= 1000 ? `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(value ?? 0); }
  function toast(message) { const el = $("profileToast"); el.textContent = message; el.classList.add("is-visible"); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("is-visible"), 2400); }
  $("userName").textContent = (() => { try { return localStorage.getItem("nyscUserName") || "Sarah David"; } catch (_) { return "Sarah David"; } })();
  const joined = read("nyscJoinedCommunities", []);
  const ids = [...new Set([...DEFAULT_MINE, ...(Array.isArray(joined) ? joined : [])])];
  $("myList").innerHTML = ids.map(id => communities.find(c => c.id === id)).filter(Boolean).map(c => `<li><a href="community-feed.html?c=${encodeURIComponent(c.id)}" class="${c.id === current.id ? "is-active" : ""}"><span class="crest" aria-hidden="true"><img src="${escapeHtml(safeUrl(c.image) || safeUrl(PLACEHOLDER_IMAGE))}" alt="" loading="lazy"></span><span>${escapeHtml(c.name)}</span><span class="my-dot"></span></a></li>`).join("");
  $("createPostLink").href = `create-post.html?c=${encodeURIComponent(current.id)}`;
  $("profileBack").href = `community-members.html?c=${encodeURIComponent(current.id)}`;
  $("profileViewMembers").href = `community-members.html?c=${encodeURIComponent(current.id)}`;
  $("profileGuidelinesLink").href = `community-feed.html?c=${encodeURIComponent(current.id)}`;
  $("navToggle").addEventListener("click", () => { const on=$("mainNav").classList.toggle("is-open"); $("navToggle").classList.toggle("is-open",on); $("navToggle").setAttribute("aria-expanded",String(on)); });
  $("mainNav").querySelectorAll("a").forEach(a => a.addEventListener("click", () => { $("mainNav").classList.remove("is-open"); $("navToggle").classList.remove("is-open"); $("navToggle").setAttribute("aria-expanded","false"); }));

  document.title = `${member.name} | NYSC Connect`;
  $("profileName").textContent = member.name;
  $("profileHandle").textContent = member.handle;
  const verificationBadge = document.querySelector(".profile-verified");
  if (verificationBadge && !knownMember && requestedMemberId) verificationBadge.hidden = true;
  $("profileAvatar").src = safeUrl(member.avatar) || fallbackPhoto;
  $("profileAvatar").alt = `${member.name} profile photograph`;
  $("profileCover").src = safeUrl(member.cover) || defaultCover;
  $("profileOnline").classList.toggle("is-offline", !member.online);
  $("profileLga").textContent = member.lga;
  $("profileState").textContent = member.state || "Lagos State";
  $("profileBio").textContent = member.bio || "Corps member connecting with the NYSC Connect community.";
  $("profileAbout").textContent = member.bio || "Member of the NYSC Connect community.";
  $("profileJoined").textContent = member.joined || "Not available";
  $("profileCreated").textContent = member.joined || "Not available";
  const values = {posts:knownMember ? (member.posts ?? profilePosts.length) : profilePosts.length, comments:knownMember ? (member.comments ?? memberComments.length) : memberComments.length, followers:member.followers ?? 0, following:member.following ?? 0};
  const follows = read("nyscProfileFollows", {});
  const followerNumber = () => formatCount(values.followers + (follows[member.id] ? 1 : 0));
  function updateFollow() { $("profileFollowerCount").textContent = followerNumber(); $("profileSideFollowers").textContent = followerNumber(); $("profileFollowerText").textContent = `${followerNumber()} Followers`; $("profileFollowAction").textContent = follows[member.id] ? "Unfollow member" : "Follow member"; }
  $("profilePostCount").textContent = formatCount(values.posts); $("profileTabPostCount").textContent = formatCount(values.posts);
  $("profileCommentCount").textContent = formatCount(values.comments);
  $("profileFollowingCount").textContent = formatCount(values.following);
  $("profileFollowingText").textContent = `${formatCount(values.following)} Following`;
  $("profileSidePosts").textContent = formatCount(values.posts);
  $("profileSideComments").textContent = formatCount(values.comments);
  $("profileSideFollowing").textContent = formatCount(values.following);
  updateFollow();
  $("profileOnlineMembers").innerHTML = ONLINE_MEMBERS.slice(0,5).map(m => `<img src="${escapeHtml(safeUrl(m.avatar) || fallbackPhoto)}" alt="${escapeHtml(m.name)}" loading="lazy">`).join("") + `<span class="profile-online-more">+${ONLINE_MORE}</span>`;
  $("profileCover").addEventListener("error", () => { $("profileCover").style.display="none"; });

  // Store profile posts alongside the saved previews so Post Details can open them.
  // Saved Posts now merges these with its existing preview records.
  const PREVIEWS_KEY = "nyscSavedPreviewPosts";
  const previews = read(PREVIEWS_KEY, []);
  const existingPreviews = Array.isArray(previews) ? previews : [];
  write(PREVIEWS_KEY, [...existingPreviews.filter(p => !profilePosts.some(x => x.id === p.id)), ...profilePosts]);

  const closeMenu = () => { $("profileActionMenu").hidden = true; $("profileActions").setAttribute("aria-expanded", "false"); };
  $("profileActions").addEventListener("click", e => { e.stopPropagation(); const open = $("profileActionMenu").hidden; $("profileActionMenu").hidden = !open; $("profileActions").setAttribute("aria-expanded", String(open)); });
  $("coverMore").addEventListener("click", e => { e.stopPropagation(); $("profileActionMenu").hidden=false; $("profileActions").setAttribute("aria-expanded","true"); $("profileActions").focus(); });
  document.addEventListener("click", e => { if (!e.target.closest(".profile-action-wrap")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") {closeMenu(); const dialog=$("profilePhotoDialog"); if (dialog?.open) dialog.close();} });
  $("profileFollowAction").addEventListener("click", () => { follows[member.id]=!follows[member.id]; if (write("nyscProfileFollows",follows)) { updateFollow(); toast(follows[member.id] ? "Member followed" : "Member unfollowed"); } else toast("Unable to save your follow preference"); closeMenu(); });
  const copyLink = () => { const link = location.href; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(link).then(() => toast("Profile link copied")).catch(() => toast("Copy the page URL from your address bar")); else toast("Copy the page URL from your address bar"); closeMenu(); };
  $("profileCopyAction").addEventListener("click",copyLink);
  $("messageProfile").addEventListener("click", () => {
    try {
      window.NYSC_OPEN_MEMBER_CHAT({
        memberId: member.id, communityId: current.id,
        name: member.name, avatar: member.avatar
      });
    } catch (_) { toast("Unable to open the conversation. Please try again."); }
  });

  /* Photos used in the Uploaded Media preview. Each URL is written here directly
     so it can be replaced with the member's actual hosted photo later.
     These are temporary demonstration images, not verified member uploads. */
  const defaultGallery = [
    { src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85", category: "CAMP", title: "Orientation Drill at Iyana Ipaja", likes: 42, comments: 15 },
    { src: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=85", category: "CDS OUTREACH", title: "Surulere Green Project", likes: 78, comments: 24 },
    { src: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=85", category: "HOUSING", title: "Lodge Tour in Surulere", likes: 63, comments: 31 },
    { src: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=85", category: "CAMP", title: "Corps Members Together" },
    { src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=85", category: "CDS OUTREACH", title: "Team Project Meeting" },
    { src: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=85", category: "COMMUNITY", title: "Community Development Work" },
    { src: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=85", category: "HOUSING", title: "Bedroom Viewing" },
    { src: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=85", category: "HOUSING", title: "Bathroom Facilities" },
    { src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=85", category: "HOUSING", title: "Accommodation Exterior" },
    { src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=85", category: "COMMUNITY", title: "Community Workshop" },
    { src: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=85", category: "CDS OUTREACH", title: "Group Outreach Session" },
    { src: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=800&q=85", category: "COMMUNITY", title: "Working Together" }
  ];
  const mediaItems = (isDefault ? defaultGallery : profilePosts.flatMap(p =>
    (Array.isArray(p.images) ? p.images : []).map((src, index) => ({
      src, category: p.tag || "POST", title: p.title || p.text || `Photo ${index + 1}`,
      likes: Number(p.votes || 0), comments: Number(p.comments || 0)
    })))).filter(item => Boolean(safeUrl(item.src)));

  function mediaGallery(showAll = false) {
    if (!mediaItems.length) return '<p class="profile-empty">No media yet</p>';
    const card = (item, index) => {
      const src = escapeHtml(safeUrl(item.src));
      const category = escapeHtml(item.category || "PHOTO");
      const title = escapeHtml(item.title || `Photo ${index + 1}`);
      const categoryClass = /housing|accommodation/i.test(item.category || "") ? "is-housing" : /cds/i.test(item.category || "") ? "is-cds" : "is-camp";
      return `<button type="button" class="profile-media-feature" data-full-photo="${src}" aria-label="View ${title}">
        <img src="${src}" alt="${title}" loading="lazy">
        <span class="profile-media-gradient" aria-hidden="true"></span>
        <span class="profile-media-caption">
          <span class="profile-media-label ${categoryClass}">${category}</span>
          <span class="profile-media-name">${title}</span>
          <span class="profile-media-engagement"><span aria-hidden="true">♥</span> ${Number(item.likes || 0)} <span aria-hidden="true">▢</span> ${Number(item.comments || 0)}</span>
        </span>
      </button>`;
    };
    const featureCount = Math.min(3, mediaItems.length);
    const thumbs = showAll ? mediaItems.slice(featureCount) : mediaItems.slice(featureCount, featureCount + 3);
    const more = Math.max(0, mediaItems.length - featureCount - thumbs.length);
    const tile = (item, index) => `<button type="button" class="profile-media-thumb" data-full-photo="${escapeHtml(safeUrl(item.src))}" aria-label="View ${escapeHtml(item.title || `photo ${index + 1}`)}"><img src="${escapeHtml(safeUrl(item.src))}" alt="${escapeHtml(item.title || `Photo ${index + 1}`)}" loading="lazy"></button>`;
    return `<section class="profile-media-section" aria-label="Uploaded Media">
      <div class="profile-media-head"><div class="profile-media-heading"><h2>Uploaded Media</h2><span class="profile-media-count">${mediaItems.length} ${mediaItems.length === 1 ? "Photo" : "Photos"}</span></div>
      ${showAll ? '' : '<button type="button" class="profile-media-viewall" data-profile-view-all>View All</button>'}</div>
      <div class="profile-media-features">${mediaItems.slice(0, featureCount).map(card).join("")}</div>
      ${thumbs.length ? `<div class="profile-media-thumbs">${thumbs.map((item, index) => tile(item, featureCount + index)).join("")}${!showAll && more ? `<button type="button" class="profile-media-more" data-profile-view-all aria-label="See ${more} more photos"><b>+${more} more</b><small>See album</small></button>` : ""}</div>` : ""}
    </section>`;
  }

  const stateKey = "nyscPostState";
  const photoDialog = document.createElement("dialog");
  photoDialog.id="profilePhotoDialog";
  photoDialog.style.cssText="max-width:min(94vw,960px);max-height:92vh;border:0;padding:12px;border-radius:12px;box-shadow:0 15px 45px #0006;margin:auto;background:white";
  photoDialog.innerHTML='<button type="button" aria-label="Close photo" style="float:right;border:0;background:#eaf5ef;border-radius:5px;padding:5px 12px;font-size:20px;cursor:pointer">×</button><img alt="Post photograph" style="width:100%;max-height:80vh;object-fit:contain;clear:both">';
  document.body.appendChild(photoDialog);
  photoDialog.querySelector("button").addEventListener("click",()=>photoDialog.close());
  photoDialog.addEventListener("click",e=> {if(e.target===photoDialog) photoDialog.close();});
  const openPhoto = src => { if(!safeUrl(src)) return; photoDialog.querySelector("img").src=src; photoDialog.showModal(); };
  let activeTab = "posts";
  const panel = $("profileTabPanel");
  function postCard(p) {
    const state = read(stateKey, {});
    const s = state[p.id] || {};
    const vote = Number(s.vote || 0);
    const baseVotes = Number(p.votes || 0);
    const imgs = (Array.isArray(p.images) ? p.images : []).map(safeUrl).filter(Boolean);
    const preview = imgs.length === 1 ? `<img class="profile-post-single" src="${escapeHtml(imgs[0])}" data-full-photo="${escapeHtml(imgs[0])}" alt="Post image" loading="lazy">` : imgs.length ? `<div class="profile-post-photos">${imgs.slice(0,4).map((src,i) => `<button type="button" class="profile-post-photo" data-full-photo="${escapeHtml(src)}" aria-label="View image ${i+1}"><img src="${escapeHtml(src)}" loading="lazy" alt="Post image ${i+1}">${i===3 && imgs.length>4 ? `<span class="profile-more-overlay">+${imgs.length-4}</span>`:""}</button>`).join("")}</div>` : "";
    const href = `post-details.html?c=${encodeURIComponent(p.communityId || current.id)}&post=${encodeURIComponent(p.id)}`;
    return `<article class="profile-post" data-profile-post="${escapeHtml(p.id)}"><div class="profile-post-head"><img src="${escapeHtml(safeUrl(p.avatar) || member.avatar || fallbackPhoto)}" alt="" loading="lazy"><div class="profile-post-who"><b>${escapeHtml(p.author || nameInFeed)}</b><span class="verified-dot">●</span><span>${escapeHtml(p.time || "3w")}</span></div><button type="button" class="profile-post-options" data-share="${escapeHtml(p.id)}" aria-label="Share post">•••</button></div><p class="profile-post-text">${escapeHtml(p.title || p.text || "")}</p>${p.tag ? `<span class="profile-post-tag">${escapeHtml(p.tag)}</span>`:""}${preview}<div class="profile-post-actions"><div style="display:flex;align-items:center;gap:2px"><button type="button" data-vote="up" data-id="${escapeHtml(p.id)}" class="${vote===1?"is-active":""}" aria-label="Upvote post">${svg.up}</button><span style="font-size:12px;min-width:21px;text-align:center">${baseVotes+vote}</span><button type="button" data-vote="down" data-id="${escapeHtml(p.id)}" class="${vote===-1?"is-active":""}" aria-label="Downvote post">${svg.down}</button></div><button type="button" data-details="${escapeHtml(href)}">${svg.comment} ${Number(p.comments||0)}</button><button type="button" data-share="${escapeHtml(p.id)}">${svg.share} Share</button><button type="button" data-bookmark="${escapeHtml(p.id)}" class="${s.saved?"is-active":""}" aria-label="${s.saved?"Remove saved post":"Save post"}" aria-pressed="${Boolean(s.saved)}">${svg.bookmark}</button></div></article>`;
  }
  function renderTab() {
    const tabs = document.querySelectorAll("[data-profile-tab]");
    tabs.forEach(b => { const on=b.dataset.profileTab===activeTab; b.classList.toggle("is-active",on); b.setAttribute("aria-selected",String(on)); });
    if (activeTab === "posts") panel.innerHTML = (mediaItems.length ? mediaGallery(false) : "") +
      (profilePosts.length ? profilePosts.map(postCard).join("") : (mediaItems.length ? "" : `<p class="profile-empty">${textFallback}</p>`));
    else if (activeTab === "media") panel.innerHTML = mediaGallery(true);
    else if (activeTab === "comments") panel.innerHTML = memberComments.length
      ? memberComments.map(c => `<div class="profile-comment-entry"><b>Community reply · ${escapeHtml(c.time || "Just now")}</b>${escapeHtml(c.text || "")} <a href="post-details.html?c=${encodeURIComponent(current.id)}&amp;post=${encodeURIComponent(c.postId)}">View discussion</a></div>`).join("")
      : isDefault
        ? `<div class="profile-comment-entry"><b>Reply on a community discussion · 3w</b>Looking forward to the CDS meeting. Please share the venue when it is confirmed.</div><div class="profile-comment-entry"><b>Reply on an accommodation post · 3w</b>Thanks for the information. I will check the location and get back to you.</div>`
        : '<p class="profile-empty">No comments to show yet</p>';
    else panel.innerHTML=`<div class="profile-about-tab"><p>${escapeHtml(member.bio || "Member of the NYSC Connect community.")}</p><p><strong>Location:</strong> ${escapeHtml(member.lga)}, ${escapeHtml(member.state || "Lagos State")}</p><p><strong>Joined:</strong> ${escapeHtml(member.joined || "Not available")}</p></div>`;
  }
  document.querySelectorAll("[data-profile-tab]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.profileTab;renderTab();}));
  panel.addEventListener("click", e => {
    if (e.target.closest("[data-profile-view-all]")) {
      activeTab = "media";
      renderTab();
      panel.querySelector(".profile-media-section")?.scrollIntoView({behavior:"smooth",block:"nearest"});
      return;
    }
    const photo=e.target.closest("[data-full-photo]"); if(photo){openPhoto(photo.dataset.fullPhoto);return;}
    const detail=e.target.closest("[data-details]"); if(detail){location.href=detail.dataset.details;return;}
    const vote=e.target.closest("[data-vote]"); if(vote){
      const id=vote.dataset.id; const s=read(stateKey,{}); const desired=vote.dataset.vote==="up"?1:-1; const old=s[id]?.vote || 0;
      s[id]={...(s[id]||{}),vote:old===desired?0:desired}; if(write(stateKey,s))renderTab(); else toast("Unable to save your vote"); return;
    }
    const bookmark=e.target.closest("[data-bookmark]"); if(bookmark){
      const id=bookmark.dataset.bookmark;const s=read(stateKey,{}); const value=!s[id]?.saved;s[id]={...(s[id]||{}),saved:value};
      if(write(stateKey,s)){renderTab();toast(value?"Post saved":"Post removed from saved posts");}else toast("Unable to update saved posts");return;
    }
    const share=e.target.closest("[data-share]"); if(share){
      const p=profilePosts.find(p=>p.id===share.dataset.share);if(!p)return;
      const href=new URL(`post-details.html?c=${encodeURIComponent(p.communityId || current.id)}&post=${encodeURIComponent(p.id)}`,location.href).href;
      if(navigator.share)navigator.share({title:"NYSC Connect post",url:href}).catch(()=>{});
      else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(href).then(()=>toast("Post link copied")).catch(()=>toast("Copy this post link from the address bar"));
      else toast("Sharing requires browser clipboard access");
    }
  });
  window.addEventListener("pageshow",renderTab);
  renderTab();
})();
