# Corps Member Listings integration

The page `member-listings.html` is connected to the member portal's **Explore** link and to the **Find Listings** submit button on `member-search.html`. It uses the official external logo and the project's existing favicon.

## Data source

Before `member-listings.js` runs, supply the authenticated public catalogue via:

```javascript
window.NYSC_PUBLIC_ACCOMMODATIONS = {
  items: [
    {
      id: 'listing-1', title: '2 Bedroom Flat', propertyType: 'flat',
      price: 250000, location: 'Surulere, Lagos', image: 'https://example.com/flat.jpg',
      status: 'available', reviewStatus: 'approved', publicVisible: true,
      propertyVerified: true
    }
  ]
};
```

Alternatively, after loading or refreshing a trusted catalogue, assign the value and dispatch `window.dispatchEvent(new Event('nysc:accommodations-updated'))`.

Only listings with **approved or verified** review status, **available** status and `publicVisible: true` are displayed. These client-side checks are not security enforcement. The backend must return only authorised, approved listings, and protect publication and approval actions on the server.

Property category is taken from `propertyType`, `type` or `listingType`; if missing, the client infers a rough category from the property title. Supply an explicit property type in production. Budget filters use yearly rent in NGN.

## Saved listings

The heart buttons use the existing `nyscMemberSavedProperties` storage key shared with Member Home and Search Accommodation. These are currently **browser-local bookmarks** and require an authenticated backend to synchronise across devices.

## Screenshot example data

The four screenshot properties appear only from local file or localhost testing when there is no public catalogue. The two Abuja screenshot properties from Search Accommodation are additionally available for local `Find Listings` searches. **Live deployments never load the sample properties.** Result counts always reflect the records matching the current filters, not the screenshot's illustrative count of 128.

The bell and Notifications link open `member-notifications.html`. See `MEMBER_NOTIFICATIONS_INTEGRATION.md` for the feed. Messages opens `member-messages.html`. See `MEMBER_MESSAGES_INTEGRATION.md` for inbox integration.
