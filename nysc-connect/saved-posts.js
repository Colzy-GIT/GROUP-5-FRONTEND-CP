/* NYSC Connect saved posts. Uses the same post state and records as community
   feeds and post details. Real bookmarks only; no automatically added posts. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const communities = [...COMMUNITIES, ...LGA_COMMUNITIES];
  const esc = (value) => String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const safeSrc = (value) => {
    const src = String(value || "");
    return /^https:\/\/[^\s"'<>]+$/i.test(src) || /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(src) ? src : "";
  };
  function read(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key)); return value === null ? fallback : value; }
    catch (_) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  }
  const stateKey = "nyscPostState";
  // Remove only obsolete automatically-created Saved Posts reference cards
  // from older browser sessions. Keep every other saved post untouched.
  function cleanLegacyPreviewBookmarks() {
    const state = read(stateKey, {});
    let changed = false;
    for (const id of Object.keys(state)) {
      if (id.startsWith("saved-preview-")) {
        delete state[id];
        changed = true;
      }
    }
    if (changed) write(stateKey, state);
    try {
      localStorage.removeItem("nyscSavedPreviewPosts");
      localStorage.removeItem("nyscSavedPreviewSeeded");
    } catch (_) { /* Storage may be unavailable. */ }
  }

  const userName = (() => { try { return localStorage.getItem("nyscUserName") || "Sarah David"; } catch (_) { return "Sarah David"; } })();
  $("userName").textContent = userName;

  function renderCommunities() {
    const joined = read("nyscJoinedCommunities", []);
    const ids = [...new Set([...DEFAULT_MINE, ...(Array.isArray(joined) ? joined : [])])];
    $("myList").innerHTML = ids.map(id => communities.find(c => c.id === id)).filter(Boolean).map(c => `
      <li><a href="community-feed.html?c=${encodeURIComponent(c.id)}">
        <span class="crest"><img src="${esc(safeSrc(c.image) || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=120&q=80')}" alt=""></span>
        <span>${esc(c.name)}</span><span class="my-dot" aria-hidden="true"></span>
      </a></li>`).join("");
  }

  function allPostRecords() {
    const found = new Map();
    const mine = read("nyscMyPosts", {});
    for (const community of communities) {
      // Unlike the current community feed, Saved Posts searches across ALL communities.
      const entries = [...(Array.isArray(mine[community.id]) ? mine[community.id] : []), ...postsFor(community)];
      for (const post of entries) if (post.id && !found.has(post.id)) found.set(post.id, { ...post, communityId: community.id });
    }
    return [...found.values()];
  }

  function categoryFor(p) {
    const words = [p.savedCategory, p.tag, ...(p.tags || []), ...(p.hashtags || [])].filter(Boolean).join(" ").toLowerCase();
    if (/accommodation|housing|room|rent/i.test(words)) return "accommodation";
    if (/job|opportunit|employment|hiring/i.test(words)) return "jobs";
    if (/event|party|meetup|meeting/i.test(words)) return "events";
    return "announcement";
  }
  const categories = { accommodation: "Accommodation", jobs: "Jobs & Opportunity", events: "Events", announcement: "Announcement" };
  function postTitle(p) {
    if (p.title) return String(p.title);
    if (p.poll && p.poll.question) return String(p.poll.question);
    return String(p.text || "Community post").split(/[\n.!?]/).find(t => t.trim())?.trim().slice(0, 110) || "Community post";
  }
  function postedText(p) {
    if (p.posted) return p.posted;
    const t = String(p.time || "").trim();
    if (t === "Just now") return "Posted just now";
    if (/^\d+m$/i.test(t)) return `Posted ${parseInt(t)} minutes ago`;
    if (/^\d+h$/i.test(t)) return `Posted ${parseInt(t)} hours ago`;
    if (/^\d+d$/i.test(t)) return `Posted ${parseInt(t)} days ago`;
    return t ? `Posted ${t}` : "Saved post";
  }
  function imageFor(p) {
    const custom = safeSrc(p.images && p.images[0]) || safeSrc(p.image);
    if (custom) return custom;
    // The page uses an online image for text-only posts.
    return "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80";
  }
  const pinIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const calendarIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg>';
  const savedIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3a2 2 0 0 0-2 2v16l8-5 8 5V5a2 2 0 0 0-2-2Z"/></svg>';
  let activeCategory = "all";
  const search = $("savedSearch");
  let toastTimeout;
  function toast(message) {
    const el = $("savedToast"); el.textContent = message; el.classList.add("visible");
    clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove("visible"), 2300);
  }
  function render() {
    const state = read(stateKey, {});
    const all = allPostRecords().filter(p => state[p.id]?.saved === true);
    const query = search.value.toLowerCase().trim();
    const shown = all.filter(p => {
      const category = categoryFor(p);
      const searchable = [postTitle(p), p.text || "", p.location || "", p.communityId || "", p.author || "", categories[category]].join(" ").toLowerCase();
      return (activeCategory === "all" || category === activeCategory) && (!query || searchable.includes(query));
    });
    $("savedList").innerHTML = shown.map(p => {
      const category = categoryFor(p);
      const href = `post-details.html?c=${encodeURIComponent(p.communityId || "lagos")}&post=${encodeURIComponent(p.id)}`;
      const community = communities.find(c => c.id === p.communityId);
      const location = p.location || community?.name || "Community";
      const description = String(p.text || "");
      return `<article class="saved-card" data-id="${esc(p.id)}">
        <a class="saved-card-photo" href="${href}" aria-label="View ${esc(postTitle(p))}"><img src="${esc(imageFor(p))}" alt="${esc(categories[category])} post photograph" loading="lazy"></a>
        <div class="saved-card-info">
          <span class="saved-category cat-${category}">${esc(categories[category])}</span>
          <a class="saved-card-title" href="${href}">${esc(postTitle(p))}</a>
          <p class="saved-card-description">${esc(description)}</p>
          <div class="saved-card-meta"><span>${pinIcon}${esc(location)}</span><span>${calendarIcon}${esc(postedText(p))}</span></div>
        </div>
        <button class="saved-remove" type="button" data-unsave="${esc(p.id)}" aria-label="Remove ${esc(postTitle(p))} from saved posts" title="Remove from saved posts">${savedIcon}</button>
      </article>`;
    }).join("");
    $("savedEmpty").hidden = shown.length > 0;
    $("savedResultCount").textContent = `${shown.length} saved ${shown.length === 1 ? "post" : "posts"} shown`;
    if (!shown.length) {
      const noSaved = all.length === 0;
      $("savedEmptyTitle").textContent = noSaved ? "No saved posts yet" : "No matching saved posts";
      $("savedEmptyText").textContent = noSaved ? "Save posts from your community feed to find them here." : "Try a different search or category.";
    }
    document.querySelectorAll(".saved-filters button").forEach(b => {
      const selected = b.dataset.category === activeCategory;
      b.classList.toggle("is-active", selected); b.setAttribute("aria-pressed", String(selected));
    });
  }

  $("savedList").addEventListener("click", e => {
    const b = e.target.closest("button[data-unsave]");
    if (!b) return;
    const id = b.dataset.unsave;
    const state = read(stateKey, {});
    if (!state[id]) return;
    state[id].saved = false;
    if (write(stateKey, state)) { render(); toast("Post removed from saved posts"); }
    else toast("Could not update saved posts");
  });
  $("savedSearch").addEventListener("input", render);
  $("savedList").addEventListener("error", e => {
    if (e.target instanceof HTMLImageElement) {
      e.target.onerror = null;
      e.target.src = "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80";
    }
  }, true);
  document.querySelectorAll(".saved-filters button").forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category; render();
  }));
  window.addEventListener("pageshow", render); // update if the user used Back after saving/unsaving on another page
  const sidebarToggle = $("savedSidebarToggle");
  const sidebar = $("savedSidebar");
  sidebarToggle.addEventListener("click", () => {
    const expanded = sidebar.classList.toggle("is-open");
    sidebarToggle.setAttribute("aria-expanded", String(expanded));
  });
  cleanLegacyPreviewBookmarks();
  renderCommunities();
  render();
})();
