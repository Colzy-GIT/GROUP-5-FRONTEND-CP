# Public Landlord Profile integration

The member-facing screen is `member-landlord-profile.html`, separate from the landlord's own `landlord-profile-overview.html` and registration form.

The selected listing links to `member-landlord-profile.html?landlord=LANDLORD_ID&listing=LISTING_ID` from the Property Details page. The `landlord` query parameter is a public landlord ID, **not an authorisation decision**. The `listing` parameter provides the Back link and message context.

For a live site, populate the following globals from authenticated, authorised backend responses **before the profile page's deferred script runs**, or dispatch the update events after they are populated:

```javascript
window.NYSC_PUBLIC_LANDLORDS = {
  items: [
    {
      id: 'example-public-landlord-id',
      name: 'Public display name',
      accountVerificationStatus: 'approved', // approved/verified to display Verified badge
      createdAt: '2026-01-15T10:00:00Z',
      responseTime: 'Within 1 hour', // server-calculated from actual message response times
      about: 'Landlord public bio',
      photo: 'https://example.com/public-profile-photo.jpg'
    }
  ]
};
window.NYSC_PUBLIC_ACCOMMODATIONS = {
  items: [{
    id: 'public-listing-id',
    landlordId: 'example-public-landlord-id',
    title: 'Royal Lodge',
    location: 'Ikeja, Lagos',
    rent: 80000,
    propertyType: 'Self Contain',
    status: 'available',
    reviewStatus: 'approved',
    publicVisible: true,
    propertyVerified: true,
    photos: ['https://example.com/property-photo.jpg'],
    amenities: ['24/7 Water','Prepaid Meter']
  }]
};
window.dispatchEvent(new Event('nysc:landlords-updated'));
window.dispatchEvent(new Event('nysc:accommodations-updated'));
```

**Safety:** The backend must enforce public profile visibility, document/identity verification, listing approval, permissions and publication. Do not derive a Verified badge from `localStorage`, a landlord-editable field, or a client's self-attestation. The active listing count is calculated from available, approved, public records supplied by the backend, not hardcoded to four. Date and response time remain unavailable when the server has not provided them.

The profile's **Send Message** button opens the member inbox for the selected landlord and listing through `window.NYSC_OPEN_MEMBER_CHAT({landlordId, listingId})`. See `MEMBER_MESSAGES_INTEGRATION.md` for the messaging contract.

Preview data for Mr. Joseph and the four properties is shown only when opening the files locally (`file://`) or from `localhost`. A production site with no backend data will display `Landlord profile unavailable`, not a fictitious verified landlord.
