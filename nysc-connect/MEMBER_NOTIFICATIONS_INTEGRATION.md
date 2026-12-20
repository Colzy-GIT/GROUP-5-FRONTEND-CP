# Member notifications

Open `member-notifications.html` directly or use the bell on any member or community page. The page shows four recent notices, with View all for older entries. On small screens, open a row and use Back to return to the same list.

## Local testing

When no feed is supplied, local files and localhost show the four reference notifications and two older examples. The first listing opens the existing 2 Bedroom Flat in Surulere. The reply links to John's comment in the Lagos post, and the community link opens the Lagos State Community. View Message opens the Royal Lodge conversation. The Messages sidebar entry opens the member inbox.

The read indicator stays visible until a member selects an unread item or follows its action. A desktop preview alone leaves the item unread. The Unread list updates immediately. The selected detail stays visible so the member can finish reading it.

Preview read IDs use browser storage scoped by the local display name. The Settings checkbox controls the bell indicator on this browser. Using the same local HTTP origin across pages is recommended for consistent browser storage.

## Connecting the member feed

On deployed hosts the page starts empty. Provide notifications for the signed in member, newest first, on every page that includes `member-notification-state.js`. Server code should authorise the member, the requested notification and all destination resources.

An integration can provide a feed before page scripts load or replace it at any time. For example, when an authenticated request returns a fresh set of records, call the following function with that result.

```js
function updateMemberNotifications(items, profilePhoto) {
  window.NYSC_MEMBER_NOTIFICATIONS = { items, profilePhoto };
  window.dispatchEvent(new Event('nysc:notifications-updated'));
}
```

| Field | Meaning |
| --- | --- |
| `id`, `title` | Stable unique identifier and notification title. Both are required. |
| `kind` | Use `listing`, `reply`, `community`, `message` or `mention`. |
| `createdAt`, `read` | ISO timestamp with timezone and a Boolean read status. |
| `summary`, `heading`, `body` | Row preview, detail title and detail text. The last two default to the title and summary. |
| `avatar` | Optional HTTPS photo. The profile photo is supplied at feed level. |
| `mention` | Set to true for other notifications that include a direct mention. |
| `listingId`, `location`, `propertyType` | Listing destination and details. The listing must also exist in the public accommodation feed. |
| `communityId`, `postId`, `replyId` | Community, optional post and optional comment target. |
| `conversationId`, `landlordId`, `listingId` | Context passed to `window.NYSC_OPEN_MEMBER_CHAT`. See `MEMBER_MESSAGES_INTEGRATION.md`. |

Listen for `nysc:notification-read` on `window` and persist `event.detail.id` for the authenticated member. After a successful save or error, refresh the feed from the server to reconcile the visible status. Clear the feed when the user signs out or switches account. No message contents or server read receipts are written to browser storage by the notification scripts.

Notifications do not require push permission. Delivery and read receipt persistence require a backend.
