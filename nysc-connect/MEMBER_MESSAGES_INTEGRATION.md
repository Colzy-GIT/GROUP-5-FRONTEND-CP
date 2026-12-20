# Member inbox

Open `member-messages.html` locally or serve the project on localhost. The page uses plain HTML, CSS and JavaScript. The landlord dashboard has its own inbox.

## Local behaviour

The desktop page opens Mr. Joseph's Royal Lodge conversation. At 750 CSS pixels or less, Messages opens the inbox first. A link from a listing, profile or notification opens the requested chat directly. New message lists conversations and other available contacts. Search matches people, properties, message text and attachment names.

The screenshot conversations appear only on a local origin with no supplied member inbox or public catalogue. Grace Adeyemi and Daniel Olu have no associated profile or property IDs in the supplied project. Their conversations show the supplied text without linking to unrelated listings.

The existing timestamps and ticks are part of the reference conversation. A clock marks new local entries as unsent. The local outbox uses `nyscMemberInbox.v1:` plus the local display name in browser storage. Attachments are included in the local outbox, so use test files only. If the browser blocks storage or its quota is full, the message remains in memory and the user sees a warning. Unsubmitted drafts stay in memory per conversation. The Settings dialogue stores the Enter key preference for this browser.

## Accommodation chat safety

The first conversation with a landlord ID, listing ID or property name opens the Safety & Transaction Disclaimer. The member must tick the agreement and choose Continue to Chat before sending, attaching files or marking that conversation as read. Community conversations without accommodation details open normally.

Agreement lasts until the Messages page reloads or is discarded. The browser does not save it as a record of consent. Cancel and Escape leave the conversation unread and return to the inbox, or to the referring page when a direct link came from the same site and browser history is available.

## Navigation

`member-chat-links.js` provides the default `window.NYSC_OPEN_MEMBER_CHAT` function unless the host already supplies one. Direct links use `thread`, `landlord`, `listing` or `member` query parameters. A community ID can accompany a member as `c`. Examples include the following.

* `member-messages.html?thread=royal-lodge`
* `member-messages.html?landlord=design-alhaji-aminu&listing=design-legacy-lodge`

Supply the same IDs in the inbox, public profiles, listing records and message notifications. Every supplied recipient and listing identifier must match. A mismatch shows an unavailable conversation. IDs in links convey no access rights.

## Hosted data

Populate `window.NYSC_MEMBER_MESSAGES` from an authenticated service. Provide `threads` in inbox order and `contacts` for permissible recipients who do not have a conversation yet. A contact needs a stable conversation ID, which can be reserved by the service before the first message. Both arrays use the same fields. Supply unread counts on member pages to update their badges.

```js
// Example record shape. Use authorised IDs and values from your service.
const thread = {
  id: 'conversation-id',
  name: 'Display name',
  avatar: '',
  landlordId: 'landlord-id',
  listingId: 'listing-id',
  property: 'Listing title',
  online: false,
  stamp: '10:30 AM',
  unread: 1,
  messages: [
    { id: 'message-id', from: 'contact', text: 'Hello', time: '10:30 AM', read: false }
  ]
};
```

* For a community conversation supply `memberId` and `communityId` in place of landlord and listing fields.
* Use `from: 'me'` for the member's messages. Only a confirmed `read: true` displays double ticks. Use HTTPS URLs for avatars and attachments.
* Set `window.NYSC_MEMBER_MESSAGES.sendMessage` to an asynchronous function accepting `{ conversationId, memberId, landlordId, listingId, text, file }`. Resolve with a confirmed message object containing an ID, text, time, read status and any attachment. Reject failed sends. The composer retains the draft if the service is unavailable or rejects it.
* Attachments use `{ name, type, url }` with an authorised HTTPS download URL. The composer accepts one JPEG, PNG, WebP or PDF up to 2 MB. Validate file content, size and the sender's permissions on the server.
* Dispatch `window.dispatchEvent(new Event('nysc:member-messages-updated'))` after replacing the data. Listen for `nysc:member-conversation-read` and reconcile the supplied `event.detail.conversationId` and unread counts with the service. Clear the inbox and reload the page on an account change.
* Authenticate the user and authorise each recipient, conversation, listing and file on the server. Hosted messages are never saved to the local outbox.
