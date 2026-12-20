/* NYSC Connect post details, shared with community feed storage. */
(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const communities = [...COMMUNITIES, ...LGA_COMMUNITIES];
  const current = communities.find(c => c.id === params.get("c")) || COMMUNITIES[0];
  const requestedPostId = params.get("post");
  const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80";

  const escapeHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  function safeImageSrc(src) {
    const value = String(src || "");
    if (/^images\/[a-z0-9_./-]+\.(jpg|jpeg|png|webp|gif)$/i.test(value) && !value.includes("..")) return value;
    if (/^https?:\/\/[^\s"'<>]+$/i.test(value)) return value;
    if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) return value;
    return "";
  }
  function readStorage(key, fallback = {}) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  }
  function writeStorage(key, object) {
    try { localStorage.setItem(key, JSON.stringify(object)); return true; }
    catch { return false; }
  }
  function toast(message) {
    const node = byId("detailsToast");
    node.textContent = message;
    node.classList.add("visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("visible"), 2600);
  }
  const feedHref = `community-feed.html?c=${encodeURIComponent(current.id)}`;
  byId("returnFeed").href = feedHref;
  const name = (() => { try { return localStorage.getItem("nyscUserName") || "Sarah David"; } catch { return "Sarah David"; } })();
  byId("userName").textContent = name;
  byId("createPostLink").href = `create-post.html?c=${encodeURIComponent(current.id)}`;
  byId("savedPostsLink").href = "saved-posts.html";
  byId("navToggle").addEventListener("click", () => {
    const expanded = byId("mainNav").classList.toggle("is-open");
    byId("navToggle").classList.toggle("is-open", expanded);
    byId("navToggle").setAttribute("aria-expanded", String(expanded));
  });
  byId("mainNav").querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    byId("mainNav").classList.remove("is-open");
    byId("navToggle").setAttribute("aria-expanded", "false");
    byId("navToggle").classList.remove("is-open");
  }));

  function crest(c) {
    const src = safeImageSrc(c.image) || PLACEHOLDER_IMAGE;
    return `<span class="crest"><img src="${escapeHtml(src)}" alt=""></span>`;
  }
  const joined = readStorage("nyscJoinedCommunities", []);
  const listedIds = [...new Set([...DEFAULT_MINE, ...(Array.isArray(joined) ? joined : [])])];
  byId("myList").innerHTML = listedIds.map(id => communities.find(c => c.id === id)).filter(Boolean).map(c =>
    `<li><a href="community-feed.html?c=${encodeURIComponent(c.id)}" class="${c.id === current.id ? "is-active" : ""}">${crest(c)}<span>${escapeHtml(c.name)}</span><span class="my-dot"></span></a></li>`).join("");

  const members = ONLINE_MEMBERS.map((member, i) => ({ name: member.name || `Community member ${i + 1}`, avatar: safeImageSrc(member.avatar) || FALLBACK_IMAGE }));
  byId("detailOnline").innerHTML = members.map(m => `<img src="${m.avatar}" alt="${escapeHtml(m.name)}" title="${escapeHtml(m.name)}">`).join("") + `<span class="details-online-more">+${ONLINE_MORE}</span>`;
  byId("memberList").innerHTML = members.map(m => `<div class="details-member-entry"><img src="${m.avatar}" alt=""><span>${escapeHtml(m.name)}<small>Online</small></span></div>`).join("");
  const memberDialog = byId("detailMembersModal");
  const rulesDialog = byId("detailGuidelinesModal");
  byId("showMembers").addEventListener("click", () => { window.location.href = `community-members.html?c=${encodeURIComponent(current.id)}`; });
  byId("showAllMembers").addEventListener("click", () => { window.location.href = `community-members.html?c=${encodeURIComponent(current.id)}`; });
  byId("showGuidelines").addEventListener("click", () => rulesDialog.showModal());
  rulesDialog.querySelector("[data-guidelines-later]").addEventListener("click", () => rulesDialog.close());
  rulesDialog.querySelector("[data-guidelines-agree]").addEventListener("click", () => {
    try { localStorage.setItem("nyscCommunityGuidelinesAgreement", "true"); } catch (_) {}
    rulesDialog.close();
    toast("Community guidelines acknowledged");
  });
  document.querySelectorAll("[data-close-dialog]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
  [memberDialog, rulesDialog].forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
  byId("exitCommunity").addEventListener("click", () => {
    // Only remove memberships users explicitly joined; the default demo memberships are immutable.
    const joinedIds = readStorage("nyscJoinedCommunities", []);
    if (Array.isArray(joinedIds) && joinedIds.includes(current.id)) {
      writeStorage("nyscJoinedCommunities", joinedIds.filter(id => id !== current.id));
      toast("You have left this community");
    } else {
      toast("This community cannot be left from here");
    }
    setTimeout(() => { location.href = "community.html"; }, 700);
  });

  const myPosts = readStorage("nyscMyPosts", {});
  const ownPosts = Array.isArray(myPosts[current.id]) ? myPosts[current.id] : [];
  const list = [...ownPosts, ...postsFor(current)];
  const fallback = current.id === "lagos" ? list.find(p => p.id === "lagos-adeola-room") : list[0];
  const post = requestedPostId ? list.find(p => p.id === requestedPostId) : fallback;
  if (!post) {
    byId("postDetailsContent").hidden = true;
    byId("postNotFound").hidden = false;
    return;
  }
  const postId = post.id;
  const POSTS_STATE_KEY = "nyscPostState";
  const COMMENTS_KEY = "nyscPreviewComments";
  const COMMENTS_VOTES_KEY = "nyscDetailCommentVotes";
  const POLLS_KEY = "nyscPollVotes";

  // Prefer an explicit member ID. Other commenters get their own named frontend profile,
  // rather than accidentally opening another member's profile.
  function memberProfileHref(author, memberId, photo, lga) {
    const displayName = String(author || "Community member").trim().slice(0, 90);
    const slug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "member";
    const id = String(memberId || `commenter-${slug}`);
    const query = new URLSearchParams({ c: current.id, member: id });
    // These details are used only if the member ID is not in our frontend directory.
    query.set("name", displayName);
    const image = safeImageSrc(photo);
    if (image && /^https:\/\//i.test(image)) query.set("avatar", image);
    if (lga) query.set("lga", String(lga).slice(0, 90));
    return `member-profile.html?${query.toString()}`;
  }
  document.title = `Post by ${post.author || "Member"} | NYSC Connect`;
  const avatar = safeImageSrc(post.avatar) || FALLBACK_IMAGE;
  byId("detailAvatar").src = avatar;
  byId("detailAvatar").onerror = () => { byId("detailAvatar").onerror = null; byId("detailAvatar").src = FALLBACK_IMAGE; };
  byId("detailAuthor").textContent = post.author || "Community member";
  const authorHref = memberProfileHref(post.author, post.authorId, post.avatar, post.lga);
  byId("detailAvatarLink").href = authorHref;
  byId("detailAuthorLink").href = authorHref;
  byId("detailAvatarLink").setAttribute("aria-label", `View ${post.author || "member"}'s profile`);
  byId("detailTime").textContent = post.time === "Just now" ? "Just now" : `${String(post.time || "2h").replace(/\s*ago$/i, "")} ago`;
  byId("detailTags").innerHTML = [post.tag, ...(post.tags || [])].filter(Boolean).map(t => `<span class="details-tag">${escapeHtml(String(t).replace(/^#/, ""))}</span>`).join("");
  const text = post.title ? `${post.title}\n${post.text || ""}` : (post.text || "");
  byId("detailText").textContent = text;
  byId("detailText").style.whiteSpace = "pre-line";
  const photos = (Array.isArray(post.images) ? post.images : []).map(safeImageSrc).filter(Boolean);
  byId("detailPhotos").innerHTML = photos.map((src, i) => `<button class="details-photo" type="button" data-photo="${i}" aria-label="View photo ${i + 1} of ${photos.length}"><img src="${escapeHtml(src)}" loading="lazy" alt="Post photo ${i + 1}"></button>`).join("");
  byId("detailPhotos").hidden = photos.length === 0;
  byId("detailPhotos").addEventListener("click", e => {
    const image = e.target.closest("button[data-photo]");
    if (!image) return;
    byId("previewImage").src = photos[Number(image.dataset.photo)];
    byId("imagePreview").showModal();
  });
  byId("closeImage").addEventListener("click", () => byId("imagePreview").close());
  byId("imagePreview").addEventListener("click", e => { if (e.target === byId("imagePreview")) byId("imagePreview").close(); });

  function renderPoll() {
    if (!post.poll) return;
    byId("detailPoll").hidden = false;
    const votes = readStorage(POLLS_KEY);
    const selectedStored = votes[postId];
    const fallbackVote = post.poll.defaultVote ?? post.poll.youVoted;
    const mine = selectedStored === undefined ? fallbackVote : selectedStored;
    const selected = Number.isInteger(mine) && mine >= 0 && mine < post.poll.options.length ? mine : null;
    const ended = Boolean(post.poll.endsAt && Date.now() > post.poll.endsAt);
    const rows = post.poll.options.map((o,i) => {
      const count = Number(o.votes || 0) + (selected === i ? 1 : 0);
      const total = post.poll.options.reduce((sum,v,j) => sum + Number(v.votes || 0) + (selected === j ? 1 : 0),0);
      const pct = total ? Math.round(count / total * 100) : 0;
      return `<button type="button" data-poll="${i}" class="details-poll-choice ${selected === i ? "chosen" : ""}" ${ended ? "disabled" : ""}><span>${escapeHtml(o.text)}</span>${selected !== null || ended ? `<b>${pct}%</b>` : ""}</button>`;
    });
    byId("detailPoll").innerHTML = `<h3>${escapeHtml(post.poll.question || "Poll")}</h3>${rows.join("")}${selected !== null && !ended ? '<button type="button" class="details-change-vote" id="changeVote">Change vote</button>' : ""}`;
    byId("detailPoll").querySelectorAll("[data-poll]").forEach(b => b.addEventListener("click", () => {
      const values = readStorage(POLLS_KEY);
      values[postId] = Number(b.dataset.poll);
      writeStorage(POLLS_KEY,values);
      renderPoll();
    }));
    byId("changeVote")?.addEventListener("click", () => {
      const values = readStorage(POLLS_KEY);
      values[postId] = null;
      writeStorage(POLLS_KEY,values);
      renderPoll();
    });
  }
  renderPoll();

  function renderActions() {
    const state = readStorage(POSTS_STATE_KEY);
    const s = state[postId] || { vote: 0, saved: false };
    byId("detailLikes").textContent = Number(post.votes || 0) + Number(s.vote || 0);
    byId("mainActions").querySelector('[data-action="up"]').classList.toggle("selected", s.vote === 1);
    byId("mainActions").querySelector('[data-action="down"]').classList.toggle("selected", s.vote === -1);
    byId("mainActions").querySelector('[data-action="save"]').classList.toggle("saved", Boolean(s.saved));
    byId("mainActions").querySelector('[data-action="save"]').setAttribute("aria-pressed", String(Boolean(s.saved)));
    byId("mainActions").querySelector('[data-action="up"]').setAttribute("aria-pressed", String(s.vote === 1));
    byId("mainActions").querySelector('[data-action="down"]').setAttribute("aria-pressed", String(s.vote === -1));
  }
  /* Sort & Filter Comments. The filters only use explicit LGA/admin metadata;
     unknown affiliations are never guessed. This is frontend-only demo data. */
  const commentFilterDialog = byId("commentFilterDialog");
  const commentFilterForm = byId("commentFilterForm");
  const profile = readStorage("nyscProfile");
  const normaliseLga = value => String(value || "").trim().toLocaleLowerCase("en-GB").replace(/\s+lga$/, "");
  const lgaFromCommunity = current.id.startsWith("lagos-") ? current.name.replace(/\s+(?:LGA|Community)$/gi, "") : "";
  const profileState = String(profile.state || "").trim().toLocaleLowerCase("en-GB");
  const userLga = profile.lga && profileState === current.id ? [profile.lga] : [];
  const permittedLgas = lgaFromCommunity ? [lgaFromCommunity] :
    userLga.length ? userLga : (current.id === "lagos" ? ["Surulere", "Ikeja"] : []);
  const lgaCaption = permittedLgas.length
    ? `${permittedLgas.join(" & ")} postings only`
    : "Add your LGA in Profile Setup to use this filter";
  byId("commentsLgaDescription").textContent = lgaCaption;
  byId("commentsLgaOnly").disabled = permittedLgas.length === 0;
  byId("commentsLgaOnly").checked = permittedLgas.length > 0;
  // Keep all existing replies visible until the member explicitly applies a filter.
  let commentFilters = { sort: "top", lgaOnly: false, adminOnly: false };
  const commentFilterKey = `nyscCommentFilters:${postId}`;
  const rememberedFilters = readStorage(commentFilterKey, null);
  if (rememberedFilters && ["top", "newest", "oldest"].includes(rememberedFilters.sort)) {
    commentFilters = {
      sort: rememberedFilters.sort,
      lgaOnly: Boolean(rememberedFilters.lgaOnly) && permittedLgas.length > 0,
      adminOnly: Boolean(rememberedFilters.adminOnly)
    };
  }
  let hasAppliedCommentFilters = Boolean(rememberedFilters);
  function syncCommentFilters() {
    commentFilterForm.querySelectorAll('[name="commentsSort"]').forEach(radio => {
      radio.checked = radio.value === commentFilters.sort;
    });
    byId("commentsLgaOnly").checked = hasAppliedCommentFilters ? commentFilters.lgaOnly : permittedLgas.length > 0;
    byId("commentsAdminOnly").checked = commentFilters.adminOnly;
  }
  byId("openCommentFilters").addEventListener("click", () => {
    syncCommentFilters();
    commentFilterDialog.showModal();
  });
  byId("closeCommentFilters").addEventListener("click", () => commentFilterDialog.close());
  commentFilterDialog.addEventListener("click", e => {
    if (e.target === commentFilterDialog) commentFilterDialog.close();
  });
  commentFilterForm.addEventListener("submit", e => {
    e.preventDefault();
    commentFilters = {
      sort: commentFilterForm.querySelector('[name="commentsSort"]:checked').value,
      lgaOnly: byId("commentsLgaOnly").checked && permittedLgas.length > 0,
      adminOnly: byId("commentsAdminOnly").checked
    };
    hasAppliedCommentFilters = true;
    writeStorage(commentFilterKey, commentFilters);
    commentFilterDialog.close();
    renderComments();
  });
  function commentAge(time) {
    const value = String(time || "").toLowerCase();
    if (value.includes("just now")) return 0;
    if (value.includes("yesterday")) return 24 * 60 * 60 * 1000;
    const match = value.match(/(\d+)\s*(min|h|hour|d|day|w|week|month)/);
    if (!match) return 24 * 60 * 60 * 1000;
    const count = Number(match[1]);
    const unit = match[2];
    const minutes = unit === "min" ? count : unit === "h" || unit === "hour" ? count * 60 :
      unit === "d" || unit === "day" ? count * 1440 : unit === "w" || unit === "week" ? count * 10080 : count * 43200;
    return minutes * 60000;
  }

  const hiddenCommentIds = new Set(); // Hide for the current visit only.
  function readLocalComments() {
    const stored = readStorage(COMMENTS_KEY);
    return Array.isArray(stored[postId]) ? stored[postId] : [];
  }
  function renderComments() {
    const seeded = Array.isArray(post.detailComments) ? post.detailComments : [];
    const currentComments = readLocalComments().map((entry, i) => {
      // Keep legacy plain-string comments compatible with the existing feed page.
      const content = typeof entry === "string" ? entry : (entry.text || "");
      return {
        id: `local-${i}`, author: name, text: content,
        memberId: "", // Locally written comments use their author's name for a preview profile.
        time: typeof entry === "object" && entry.time ? entry.time : "Just now",
        avatar: safeImageSrc(MY_AVATAR) || FALLBACK_IMAGE, votes: 0, comments: 0,
        lga: profile.lga || "", isAdmin: false, source: "local", order: seeded.length + i
      };
    });
    const all = [...seeded.map((c, i) => ({ ...c, order: i })), ...currentComments].filter(c => !hiddenCommentIds.has(String(c.id)));
    byId("detailCommentCount").textContent = Number(post.comments || 0) + currentComments.length;
    const votes = readStorage(COMMENTS_VOTES_KEY);
    const allowed = permittedLgas.map(normaliseLga);
    const filtered = all.filter(c => {
      if (commentFilters.lgaOnly && !allowed.includes(normaliseLga(c.lga))) return false;
      if (commentFilters.adminOnly && c.isAdmin !== true) return false;
      return true;
    });
    const score = c => Number(c.votes || 0) + Number(votes[c.id] || 0);
    filtered.sort((a, b) => {
      if (commentFilters.sort === "top") return score(b) - score(a) || a.order - b.order;
      const ageDifference = commentAge(a.time) - commentAge(b.time);
      if (commentFilters.sort === "newest") return ageDifference || b.order - a.order;
      return -ageDifference || a.order - b.order;
    });
    byId("detailComments").innerHTML = filtered.map(c => {
      const selected = votes[c.id] || 0;
      const v = score(c);
      const profileHref = escapeHtml(memberProfileHref(c.author, c.memberId, c.avatar, c.lga));
      return `<article class="details-comment" id="reply-${escapeHtml(encodeURIComponent(c.id))}" data-comment-id="${escapeHtml(c.id)}"><div class="details-comment-header"><a class="details-comment-profile-photo" href="${profileHref}" aria-label="View ${escapeHtml(c.author)}'s profile"><img src="${escapeHtml(safeImageSrc(c.avatar) || FALLBACK_IMAGE)}" alt=""></a><a class="details-comment-profile-name" href="${profileHref}"><b>${escapeHtml(c.author)}</b></a><time>${escapeHtml(c.time || "Just now")}</time><button type="button" class="details-more details-comment-more" data-comment-options aria-label="More options for ${escapeHtml(c.author)}'s comment" aria-haspopup="dialog" aria-expanded="false" aria-controls="postOptionsMenu"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></button></div><p>${escapeHtml(c.text)}</p><div class="details-actions details-comment-actions"><div class="details-voting"><button type="button" data-comment-action="up" class="detail-action ${selected === 1 ? "selected" : ""}" aria-label="Like reply" aria-pressed="${selected === 1}">${document.querySelector('[data-action="up"]').innerHTML.replace(/<span[^>]*>.*?<\/span>/g,'')}</button><span>${v}</span><button type="button" data-comment-action="down" class="detail-action ${selected === -1 ? "selected" : ""}" aria-label="Dislike reply" aria-pressed="${selected === -1}">${document.querySelector('[data-action="down"]').innerHTML}</button></div><button type="button" class="detail-action" data-comment-action="reply">${document.querySelector('[data-action="comment"]').querySelector('svg').outerHTML}<span>${c.comments || 0}</span></button><button type="button" class="detail-action" data-comment-action="share">${document.querySelector('[data-action="share"]').querySelector('svg').outerHTML}<span>Share</span></button><button type="button" class="detail-action" data-comment-action="save" aria-label="Save reply">${document.querySelector('[data-action="save"]').querySelector('svg').outerHTML}</button></div></article>`;
    }).join("") || `<p class="details-no-comments">${all.length ? "No comments match these filters. Try changing the filters." : "No comments yet. Start the conversation."}</p>`;
  }
  renderActions();
  renderComments();

  const replyArea = byId("replyArea");
  function showReply(prefix="") {
    replyArea.hidden = false;
    byId("openReply").hidden = true;
    const input = byId("replyText");
    if (prefix) input.value = prefix;
    input.focus();
    replyArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  byId("openReply").addEventListener("click", () => showReply());
  byId("cancelReply").addEventListener("click", () => {
    replyArea.hidden = true;
    byId("openReply").hidden = false;
    byId("replyText").value = "";
  });
  byId("replyForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = byId("replyText").value.trim();
    if (!text) { byId("replyText").focus(); return; }
    const all = readStorage(COMMENTS_KEY);
    (all[postId] ||= []).push(text);
    if (!writeStorage(COMMENTS_KEY, all)) { toast("Browser storage is unavailable. Comment was not saved."); return; }
    byId("replyText").value = "";
    replyArea.hidden = true;
    byId("openReply").hidden = false;
    renderComments();
    toast("Comment added");
  });
  function shareUrl() {
    return `${location.origin}${location.pathname}?c=${encodeURIComponent(current.id)}&post=${encodeURIComponent(postId)}`;
  }
  async function sharePost() {
    const url = shareUrl();
    try {
      if (navigator.share) await navigator.share({title:`Post by ${post.author}`,url});
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast("Post link copied"); }
      else { toast("Copy this page address to share"); }
    } catch (err) { if (err.name !== "AbortError") toast("Copy this page address to share"); }
  }
  /* Use the same restriction on the Post Details upvote button.
     Check the saved post ID, not the author's display name. */
  const actionRestrictedModal = byId("actionRestrictedModal");
  byId("actionRestrictedDismiss").addEventListener("click", () => actionRestrictedModal.close());

  byId("mainActions").addEventListener("click", e => {
    const button = e.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "comment") return showReply();
    if (action === "share") return sharePost();
    const state = readStorage(POSTS_STATE_KEY);
    const s = state[postId] || {vote:0,saved:false};
    if (action === "up") {
      if (ownPosts.some(ownPost => ownPost.id === postId)) {
        actionRestrictedModal.showModal();
        return;
      }
      s.vote = s.vote === 1 ? 0 : 1;
    }
    if (action === "down") s.vote = s.vote === -1 ? 0 : -1;
    if (action === "save") { s.saved = !s.saved; toast(s.saved ? "Post saved" : "Post removed from saved posts"); }
    state[postId] = s;
    writeStorage(POSTS_STATE_KEY,state);
    renderActions();
  });
  byId("detailComments").addEventListener("click", e => {
    const button = e.target.closest("[data-comment-action]");
    if (!button) return;
    const comment = button.closest("[data-comment-id]");
    const id = comment.dataset.commentId;
    const action = button.dataset.commentAction;
    if (action === "share") return sharePost();
    if (action === "reply") {
      const author = comment.querySelector(".details-comment-header b").textContent;
      return showReply(`@${author} `);
    }
    if (action === "save") {
      const store = readStorage("nyscSavedReplyIds");
      store[id] = !store[id];
      writeStorage("nyscSavedReplyIds", store);
      toast(store[id] ? "Reply saved" : "Reply unsaved");
      return;
    }
    const votes = readStorage(COMMENTS_VOTES_KEY);
    const currentVote = votes[id] || 0;
    votes[id] = currentVote === (action === "up" ? 1 : -1) ? 0 : (action === "up" ? 1 : -1);
    writeStorage(COMMENTS_VOTES_KEY,votes);
    renderComments();
  });
  /* ===== Post and comment options =====
     Reuse the Community Feed menu and reporting components from feed.css.
     No backend report is sent; reports are saved locally for preview testing. */
  const optionsLayer = byId("postOptionsLayer");
  const optionsMenu = byId("postOptionsMenu");
  const menuLabels = {
    save: byId("postOptionsSaveLabel"),
    share: optionsMenu.querySelector('[data-post-option="share"] .post-options-label'),
    hide: optionsMenu.querySelector('[data-post-option="hide"] .post-options-label'),
    report: optionsMenu.querySelector('[data-post-option="report"] .post-options-label')
  };
  let menuTarget = null;
  let menuTrigger = null;
  let oldPageOverflow = "";

  function commentHref(id) {
    return `${shareUrl()}#reply-${encodeURIComponent(id)}`;
  }
  async function copyText(value) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(value); return true; } catch (_) { /* fallback below */ }
    }
    const input = document.createElement("textarea");
    input.value = value;
    input.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.append(input);
    input.select();
    let success = false;
    try { success = document.execCommand("copy"); } catch (_) { /* clipboard blocked */ }
    input.remove();
    return success;
  }
  function positionOptions() {
    if (!menuTrigger?.isConnected) return;
    const rect = menuTrigger.getBoundingClientRect();
    const width = optionsMenu.offsetWidth;
    const height = optionsMenu.offsetHeight;
    const left = Math.max(12, Math.min(innerWidth - width - 12, rect.right - width + 10));
    const top = Math.max(12, Math.min(rect.bottom + 8, innerHeight - height - 12));
    optionsMenu.style.left = `${left}px`;
    optionsMenu.style.top = `${top}px`;
  }
  function openOptions(trigger, target) {
    closeOptions();
    menuTarget = target;
    menuTrigger = trigger;
    const isComment = target.kind === "comment";
    const saved = isComment
      ? Boolean(readStorage("nyscSavedReplyIds")[target.id])
      : Boolean(readStorage(POSTS_STATE_KEY)[postId]?.saved);
    menuLabels.save.textContent = saved ? (isComment ? "Remove Saved Comment" : "Remove Saved Post") : (isComment ? "Save Comment" : "Save Post");
    menuLabels.share.textContent = isComment ? "Share Comment" : "Share Post";
    menuLabels.hide.innerHTML = isComment ? "Hide Comment<small>Hide this comment for this visit</small>" : "Hide Post<small>See fewer posts like this</small>";
    menuLabels.report.innerHTML = isComment ? "Report Comment<small>Report this comment or user</small>" : "Report Post<small>Report this post or user</small>";
    oldPageOverflow = document.body.style.overflow;
    optionsLayer.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    positionOptions();
    optionsMenu.querySelector("[data-post-option]").focus();
  }
  function closeOptions() {
    if (optionsLayer.hidden) return;
    optionsLayer.hidden = true;
    document.body.style.overflow = oldPageOverflow;
    if (menuTrigger?.isConnected) {
      menuTrigger.setAttribute("aria-expanded", "false");
      menuTrigger.focus({preventScroll:true});
    }
    menuTarget = null;
    menuTrigger = null;
  }
  byId("postMenuButton").addEventListener("click", e => openOptions(e.currentTarget, {kind:"post",id:postId}));
  byId("detailComments").addEventListener("click", e => {
    const button = e.target.closest("[data-comment-options]");
    if (!button) return;
    const comment = button.closest("[data-comment-id]");
    if (comment) openOptions(button, {kind:"comment",id:comment.dataset.commentId});
  });
  byId("postOptionsShade").addEventListener("click", closeOptions);
  byId("postOptionsCancel").addEventListener("click", closeOptions);
  window.addEventListener("resize", () => { if (!optionsLayer.hidden) positionOptions(); });
  document.addEventListener("keydown", e => {
    if (optionsLayer.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeOptions(); }
    if (e.key === "Tab") {
      const buttons = [...optionsMenu.querySelectorAll("button:not([disabled])")];
      if (e.shiftKey && document.activeElement === buttons[0]) { e.preventDefault(); buttons.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === buttons.at(-1)) { e.preventDefault(); buttons[0].focus(); }
    }
  });

  optionsMenu.addEventListener("click", async e => {
    const button = e.target.closest("[data-post-option]");
    if (!button || !menuTarget) return;
    const action = button.dataset.postOption;
    const target = {...menuTarget};
    const returnFocus = menuTrigger;
    closeOptions();
    const isComment = target.kind === "comment";
    const url = isComment ? commentHref(target.id) : shareUrl();
    if (action === "save") {
      if (isComment) {
        const saved = readStorage("nyscSavedReplyIds");
        saved[target.id] = !saved[target.id];
        writeStorage("nyscSavedReplyIds", saved);
        toast(saved[target.id] ? "Comment saved" : "Comment removed from saved comments");
      } else {
        const state = readStorage(POSTS_STATE_KEY);
        const item = state[postId] || {vote:0,saved:false};
        item.saved = !item.saved;
        state[postId] = item;
        writeStorage(POSTS_STATE_KEY, state);
        renderActions();
        toast(item.saved ? "Post saved" : "Post removed from saved posts");
      }
    } else if (action === "copy") {
      toast(await copyText(url) ? "Link copied" : "Unable to copy. Please copy the page address.");
    } else if (action === "share") {
      if (navigator.share) {
        try { await navigator.share({title: isComment ? "NYSC Connect comment" : "NYSC Connect post",url}); }
        catch (err) { if (err?.name !== "AbortError") toast("Unable to share"); }
      } else {
        toast(await copyText(url) ? "Link copied to share" : "Unable to copy. Please copy the page address.");
      }
    } else if (action === "hide") {
      if (isComment) {
        hiddenCommentIds.add(target.id);
        renderComments();
        toast("Comment hidden for this visit. Refresh to restore it.");
      } else {
        byId("postDetailsContent").hidden = true;
        byId("postNotFound").hidden = false;
        byId("postNotFound").querySelector("h1").textContent = "Post hidden";
        byId("postNotFound").querySelector("p").textContent = "This post is hidden for this visit. Refresh to restore it.";
        toast("Post hidden for this visit");
      }
    } else if (action === "report") {
      openReportContent(target, returnFocus);
    }
  });

  /* ===== Frontend-only report form and confirmation ===== */
  const reportContentDialog = byId("reportContentDialog");
  const reportContentForm = byId("reportContentForm");
  const reportContentError = byId("reportContentError");
  const reportContentReasons = byId("reportContentReasons");
  const reportSuccessDialog = byId("reportSuccessDialog");
  let reportingTarget = null;
  let reportingFocus = null;
  let successReturnFocus = null;

  function openReportContent(target, trigger) {
    reportingTarget = target;
    reportingFocus = trigger;
    reportContentForm.reset();
    reportContentError.textContent = "";
    reportContentReasons.classList.remove("has-error");
    reportContentDialog.showModal();
    reportContentForm.querySelector('input[name="reportReason"]').focus();
  }
  function closeReportContent() { reportContentDialog.close(); }
  byId("reportContentCancel").addEventListener("click", closeReportContent);
  reportContentDialog.addEventListener("click", e => { if (e.target === reportContentDialog) closeReportContent(); });
  reportContentDialog.addEventListener("close", () => {
    reportingTarget = null;
    if (!reportSuccessDialog.open && reportingFocus?.isConnected) reportingFocus.focus({preventScroll:true});
    reportingFocus = null;
  });
  reportContentForm.querySelectorAll('[name="reportReason"]').forEach(input => input.addEventListener("change", () => {
    reportContentError.textContent = "";
    reportContentReasons.classList.remove("has-error");
  }));
  function makeLocalReportId() {
    const stamp = new Date().toISOString().slice(0,10);
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(4);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i=0;i<4;i++) bytes[i]=Math.floor(Math.random()*256);
    return `RPT-${stamp}-${[...bytes].map(n=>chars[n%chars.length]).join("")}`;
  }
  reportContentForm.addEventListener("submit", e => {
    e.preventDefault();
    const selected = reportContentForm.querySelector('[name="reportReason"]:checked');
    if (!selected) {
      reportContentError.textContent = "Please select a reason for reporting.";
      reportContentReasons.classList.add("has-error");
      reportContentForm.querySelector('[name="reportReason"]').focus();
      return;
    }
    if (!reportingTarget) return;
    const record = {
      id:makeLocalReportId(),
      postId, communityId:current.id,
      ...(reportingTarget.kind === "comment" ? {commentId:reportingTarget.id,targetType:"comment"} : {}),
      reason:selected.value,
      details:byId("reportContentDetails").value.trim(),
      createdAt:new Date().toISOString()
    };
    const existing = readStorage("nyscLocalReports", []);
    const reports = Array.isArray(existing) ? existing : [];
    reports.push(record);
    if (!writeStorage("nyscLocalReports",reports)) {
      reportContentError.textContent = "Unable to save the report. Please try again.";
      return;
    }
    successReturnFocus = reportingFocus;
    byId("reportSuccessId").textContent = record.id;
    byId("reportSuccessCopyStatus").textContent = "";
    closeReportContent();
    reportSuccessDialog.showModal();
    reportSuccessDialog.focus();
  });
  byId("reportSuccessDone").addEventListener("click", () => reportSuccessDialog.close());
  byId("reportSuccessBack").addEventListener("click", () => { reportSuccessDialog.close(); location.href = feedHref; });
  reportSuccessDialog.addEventListener("close", () => {
    if (successReturnFocus?.isConnected) successReturnFocus.focus({preventScroll:true});
    successReturnFocus = null;
  });
  byId("reportSuccessCopy").addEventListener("click", async () => {
    byId("reportSuccessCopyStatus").textContent = await copyText(byId("reportSuccessId").textContent)
      ? "Report ID copied" : "Unable to copy. Select the Report ID to copy it.";
  });

})();
