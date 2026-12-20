/* Member inbox data. Public deployments only use authorised records from the host. */
(() => {
  'use strict';
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const clean = value => String(value ?? '').trim().slice(0, 240);
  const chatId = value => clean(value?.id);
  const preview = () => local && !window.NYSC_MEMBER_MESSAGES &&
    !window.NYSC_PUBLIC_LANDLORDS && !window.NYSC_PUBLIC_ACCOMMODATIONS;
  const fileTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
  const safeFile = file => {
    if (!file || !file.name || !fileTypes.includes(file.type) || typeof file.url !== 'string') return null;
    if (/^https:\/\//i.test(file.url) ||
        (preview() && file.url.startsWith('data:' + file.type + ';base64,'))) {
      return { name: clean(file.name), type: file.type, url: file.url };
    }
    return null;
  };
  const time = () => new Intl.DateTimeFormat('en-US', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos'
  }).format(new Date());

  function localThreads() {
    return [
      {
        id: 'royal-lodge', name: 'Mr. Joseph', landlordId: 'design-mr-joseph',
        listingId: 'design-royal-lodge', property: 'Royal Lodge', online: true, stamp: '10:30 AM',
        messages: [
          { from: 'contact', text: 'Hello Nelson,\nThank you for your interest in Royal Lodge.', time: '10:28 AM' },
          { from: 'me', text: 'Hello Sir,\nis the apartment still available?', time: '10:29 AM', read: true },
          { from: 'contact', text: 'Yes, it is available.', time: '10:30 AM' },
          { from: 'me', text: 'When should i come for inspection?', time: '10:29 AM', read: true },
          { from: 'contact', text: 'Tomorrow between 10am', time: '10:30 AM' }
        ]
      },
      {
        id: 'grace-adeyemi', name: 'Grace Adeyemi', property: 'Corpers Lodge II', stamp: 'Yesterday',
        avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&h=200&q=85',
        messages: [{ from: 'contact', text: 'I will send the details shortly.', time: 'Yesterday' }]
      },
      {
        id: 'daniel-olu', name: 'Daniel Olu', property: 'Sunshine Apartments', stamp: 'Monday',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200&q=85',
        messages: [{ from: 'contact', text: 'Is the generator working?', time: 'Monday' }]
      }
    ];
  }

  function localContacts() {
    return [
      ['design-legacy-lodge', 'Legacy Lodge Annex (Single Room)', 'design-alhaji-aminu', 'Alhaji Aminu'],
      ['design-peace-haven', 'Peace Haven Self-Contain Lodge', 'design-mr-joseph', 'Mr. Joseph'],
      ['design-joseph-peace-haven', 'Peace Haven Self-Contain', 'design-mr-joseph', 'Mr. Joseph'],
      ['design-joseph-2bedroom', '2 Bedroom Flat', 'design-mr-joseph', 'Mr. Joseph'],
      ['design-joseph-executive', 'Executive Mini Flat', 'design-mr-joseph', 'Mr. Joseph'],
      ['design-2-bedroom', '2 Bedroom Flat', 'design-owner-2-bedroom', 'Landlord'],
      ['design-mini-flat', 'Mini Flat', 'design-owner-mini-flat', 'Landlord'],
      ['design-glorious-villa', 'Glorious Villa', 'design-owner-glorious-villa', 'Landlord']
    ].map(([listingId, property, landlordId, name]) =>
      ({ id: listingId, listingId, property, landlordId, name, messages: [] }));
  }

  function contactFromProfile(params) {
    const memberId = clean(params.get('member'));
    if (!memberId) return null;
    let details;
    try { details = JSON.parse(sessionStorage.getItem('nyscChatContact:' + memberId)); } catch (_) {}
    return {
      id: 'member:' + memberId, memberId, communityId: clean(params.get('c')),
      name: clean(details?.name) || 'Community member', avatar: clean(details?.avatar), messages: []
    };
  }

  function key() {
    let user;
    try { user = localStorage.getItem('nyscUserName'); } catch (_) {}
    return 'nyscMemberInbox.v1:' + (user || 'local');
  }
  function loadExample(params) {
    const threads = localThreads();
    const contacts = localContacts();
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key())); } catch (_) {}
    if (Array.isArray(saved)) {
      for (const record of saved) {
        if (!record || !Array.isArray(record.outbox)) continue;
        let thread = [...threads, ...contacts].find(t => t.id === record.id);
        if (!thread && record.memberId && record.id === 'member:' + record.memberId) {
          thread = {
            id: record.id, memberId: clean(record.memberId), communityId: clean(record.communityId),
            avatar: clean(record.avatar), name: clean(record.name), messages: []
          };
        }
        if (!thread) continue;
        if (!threads.includes(thread)) threads.push(thread);
        const additions = record.outbox.filter(Boolean).map(message => ({
          from: 'me', pending: true, time: clean(message.time),
          text: String(message.text || '').slice(0, 4000), attachment: safeFile(message.attachment)
        }));
        thread.messages.push(...additions);
        thread.updated = Number(record.updated) || 0;
        if (additions.length) thread.stamp = additions[additions.length - 1].time;
      }
    }
    const member = contactFromProfile(params);
    if (member && !threads.some(t => t.id === member.id)) contacts.push(member);
    threads.sort((a, b) => (b.updated || 0) - (a.updated || 0));
    return { threads, contacts };
  }

  function save(threads) {
    if (!preview()) return;
    const records = threads.filter(t => t.updated).map(t => ({
      id: t.id, updated: t.updated, memberId: t.memberId, communityId: t.communityId,
      name: t.name, avatar: t.avatar, outbox: t.messages.filter(message => message.pending)
    }));
    localStorage.setItem(key(), JSON.stringify(records));
  }

  function normalise(source, contacts) {
    if (!Array.isArray(source)) return [];
    const seen = new Set();
    const result = [];
    for (const item of source) {
      const id = chatId(item);
      if (!id || !clean(item.name) || seen.has(id)) continue;
      seen.add(id);
      const messages = !contacts && Array.isArray(item.messages) ? item.messages.filter(Boolean).map(m => ({
        id: clean(m.id), text: String(m.text || ''), from: m.from === 'me' ? 'me' : 'contact',
        time: clean(m.time), read: m.read === true, attachment: safeFile(m.attachment)
      })) : [];
      result.push({
        id, name: clean(item.name), memberId: clean(item.memberId), communityId: clean(item.communityId),
        landlordId: clean(item.landlordId), listingId: clean(item.listingId || item.propertyId),
        property: clean(item.property || item.listingTitle), avatar: clean(item.avatar),
        online: item.online === true, stamp: clean(item.stamp), messages,
        unread: Number.isSafeInteger(item.unread) && item.unread > 0 ? item.unread : 0
      });
    }
    return result;
  }

  function load(params) {
    if (preview()) return loadExample(params);
    const feed = window.NYSC_MEMBER_MESSAGES;
    return { threads: normalise(feed?.threads, false), contacts: normalise(feed?.contacts, true) };
  }

  function resolve(records, params) {
    const fields = { thread: 'id', listing: 'listingId', landlord: 'landlordId', member: 'memberId' };
    const keys = Object.keys(fields).filter(key => params.get(key));
    if (!keys.length) return null;
    return records.find(t => keys.every(k => t[fields[k]] === params.get(k))) || null;
  }

  // Confirmations and read receipts must come from the authenticated service.
  async function send(thread, text, file) {
    if (preview()) {
      let attachment = null;
      if (file) {
        const url = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
        attachment = { name: file.name, type: file.type, url };
      }
      return { from: 'me', text, time: time(), pending: true, attachment };
    }
    const service = window.NYSC_MEMBER_MESSAGES;
    if (typeof service?.sendMessage !== 'function') throw Error('Unavailable');
    const reply = await service.sendMessage({
      conversationId: thread.id, listingId: thread.listingId, landlordId: thread.landlordId,
      memberId: thread.memberId, text, file
    });
    if (!chatId(reply)) throw Error('Unconfirmed');
    return {
      id: chatId(reply), from: 'me', text: String(reply.text ?? text), time: clean(reply.time) || time(),
      read: reply.read === true, attachment: safeFile(reply.attachment)
    };
  }
  window.NYSCMemberInbox = { load, resolve, save, send, preview, fileTypes };
})();
