# Landlord Messages: backend integration notes

The new page is `landlord-messages.html`, styled by `landlord-messages.css` and controlled by `landlord-messages.js`.

## Visual reference conversations

The five contacts and their chat content are copied or closely transcribed from the supplied UI/UX screenshot **only for local visual testing**. They appear in `file://`, `http://localhost` or `http://127.0.0.1` environments. A deployed website **does not populate fake enquiries**. Reference contacts are not actual users and the displayed sample image and shared file titles are not genuine uploads.

Local browser edits to these references use `localStorage` key `nyscLandlordMessageThreadsV1`. These edits do **not** contact another user, send a report, block an actual user or create a real inspection appointment. Delete this storage key when resetting local previews.

## Before production

1. Require authenticated landlord identity and account-level authorisation to read conversations.
2. Retrieve inbox conversations from the backend and ensure each thread belongs to the authenticated landlord.
3. A frontend adapter can accept `window.NYSC_LANDLORD_MESSAGES = { threads: [...] }` before loading `landlord-messages.js`, but that alone is not an API or authentication layer.
4. Replace all browser-only send, attachment, read-receipt, report, block, delete and inspection request operations with API requests. Confirm server success before showing an acknowledgement.
5. Use secure file/object storage and signed or authorised download links. The screenshot's `Property_Rules.pdf` and `Kitchen_View.jpg` do not exist as downloadable files in this frontend.
6. Load property information and server-approved publication/verification statuses rather than trusting client-side `localStorage`. The page currently reads `nyscLandlordPropertyDrafts` only for local property details linked by exact `thread.propertyId`.
7. Implement real-time updates and online indicators through server-authorised presence or polling, and provide conversation pagination.
8. Add server-side validation, rate limiting, abuse reporting and moderation before public rollout.
9. Use the existing `NYSC_VERIFICATION_UI.propertyState(property)` for display compatibility; official approval must always come from authenticated backend data.

## Expected thread shape for integration

```javascript
{
  id: 'server-thread-id',
  name: 'Corps member display name',
  avatar: 'https://.../portrait.jpg',
  online: false,
  stamp: 'Today',
  unread: 0,
  propertyId: 'server-property-id',
  ref: '#PROPERTY-REF',
  messages: [{ id:'server-message-id', from:'contact', text:'...', time:'10:15 AM' }],
  files: [{ name:'...', kind:'pdf', meta:'...' }]
}
```

Thread and message payloads supplied to the page are rendered with `textContent`; never put arbitrary incoming user data into raw HTML.

## Schedule Property Inspection screen

The screenshot-based form is `landlord-schedule-inspection.html`, with dedicated CSS and JavaScript. The **Schedule Inspection** button in `landlord-messages.js` opens it with `?thread=<id>` and passes the currently selected conversation and property in a tab-scoped `sessionStorage` item, `nyscLandlordInspectionContext`. This hand-off is only to render the frontend, and is **not** evidence of an authenticated or verified tenant.

For local design review, the page shows the screenshot's example contact and property if no thread is provided. This behaviour is intentionally disabled on hosted/deployed environments. The dated **Oct 25, 2026** screenshot is historical. The date input dynamically defaults to the next day in Africa/Lagos and does not allow past appointments.

In local preview mode, **Confirm & Send Invitation** saves an inspection proposal inside the demo thread's `inspectionRequests` and adds a clearly labelled **not sent** draft note to the local conversation. It **does not send an invitation or create an actual booking**. On hosted environments without a real scheduling API, the button refuses to claim delivery and explains that scheduling needs a service. The screenshot guidance about a GPS landmark syncing into chat is UI reference copy, **not an implemented backend feature**.

A real integration must authenticate both parties, authorise the landlord to schedule for the linked property and conversation, validate time and location on the server, protect sensitive access instructions, create an appointment, notify the tenant in their actual conversation, and handle confirmations, rescheduling, cancellation and timezone rules. Only display confirmed success after the backend responds successfully. Property and applicant verification badges must come from trustworthy authenticated server records rather than user-editable client storage.
