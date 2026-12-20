# NYSC Connect Accommodation Search Integration

Files: `member-search.html`, `member-search.css`, `member-search.js`.

The member search page keeps the screenshot's search layout and filter wording. It shares the member dashboard's logo, navigation and style. The page intentionally uses a separate search screen rather than replacing the member home page.

## Production listing source

Before the page's `member-search.js` loads, populate:

```js
window.NYSC_PUBLIC_ACCOMMODATIONS = {
  items: [
    {
      id: 'property-123',
      title: 'Example Property',
      status: 'available',
      reviewStatus: 'approved',
      publicVisible: true,
      listingVerified: true,
      propertyType: 'Self Contain',
      price: 220000,
      location: 'Abuja',
      image: 'https://example.com/property.jpg',
      amenity: 'Borehole',
      hostName: 'Example Landlord'
    }
  ]
};
```

Properties are *excluded* unless `publicVisible` is `true`, `status` is `available` and either `reviewStatus` or `approvalStatus` is `approved` or `verified`.

The **Verified Lodge** badge and verified-only filter require an explicit property verification indication (`listingVerified === true`, `propertyVerified === true`, or review status `verified`), not merely a verified landlord account.

When fetching a new approved public catalogue, replace `window.NYSC_PUBLIC_ACCOMMODATIONS` and dispatch `window.dispatchEvent(new Event('nysc:accommodations-updated'))`.

The displayed results count is calculated from actual matching records, not the screenshot's example count. Search state and filters currently operate in the browser. Connect search query, pagination and sorting to the backend as the database grows.

## Local development and storage

On `file://`, `localhost` or `127.0.0.1`, the page shows two screenshot-inspired example listings if no catalogue has been supplied. This is only for UI development; hosted production pages without the public catalogue show zero listings.

Recent searches are saved in browser `localStorage` under `nyscAccommodationRecentSearches`. Only the local preview seeds the three screenshot search examples. Member bookmarks use the existing `nyscMemberSavedProperties` key. No property approval decisions are written to localStorage by this page.

The inspection statement is copied from the provided UI/UX screenshot. Verify its operational accuracy before launch. Likewise, backend authorization must enforce listing approval and publication; frontend filtering is not a security boundary.
