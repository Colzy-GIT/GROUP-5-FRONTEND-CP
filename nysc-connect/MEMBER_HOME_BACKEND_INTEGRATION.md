# NYSC Connect: Corps Member Home and Accommodation

This is a frontend page. The project does not yet contain a member accommodation API, public enquiries service, genuine bookmark synchronisation, event feed or notification service.

## Entry page

`member-home.html` contains the screenshot's sidebar, Home, Nearby Communities, Popular in your area, Saved, and safety banner. The original `index.html` remains the public landing page. The Profile Setup completion now links to `member-home.html`. Public landing page links also link to the member dashboard.

## Housing data to supply

Place authenticated and verified public records in this object **before the page script runs**, or set the object later and dispatch `nysc:accommodations-updated`:

```javascript
window.NYSC_PUBLIC_ACCOMMODATIONS = {
  items: [{
    id: 'your-database-id',
    title: '2 Bedroom Flat',
    location: 'Ikeja, Lagos',
    price: 250000,
    image: 'https://your-image-host.example/property.jpg',
    features: ['2 Beds', 'Prepaid Meter', 'Gated'],
    status: 'available',
    reviewStatus: 'approved',
    publicVisible: true,
    hostVerified: true,
    responseTime: 'Response within 1 hr'
  }]
};
window.dispatchEvent(new Event('nysc:accommodations-updated'));
```

Only property records with `reviewStatus` or `approvalStatus` set to `approved` or `verified`, `status` set to `available`, and `publicVisible: true` display. A `VERIFIED HOST` label requires an explicit `hostVerified: true`. These are **display guards only**. The backend must authorise and validate all public listings and verified host statuses: do not rely on a browser-supplied object for security.

The demo-looking property and community data from the UI/UX screenshot is available only when viewing the page via `file:`, `localhost` or `127.0.0.1`, for local frontend design review. On a real hosted domain without the public catalogue, the accommodation section displays an empty state instead of fake verified properties. Do not include screenshot example data in a production API or database.

## User details and saved properties

The greeting uses `nyscUserName` from signup, falling back to an unnamed corps member on a hosted domain. Sample "Nelson" appears only during local design review. The saved property IDs are local to the member's current browser in `nyscMemberSavedProperties` (JSON array of IDs). The Saved counter reflects actual visible property bookmarks, not the screenshot's sample figure. These are *not* server-synchronised yet.

The community Join control currently writes the same browser keys used by the existing Community page: `nyscJoinedCommunities` and `nyscExitedCommunities`. Other member features with no page or service yet show an informational dialogue rather than inventing real events, messages or alerts.

## No backend authentication

`login.html` was intentionally not altered, as this frontend version has no authentication backend. The existing login form should be replaced by a secure POST/authentication flow before public launch, rather than treating a page navigation as authentication.

## State and LGA location filters

`member-home.html` now loads `nigeria-locations.js` before `member-home.js`. It supplies the same 36-state plus FCT catalogue (774 LGAs/area councils) used by landlord onboarding. Choosing a state populates the corresponding Local Government Area dropdown. Reset filters clears both.

For reliable nationwide filtering, public accommodation records should supply separate, canonical `state` and `lga` values matching the dropdown names, in addition to the display `location`/`address` string. For example:

```javascript
{
  id: 'sample-property-id',
  title: '2 Bedroom Flat',
  state: 'Lagos',
  lga: 'Ikeja',
  location: 'Allen Avenue, Ikeja, Lagos',
  price: 250000,
  status: 'available',
  reviewStatus: 'approved',
  publicVisible: true
}
```

The frontend can fall back to finding a state and LGA in free-text addresses for older records. This is a best-effort match only: ambiguous or incomplete addresses may not match. The backend should normalise and index state/LGA fields for dependable results. Only approved, publicly visible and available listings can appear regardless of filter settings.
