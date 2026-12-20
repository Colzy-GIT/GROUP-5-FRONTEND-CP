(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = window.NYSCMemberInbox;
  const phone = matchMedia('(max-width: 750px)');
  const drawer = matchMedia('(max-width: 1060px)');
  const route = new URLSearchParams(location.search);
  const deepLink = ['thread', 'member', 'listing', 'landlord'].some(k => route.get(k));
  const drafts = new Map();
  const pending = new Set();
  let { threads, contacts } = model.load(route);
  let current = null;
  let matches = [];
  let matchIndex = 0;
  const safetyDialog = $('accommodationSafety');
  const agreement = $('safetyAgree');
  const continueChat = $('safetyContinue');
  // One acknowledgement per visit to Messages, never persisted across accounts.
  let safetyAccepted = false;
  let pendingSearch = '';

  function el(tag, css, text) {
    const element = document.createElement(tag);
    if (css) element.className = css;
    if (text != null) element.textContent = text;
    return element;
  }
  function setContent(element, ...children) {
    element.textContent = '';
    element.append(...children);
  }
  function icon(name, css = '') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', css);
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#' + name);
    svg.append(use);
    return svg;
  }
  function avatar(t, status = false) {
    const wrap = el('span', 'avatar' + (status && t.online ? ' online' : ''));
    wrap.setAttribute('aria-hidden', 'true');
    const initials = t.name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
    if (/^https:\/\//i.test(t.avatar)) {
      const img = el('img');
      img.alt = '';
      img.onerror = () => { wrap.textContent = initials; };
      img.src = t.avatar;
      wrap.append(img);
    } else if (model.preview() && t.landlordId === 'design-mr-joseph') {
      wrap.append(icon('chat-avatar', 'motif'));
    } else wrap.textContent = initials;
    return wrap;
  }
  const normal = text => String(text || '').trim().toLowerCase();
  const matchesText = (m, q) => [m.text, m.attachment?.name].some(v => normal(v).includes(q));
  const choices = () => [...threads, ...contacts.filter(c => !threads.some(t => t.id === c.id))];
  function lastLine(t, query) {
    const match = query && [...t.messages].reverse().find(m => matchesText(m, query));
    const last = match || t.messages[t.messages.length - 1];
    return last?.text || last?.attachment?.name || '';
  }
  function row(t, choosing, query) {
    const button = el('button', choosing ? 'contact' : 'thread');
    button.type = 'button';
    button.dataset.id = t.id;
    if (!choosing && t.id === current?.id) button.setAttribute('aria-current', 'true');
    const copy = el('span', 'row-copy');
    const title = el('span', 'row-title');
    title.append(el('strong', '', t.name));
    if (!choosing) title.append(el('time', '', t.stamp));
    copy.append(title);
    if (t.property) copy.append(el('span', 'topic', t.property));
    if (!choosing) copy.append(el('span', 'snippet', lastLine(t, query)));
    button.append(avatar(t, true), copy);
    if (!choosing && t.unread) button.append(el('span', 'count', t.unread));
    button.addEventListener('click', () => {
      if (choosing) {
        $('newChat').close();
        $('searchInput').value = '';
      }
      openThread(t, true);
      if (needsSafety(t)) pendingSearch = choosing ? '' : query;
      else if (!choosing && query && current.messages.some(m => matchesText(m, query))) openFind(query);
      else if (choosing && !phone.matches) $('text').focus();
    });
    return button;
  }
  function renderList(choosing = false) {
    const query = normal($(choosing ? 'contactSearch' : 'searchInput').value);
    const source = choosing ? choices() : threads;
    const list = source.filter(t => !query || normal(t.name).includes(query) ||
      normal(t.property).includes(query) || (!choosing && t.messages.some(m => matchesText(m, query))));
    const container = $(choosing ? 'contacts' : 'threads');
    setContent(container, ...list.map(t => row(t, choosing, query)));
    if (choosing) $('noContacts').hidden = !!list.length;
    else {
      $('listHint').hidden = !!list.length;
      $('listHint').textContent = query ? 'No messages found' : 'No messages yet';
    }
  }

  function profileURL(t) {
    if (t.landlordId) {
      const params = new URLSearchParams({ landlord: t.landlordId });
      if (t.listingId) params.set('listing', t.listingId);
      return 'member-landlord-profile.html?' + params;
    }
    if (t.memberId) {
      const params = new URLSearchParams({ member: t.memberId, c: t.communityId || '' });
      if (model.preview()) {
        params.set('name', t.name);
        if (t.avatar) params.set('avatar', t.avatar);
      }
      return 'member-profile.html?' + params;
    }
    return '';
  }
  function link(href, content) {
    if (!href) return content;
    const a = el('a');
    a.href = href;
    a.append(content);
    return a;
  }
  function header(t) {
    const profile = profileURL(t);
    const listing = t.listingId ? 'member-listing-details.html?' + new URLSearchParams({ id: t.listingId }) : '';
    const photo = link(profile, avatar(t));
    if (profile) photo.setAttribute('aria-label', 'View ' + t.name + ' profile');
    setContent($('contactPhoto'), photo);
    setContent($('contactName'), link(profile, t.name));
    setContent($('subject'), link(listing, t.property || ''));
    $('presence').hidden = !t.online;
    $('profileLink').hidden = !profile;
    $('profileLink').textContent = t.landlordId ? 'View Landlord Profile' : 'View Profile';
    $('profileLink').href = profile;
    $('listingLink').hidden = !listing;
    $('listingLink').href = listing;
  }

  function messageRow(t, message) {
    const mine = message.from === 'me';
    const line = el('div', 'entry' + (mine ? ' mine' : ''));
    line.setAttribute('role', 'group');
    line.setAttribute('aria-label', mine ? 'You' : t.name);
    if (!mine) line.append(avatar(t));
    const packet = el('div', 'packet');
    const bubble = el('div', 'bubble');
    if (message.text) bubble.append(el('p', '', message.text));
    const file = message.attachment;
    if (file) {
      const card = el('a', 'file-card');
      card.href = file.url;
      card.download = file.name;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      if (file.type.startsWith('image/')) {
        const image = el('img');
        image.alt = '';
        image.src = file.url;
        image.addEventListener('load', () => {
          if (line === $('lane').lastElementChild) scrollToLatest();
        });
        card.append(image);
      } else card.append(icon('paperclip'));
      card.append(el('span', '', file.name));
      bubble.append(card);
    }
    const stamp = el('div', 'stamp');
    stamp.append(el('time', '', message.time));
    if (mine && (message.read || message.pending)) {
      const state = el('span', message.pending ? 'pending' : '');
      state.title = message.pending ? 'Not sent' : 'Read';
      state.setAttribute('role', 'img');
      state.setAttribute('aria-label', state.title);
      state.append(icon(message.pending ? 'clock' : 'checks'));
      stamp.append(state);
    }
    packet.append(bubble, stamp);
    line.append(packet);
    return line;
  }
  function scrollToLatest() {
    $('history').scrollTop = $('history').scrollHeight;
  }
  function renderConversation() {
    $('empty').hidden = !!current;
    for (const id of ['chatHead', 'history', 'composer']) $(id).hidden = !current;
    $('lane').textContent = '';
    if (!current) return;
    header(current);
    $('lane').append(...current.messages.map(m => messageRow(current, m)));
    scrollToLatest();
  }
  function showNotice(text = '') {
    $('notice').textContent = text;
    $('notice').hidden = !text;
  }
  function resizeInput() {
    $('text').style.height = 'auto';
    $('text').style.height = $('text').scrollHeight + 'px';
  }
  function showDraft() {
    const draft = drafts.get(current?.id);
    $('text').value = draft?.text || '';
    $('file').value = '';
    $('fileName').textContent = draft?.file?.name || '';
    $('attachment').hidden = !draft?.file;
    showNotice(draft?.error);
    const busy = needsSafety(current) || pending.has(current?.id);
    for (const key of ['sendButton','text','attachButton','removeFile']) $(key).disabled = busy;
    resizeInput();
  }
  function draftChange(change) {
    if (!current) return;
    drafts.set(current.id, { ...drafts.get(current.id), ...change, error: '' });
    showNotice();
  }

  function needsSafety(t) {
    return !safetyAccepted && !!(t?.landlordId || t?.listingId || t?.property);
  }
  function updateSafety(t) {
    if (!needsSafety(t)) {
      if (safetyDialog.open) safetyDialog.close();
      pendingSearch = '';
      return;
    }
    // Preserve the checkbox when the host refreshes this same conversation.
    if (safetyDialog.open && safetyDialog.dataset.thread === t.id) return;
    safetyDialog.dataset.thread = t.id;
    pendingSearch = '';
    agreement.checked = false;
    continueChat.disabled = true;
    if (!safetyDialog.open) safetyDialog.showModal();
    safetyDialog.scrollTop = 0;
  }
  agreement.addEventListener('change', () => {
    continueChat.disabled = !agreement.checked;
  });
  continueChat.addEventListener('click', () => {
    if (!safetyDialog.open || !agreement.checked || current?.id !== safetyDialog.dataset.thread) return;
    safetyAccepted = true;
    const query = pendingSearch;
    updateSafety(current);
    if (!threads.includes(current)) threads.unshift(current);
    showDraft();
    markRead(current);
    renderList();
    if (query && current.messages.some(m => matchesText(m, query))) openFind(query);
    else $(phone.matches ? 'contactName' : 'text').focus({ preventScroll: true });
  });
  function cancelSafety() {
    if (history.state?.fromList) {
      openThread(null);
      history.back();
      return;
    }
    const direct = deepLink && !history.state?.memberChat && !history.state?.inbox;
    const previous = document.referrer && new URL(document.referrer);
    showInbox();
    if (direct && history.length > 1 && previous?.origin === location.origin &&
        previous.pathname !== location.pathname) history.back();
  }
  $('safetyCancel').addEventListener('click', cancelSafety);
  safetyDialog.addEventListener('cancel', event => {
    event.preventDefault();
    cancelSafety();
  });

  function markRead(t) {
    if (needsSafety(t)) return;
    if (!t?.unread || (phone.matches && !$('shell').classList.contains('in-chat'))) return;
    t.unread = 0;
    window.dispatchEvent(new CustomEvent('nysc:member-conversation-read', {detail: { conversationId: t.id }}));
  }
  function openThread(t, fromList = false) {
    closeOptions();
    closeFind();
    current = t;
    if (fromList && t) {
      const state = { memberChat: t.id, fromList: phone.matches };
      if (phone.matches) {
        // Keep Back on the inbox even if the viewport widens during review.
        if (!history.state && !deepLink) history.replaceState({ inbox: true }, '');
        history.pushState(state, '');
      } else history.replaceState(state, '');
    }
    if (t && !needsSafety(t) && !threads.includes(t)) threads.unshift(t);
    $('shell').classList.toggle('in-chat', !!t);
    const unavailable = !history.state?.inbox && (deepLink || history.state?.memberChat);
    $('showInbox').hidden = !unavailable;
    $('emptyText').textContent = unavailable ? 'Conversation unavailable' : 'Select a conversation';
    renderConversation();
    showDraft();
    updateSafety(t);
    markRead(t);
    renderList();
    if (fromList && t && !needsSafety(t)) $('contactName').focus({ preventScroll: true });
  }
  function showInbox() {
    history.replaceState({ inbox: true }, '');
    openThread(null);
    if (!phone.matches) $('searchInput').focus({ preventScroll: true });
  }
  function back() {
    if (history.state?.fromList) history.back();
    else showInbox();
  }
  function openRoute() {
    const state = history.state;
    const all = choices();
    if (state?.inbox) openThread(null);
    else if (state?.memberChat) openThread(all.find(t => t.id === state.memberChat) || null);
    else if (deepLink) {
      const match = model.resolve(all, route);
      openThread(match);
      if (!match && phone.matches) $('shell').classList.add('in-chat');
    } else openThread(phone.matches ? null : threads[0] || null);
  }

  $('text').addEventListener('input', () => {
    draftChange({ text: $('text').value });
    resizeInput();
  });
  $('text').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && $('enterToSend').checked) {
      event.preventDefault();
      $('composer').requestSubmit();
    }
  });
  $('attachButton').addEventListener('click', () => {
    if (current && !needsSafety(current)) $('file').click();
  });
  $('file').addEventListener('change', () => {
    if (!current || needsSafety(current)) return;
    const file = $('file').files[0];
    if (!file) return;
    $('file').value = '';
    if (!model.fileTypes.includes(file.type)) return showNotice('Choose a JPG, PNG, WebP or PDF file.');
    if (!file.size || file.size > 2 * 1024 * 1024) return showNotice('Choose a file up to 2 MB.');
    draftChange({ file });
    showDraft();
  });
  $('removeFile').addEventListener('click', () => { draftChange({ file: null }); showDraft(); });
  $('composer').addEventListener('submit', async event => {
    event.preventDefault();
    const thread = current;
    if (!thread || needsSafety(thread) || pending.has(thread.id)) return;
    const draft = drafts.get(thread.id) || {};
    const text = $('text').value.trim();
    const file = draft.file || null;
    if (!text && !file) return $('text').focus();
    pending.add(thread.id);
    showDraft();
    try {
      const message = await model.send(thread, text, file);
      const target = threads.find(t => t.id === thread.id);
      if (!target) return;
      if (!message.id || !target.messages.some(m => m.id === message.id)) target.messages.push(message);
      target.stamp = message.time;
      target.updated = Date.now();
      threads = [target, ...threads.filter(t => t !== target)];
      drafts.delete(thread.id);
      try { model.save(threads); }
      catch (_) { drafts.set(thread.id, { error: 'This message is only available until you leave the page.' }); }
      if (current === target) {
        closeFind();
        renderConversation();
        $('searchInput').value = '';
        $('threads').scrollTop = 0;
      }
      renderList();
    } catch (_) {
      drafts.set(thread.id, { ...draft, text: draft.text || text, error: 'Message not sent. Please try again.' });
    } finally {
      pending.delete(thread.id);
      if (current?.id === thread.id) {
        showDraft();
        scrollToLatest();
        $('text').focus({ preventScroll: true });
      }
    }
  });

  function closeOptions() {
    $('options').hidden = true;
    $('optionsButton').setAttribute('aria-expanded', 'false');
  }
  $('optionsButton').addEventListener('click', () => {
    const open = $('options').hidden;
    $('options').hidden = !open;
    $('optionsButton').setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#optionsButton, #options')) closeOptions();
  });
  function updateMatch(step = 0) {
    const entries = Array.from($('lane').children);
    entries.forEach(node => node.classList.remove('match'));
    const query = normal($('findInput').value);
    matches = query ? entries.filter((_, i) => matchesText(current.messages[i], query)) : [];
    matchIndex = matches.length ? (step ? (matchIndex + step + matches.length) % matches.length : 0) : 0;
    $('matchCount').textContent = !query ? '' : matches.length ? (matchIndex + 1) + ' / ' + matches.length : '0';
    $('previous').disabled = $('next').disabled = matches.length < 2;
    if (matches.length) {
      matches[matchIndex].classList.add('match');
      matches[matchIndex].scrollIntoView({block: 'center'});
    }
  }
  function openFind(text = '') {
    if (!current || needsSafety(current)) return;
    closeOptions();
    $('findBar').hidden = false;
    $('findInput').value = text;
    $('findInput').focus();
    updateMatch();
  }
  function closeFind() {
    $('findBar').hidden = true;
    matches.forEach(el => el.classList.remove('match'));
    matches = [];
  }
  $('findButton').addEventListener('click', () => openFind());
  $('closeFind').addEventListener('click', closeFind);
  $('findInput').addEventListener('input', () => updateMatch());
  $('findInput').addEventListener('keydown', event => { if (event.key === 'Enter') updateMatch(event.shiftKey ? -1 : 1); });
  $('previous').addEventListener('click', () => updateMatch(-1));
  $('next').addEventListener('click', () => updateMatch(1));
  $('searchInput').addEventListener('input', () => renderList());
  $('contactSearch').addEventListener('input', () => renderList(true));
  $('composeButton').addEventListener('click', () => {
    $('contactSearch').value = '';
    renderList(true);
    $('newChat').showModal();
    $('contactSearch').focus();
  });

  function nav(open) {
    $('shell').classList.toggle('nav-open', open);
    $('menuButton').setAttribute('aria-expanded', String(open));
    $('shade').hidden = !open;
    $('conversation').inert = $('inbox').inert = open;
    if (open) $('sidebar').querySelector('a').focus();
    else if (drawer.matches) $('menuButton').focus();
  }
  $('menuButton').addEventListener('click', () => nav(true));
  $('shade').addEventListener('click', () => nav(false));
  $('settingsButton').addEventListener('click', () => { nav(false); $('settingsDialog').showModal(); });
  try {
    const preference = localStorage.getItem('nyscChatEnterToSend');
    $('enterToSend').checked = preference == null ? !phone.matches : preference === 'true';
  } catch (_) { $('enterToSend').checked = !phone.matches; }
  $('enterToSend').addEventListener('change', () => {
    try { localStorage.setItem('nyscChatEnterToSend', String($('enterToSend').checked)); } catch (_) {}
  });
  document.querySelectorAll('[data-close]').forEach(btn => btn.addEventListener('click', () => btn.closest('dialog').close()));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (!$('shade').hidden) nav(false);
    else if (!$('options').hidden) { closeOptions(); $('optionsButton').focus(); }
    else if (!$('findBar').hidden) closeFind();
    else if (phone.matches && $('shell').classList.contains('in-chat')) back();
  });
  $('backButton').addEventListener('click', back);
  $('showInbox').addEventListener('click', showInbox);
  window.addEventListener('popstate', openRoute);
  drawer.addEventListener('change', () => nav(false));
  phone.addEventListener('change', () => {
    if (!phone.matches && !current) openRoute();
    else if (current) { markRead(current); renderList(); resizeInput(); }
  });
  window.addEventListener('nysc:member-messages-updated', () => {
    const id = current?.id;
    const reading = $('shell').classList.contains('in-chat');
    const historyPane = $('history');
    const top = historyPane.scrollTop;
    const atEnd = historyPane.scrollHeight - top - historyPane.clientHeight < 48;
    const search = $('findBar').hidden ? null : $('findInput').value;
    ({ threads, contacts } = model.load(route));
    const updated = choices();
    for (const key of drafts.keys()) {
      if (!updated.some(t => t.id === key)) drafts.delete(key);
    }
    if (id && reading) {
      openThread(updated.find(t => t.id === id) || null);
      if (current && search != null) openFind(search);
      else if (current && !atEnd) historyPane.scrollTop = top;
    } else openRoute();
    if ($('newChat').open) renderList(true);
  });
  openRoute();
})();
