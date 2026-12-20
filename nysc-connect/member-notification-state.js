/* Shared by member and community bells. Read receipts are stored locally only for previews. */
(() => {
  'use strict';

  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const preview = () => local && window.NYSC_MEMBER_NOTIFICATIONS == null;
  const minutesAgo = minutes => new Date(Date.now() - minutes * 60000).toISOString();
  const examples = local ? [
    {
      id: 'surulere-flat', kind: 'listing', title: 'New Listing available',
      summary: 'A 2 bedroom flat is available', heading: 'New Listing Available',
      body: 'A 2 bedroom flat is now available in your preferred area. The listing matches your saved criteria for location and price range.',
      location: 'Surulere, Lagos', propertyType: '2 Bedroom Flat', listingId: 'design-2-bedroom',
      createdAt: minutesAgo(2), read: false
    },
    {
      id: 'john-reply', kind: 'reply', title: 'John replied to your post', summary: 'Check this out!',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=80',
      communityId: 'lagos', postId: 'lagos-adeola-room', replyId: 'adeola-reply-john',
      createdAt: minutesAgo(15), read: true
    },
    {
      id: 'lagos-update', kind: 'community', title: 'Community update',
      summary: 'Lagos Main Community has updates', communityId: 'lagos',
      createdAt: minutesAgo(60), read: true
    },
    {
      id: 'new-message', kind: 'message', conversationId: 'royal-lodge', title: 'New message', summary: 'You have a new message',
      createdAt: minutesAgo(300), read: true
    },
    {
      id: 'lagos-poll', kind: 'mention', title: 'Adekunle Bello mentioned you',
      summary: 'When is your PPA resumption date?', communityId: 'lagos', postId: 'lagos-feat-poll',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80',
      createdAt: minutesAgo(1440), read: true
    },
    {
      id: 'ikeja-lodge', kind: 'listing', title: 'New Listing available', heading: 'New Listing Available',
      summary: 'Royal Lodge', location: 'Ikeja, Lagos', propertyType: 'Self Contain', listingId: 'design-royal-lodge',
      createdAt: minutesAgo(2880), read: true
    }
  ] : [];

  function previewKey() {
    let name;
    try { name = localStorage.getItem('nyscUserName'); } catch (_) {}
    return 'nyscMemberNotificationReads:' + (name || 'local');
  }

  const preferenceKey = 'nyscMemberShowNotificationIndicator';
  let showIndicator = true;
  function readPreference() {
    try { showIndicator = localStorage.getItem(preferenceKey) !== 'false'; } catch (_) {}
  }
  readPreference();
  let items = [];
  const bell = document.querySelector('[data-notification-bell]');
  function update() {
    const unread = items.some(item => !item.read);
    if (bell) {
      bell.classList.toggle('has-unread', unread && showIndicator);
      bell.title = unread ? 'Unread notifications' : 'Notifications';
    }
    window.dispatchEvent(new Event('nysc:notification-state-changed'));
  }

  function refresh() {
    const source = preview() ? examples : window.NYSC_MEMBER_NOTIFICATIONS?.items;
    const ids = new Set();
    items = [];
    if (Array.isArray(source)) {
      for (const item of source) {
        const id = String(item?.id ?? '').trim();
        if (!id || ids.has(id) || typeof item.title !== 'string' || !item.title.trim()) continue;
        ids.add(id);
        items.push({ ...item, id, read: item.read === true });
      }
    }
    if (preview()) {
      try {
        const read = JSON.parse(localStorage.getItem(previewKey()) || '[]');
        if (Array.isArray(read)) items.forEach(item => { if (read.includes(item.id)) item.read = true; });
      } catch (_) {}
    }
    update();
  }

  function markRead(id) {
    const item = items.find(entry => entry.id === id);
    if (!item || item.read) return;
    item.read = true;
    if (preview()) {
      const read = items.filter(entry => entry.read).map(entry => entry.id);
      try { localStorage.setItem(previewKey(), JSON.stringify(read)); } catch (_) {}
    } else {
      window.dispatchEvent(new CustomEvent('nysc:notification-read', { detail: { id } }));
    }
    update();
  }

  window.NYSCMemberNotifications = {
    get items() { return items; },
    get preview() { return preview(); },
    get showIndicator() { return showIndicator; },
    set showIndicator(value) {
      showIndicator = !!value;
      try { localStorage.setItem(preferenceKey, String(showIndicator)); } catch (_) {}
      update();
    },
    markRead
  };
  window.addEventListener('nysc:notifications-updated', refresh);
  window.addEventListener('storage', event => {
    if (!event.key || event.key === preferenceKey) { readPreference(); update(); }
    if (preview() && (!event.key || event.key === previewKey() || event.key === 'nyscUserName')) refresh();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    readPreference();
    if (preview()) refresh();
    else update();
  });
  refresh();
})();
