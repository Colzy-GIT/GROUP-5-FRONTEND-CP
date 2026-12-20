(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const feed = window.NYSCMemberNotifications;
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const narrow = matchMedia('(max-width: 740px)');
  const drawer = matchMedia('(max-width: 965px)');
  const pageSize = 4;
  let filter = 'all';
  let selectedId = null;
  let expanded = false;
  let listY = 0;

  const mark = document.querySelector('.mn-mark img');
  function showMark() { if (mark.naturalWidth) mark.parentElement.classList.add('loaded'); }
  mark.addEventListener('load', showMark);
  showMark();

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  function picture(container, src) {
    container.dataset.photo = src || '';
    if (typeof src !== 'string' || !/^https:\/\//i.test(src)) return;
    const img = new Image();
    img.alt = '';
    img.addEventListener('load', () => {
      if (container.dataset.photo === src) container.replaceChildren(img);
    }, {once: true});
    img.src = src;
  }

  function art(item) {
    const icons = new Map([['listing', 'home'], ['reply', 'user'], ['mention', 'user'],
      ['community', 'community'], ['message', 'message-fill']]);
    const kind = icons.has(item.kind) ? item.kind : 'other';
    const badge = node('span', 'mn-art ' + kind);
    badge.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'mh-icon');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#' + (icons.get(kind) || 'bell'));
    svg.append(use);
    badge.append(svg);
    picture(badge, item.avatar);
    return badge;
  }

  function showTime(el, createdAt, full = false) {
    const timestamp = Date.parse(createdAt);
    el.hidden = !Number.isFinite(timestamp);
    if (el.hidden) return;
    el.dateTime = new Date(timestamp).toISOString();
    el.title = new Date(timestamp).toLocaleString('en-GB');
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    const [number, unit] = minutes < 60 ? [minutes, 'min'] :
      minutes < 1440 ? [Math.floor(minutes / 60), 'hour'] : [Math.floor(minutes / 1440), 'day'];
    const label = full ? ' ' + unit + (number === 1 ? '' : 's') : unit[0];
    el.textContent = number ? (full ? 'Received ' : '') + number + label + ' ago' : (full ? 'Received just now' : 'Just now');
  }

  function filteredItems() {
    if (filter === 'unread') return feed.items.filter(item => !item.read);
    if (filter === 'mentions') return feed.items.filter(item => item.kind === 'mention' || item.mention === true);
    return feed.items;
  }

  function makeRow(item) {
    const row = node('button', 'mn-row');
    row.type = 'button';
    row.dataset.id = item.id;
    row.setAttribute('aria-pressed', String(item.id === selectedId && !narrow.matches));
    row.setAttribute('aria-controls', 'mnDetail');
    const copy = node('span', 'mn-copy');
    copy.append(node('strong', '', item.title), node('span', '', item.summary));
    const meta = node('span', item.read ? 'mn-meta' : 'mn-meta unread');
    if (!item.read) meta.append(node('span', 'mn-sr', 'Unread'));
    const time = node('time');
    showTime(time, item.createdAt);
    meta.append(time);
    row.append(art(item), copy, meta);
    row.addEventListener('click', () => select(item));
    return row;
  }

  function destination(item) {
    if (item.kind === 'listing' && item.listingId) {
      return ['View Listing', 'member-listing-details.html?' + new URLSearchParams({ id: item.listingId })];
    }
    if (item.communityId && item.postId) {
      const query = new URLSearchParams({ c: item.communityId, post: item.postId });
      const anchor = item.replyId ? '#reply-' + encodeURIComponent(item.replyId) : '';
      return ['View Post', 'post-details.html?' + query + anchor];
    }
    if (item.communityId) return ['View Community', 'community-feed.html?' + new URLSearchParams({ c: item.communityId })];
    return null;
  }

  function renderDetail(item) {
    $('mnDetail').hidden = !item;
    if (!item) return;
    $('mnArt').replaceChildren(art(item));
    $('mnHeading').textContent = item.heading || item.title;
    showTime($('mnReceived'), item.createdAt, true);
    $('mnBody').textContent = item.body || item.summary || '';
    $('mnFacts').hidden = item.kind !== 'listing' || !(item.location || item.propertyType);
    $('mnLocation').textContent = item.location ? 'Location: ' + item.location : '';
    $('mnType').textContent = item.propertyType ? 'Type: ' + item.propertyType : '';
    const action = destination(item);
    const link = $('mnLink');
    link.hidden = !action;
    if (action) {
      link.querySelector('span').textContent = action[0];
      link.href = action[1];
    } else link.removeAttribute('href');
    $('mnChat').hidden = item.kind !== 'message' || typeof window.NYSC_OPEN_MEMBER_CHAT !== 'function';
  }

  function render() {
    const items = filteredItems();
    if ($('mnWorkspace').classList.contains('is-reading')) {
      if (!feed.items.some(item => item.id === selectedId)) $('mnWorkspace').classList.remove('is-reading');
      else if (items.findIndex(item => item.id === selectedId) >= pageSize) expanded = true;
    }
    const visible = expanded ? items : items.slice(0, pageSize);
    const current = visible.find(item => item.id === selectedId) ||
      (filter === 'unread' && feed.items.find(item => item.id === selectedId)) || visible[0];
    selectedId = current?.id ?? null;
    if (!current) $('mnWorkspace').classList.remove('is-reading');
    const focused = document.activeElement.dataset.id;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    $('mnRows').replaceChildren(...visible.map(makeRow));
    if (focused) focusRow(focused);
    $('mnEmpty').hidden = items.length !== 0;
    $('mnEmpty').textContent = { all: 'No notifications', unread: 'No unread notifications', mentions: 'No mentions' }[filter];
    $('mnMore').hidden = items.length <= pageSize;
    $('mnMore').setAttribute('aria-expanded', String(expanded));
    $('mnMore').textContent = expanded ? 'Show less' : 'View all';
    renderDetail(current);
  }

  function focusRow(id) {
    const row = Array.from($('mnRows').children).find(row => row.dataset.id === id);
    (row || filters.find(button => button.dataset.filter === filter)).focus({ preventScroll: true });
  }

  function select(item) {
    selectedId = item.id;
    if (narrow.matches) {
      listY = window.scrollY;
      history.pushState({ notificationId: item.id, filter, expanded }, '');
      $('mnWorkspace').classList.add('is-reading');
    }
    if (item.read) render();
    else feed.markRead(item.id);
    if (narrow.matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      $('mnHeading').focus({ preventScroll: true });
    }
  }

  function changeFilter(value) {
    filter = value;
    selectedId = null;
    expanded = false;
    $('mnWorkspace').classList.remove('is-reading');
    $('mnRows').parentElement.scrollTop = 0;
    render();
  }
  filters.forEach(button => button.addEventListener('click', () => changeFilter(button.dataset.filter)));
  $('mnMore').addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (expanded) $('mnRows').children[pageSize]?.focus();
    else $('mnMore').scrollIntoView({block: 'nearest'});
  });

  $('mnLink').addEventListener('click', () => feed.markRead(selectedId));
  $('mnLink').addEventListener('auxclick', event => { if (event.button === 1) feed.markRead(selectedId); });
  $('mnChat').addEventListener('click', () => {
    const item = feed.items.find(entry => entry.id === selectedId);
    if (!item) return;
    feed.markRead(item.id);
    try {
      window.NYSC_OPEN_MEMBER_CHAT({ conversationId: item.conversationId, landlordId: item.landlordId, listingId: item.listingId, memberId: item.memberId });
    } catch (_) {
      dialog('Messages', 'Unable to open the conversation. Please try again.');
    }
  });

  // The phone detail view is one history step, so Back returns to the same list.
  function restoreView() {
    const id = history.state?.notificationId;
    const reading = narrow.matches && !!id && feed.items.some(entry => entry.id === id);
    $('mnWorkspace').classList.toggle('is-reading', reading);
    if (reading) {
      selectedId = id;
      filter = history.state.filter || 'all';
      expanded = !!history.state.expanded;
    }
    render();
    if (reading) $('mnHeading').focus({ preventScroll: true });
    else if (narrow.matches) {
      window.scrollTo({top: listY, behavior: 'instant'});
      focusRow(selectedId);
    }
  }
  window.addEventListener('popstate', restoreView);
  narrow.addEventListener('change', restoreView);
  $('mnBack').addEventListener('click', event => {
    const sameSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (history.state?.notificationId || (sameSite && history.length > 1)) {
      event.preventDefault();
      history.back();
    }
  });

  function toggleMenu(open) {
    const wasOpen = $('mnShell').classList.contains('is-menu-open');
    $('mnShell').classList.toggle('is-menu-open', open);
    $('mnMenu').setAttribute('aria-expanded', String(open));
    $('mnCover').hidden = !open;
    $('mnSidebar').inert = drawer.matches && !open;
    $('mnWorkspace').inert = open;
    if (open) $('mnSidebar').querySelector('a').focus();
    else if (wasOpen) $('mnMenu').focus();
  }
  $('mnMenu').addEventListener('click', () => toggleMenu(true));
  $('mnCover').addEventListener('click', () => toggleMenu(false));
  drawer.addEventListener('change', () => toggleMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || $('mnDialog').open) return;
    if (!$('mnCover').hidden) toggleMenu(false);
    else if ($('mnWorkspace').classList.contains('is-reading')) history.back();
  });
  function dialog(title, message) {
    toggleMenu(false);
    $('mnDialogTitle').textContent = title;
    $('mnDialogText').hidden = !message;
    $('mnDialogText').textContent = message || '';
    $('mnPreference').hidden = title !== 'Settings';
    $('mnDialog').showModal();
  }
  $('mnClose').addEventListener('click', () => $('mnDialog').close());
  $('mnSettings').addEventListener('click', () => {
    $('mnIndicator').checked = feed.showIndicator;
    dialog('Settings');
  });
  $('mnIndicator').addEventListener('change', event => { feed.showIndicator = event.target.checked; });
  const profile = document.querySelector('.mn-profile');
  const profileIcon = profile.querySelector('svg');
  function refreshProfile() {
    profile.replaceChildren(profileIcon);
    const src = feed.preview ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80' :
      window.NYSC_MEMBER_NOTIFICATIONS?.profilePhoto;
    picture(profile, src);
  }
  window.addEventListener('nysc:notifications-updated', refreshProfile);
  window.addEventListener('nysc:notification-state-changed', render);
  setInterval(() => {
    document.querySelectorAll('time[datetime]').forEach(time => showTime(time, time.dateTime, time.id === 'mnReceived'));
  }, 60000);
  toggleMenu(false);
  refreshProfile();
  if (history.state?.notificationId) restoreView();
  else render();
})();
