# NYSC Connect: Member Listing Details

This frontend page was built from the supplied Explore UI/UX reference. It does not implement a backend, identity verification or message delivery.

## Opening a listing

The new page is `member-listing-details.html?id=<listing-id>`.

The **Listings**, **Search Accommodation** and **Member Home** detail actions now pass the selected listing ID to it. The preview Royal Lodge is available locally with `id=design-royal-lodge` or by opening the page directly without an ID. Screenshot examples are disabled on hosted production sites.

## Required public listing data

As on the existing member pages, expose `window.NYSC_PUBLIC_ACCOMMODATIONS = {items: [...]}` on every public accommodation page, including the new details page, and dispatch `nysc:accommodations-updated` when records change. The backend is responsible for enforcing permissions and confirming that records are public.

Example record (field names already supported by the frontend):

```js
{
  id: 'server-listing-id',
  title: 'Property title',
  status: 'available',
  reviewStatus: 'approved',
  publicVisible: true,
  price: 80000,
  location: 'Ikeja, Lagos',
  propertyType: 'self-contain',
  bedrooms: 1,
  bathrooms: 1,
  photos: [{url: 'https://.../property-photo.jpg'}],
  description: 'Property description supplied by the landlord',
  amenities: ['Water', 'Electricity', 'Security', 'Parking'],
  propertyVerified: false,
  landlordVerified: false,
  landlordId: 'landlord-id'
}
```

Only records with `status: 'available'`, `publicVisible: true` and `reviewStatus` or `approvalStatus` of `approved` or `verified` display. The **Verified Listing** badge additionally needs `propertyVerified: true`, `listingVerified: true`, or a verification decision of `verified`. The **Verified landlord** text needs a confirmed landlord approval flag. Do not trust client-supplied status fields; the API must enforce this on the server.

## Actions

* Saved listings are kept in `localStorage` under `nyscMemberSavedProperties`, shared with existing member pages. A production backend should sync bookmarks to a logged-in member's account.
* **Contact Landlord** opens the selected listing in the member inbox through `window.NYSC_OPEN_MEMBER_CHAT({listingId, landlordId})`. See `MEMBER_MESSAGES_INTEGRATION.md` for the messaging contract.
* **Report Listing** locally stores **drafts only** under `nyscMemberReportDrafts`; nothing is sent. Replace this with an authenticated, server-side reporting operation before launch.
* **Share Listing** uses native sharing or copies the page URL when supported, with a selectable link fallback.
* Gallery images are taken from approved public listing photo fields. The 6 preview pictures for the reference Royal Lodge are illustrative and must not be treated as property verification evidence.

## Production checklist

1. Inject an authenticated/approved listing feed into **every** member page or load the selected property securely by ID.
2. Securely host property photographs and attach the correct image URLs to each listing.
3. Implement member messaging and abuse reporting endpoints with access checks, rate limits and audit logging.
4. Keep official account and listing verification decisions server-side.
5. Test real device navigation, image loading, reporting, bookmarks and authentication before release.
