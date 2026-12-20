/* Member inbox navigation and unread badges. Keep integration overrides intact. */
(() => {
  'use strict';
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (typeof window.NYSC_OPEN_MEMBER_CHAT !== 'function') {
    window.NYSC_OPEN_MEMBER_CHAT = function (context = {}) {
      const params = new URLSearchParams();
      for (const [param, value] of Object.entries({
        thread: context.conversationId, landlord: context.landlordId, listing: context.listingId,
        member: context.memberId, c: context.communityId
      })) {
        if (value != null && String(value).trim()) params.set(param, String(value).trim());
      }
      // Keep local community contact names and photo URLs out of the query string.
      if (local && context.memberId && context.name) {
        try {
          sessionStorage.setItem('nyscChatContact:' + context.memberId,
            JSON.stringify({ name: context.name, avatar: context.avatar }));
        } catch (_) {}
      }
      location.href = 'member-messages.html' + (params.size ? '?' + params : '');
    };
  }

  function badges() {
    const threads = window.NYSC_MEMBER_MESSAGES?.threads;
    const count = Array.isArray(threads) ? threads.reduce((n, thread) =>
      n + (Number.isSafeInteger(thread?.unread) && thread.unread > 0 ? thread.unread : 0), 0) : 0;
    document.querySelectorAll('a[href="member-messages.html"] .badge-dot, #mhUnread').forEach(badge => {
      badge.hidden = !count;
      if (badge.id === 'mhUnread') badge.textContent = count > 99 ? '99+' : String(count);
    });
  }
  badges();
  window.addEventListener('nysc:member-messages-updated', badges);
  window.addEventListener('pageshow', badges);
})();
