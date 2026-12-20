# NYSC Connect: Landlord Profile Overview integration

The Profile Overview page is `landlord-profile-overview.html`. The existing `landlord-profile.html` remains the registration form and is reused in edit mode (`?edit=1`). Sidebar Profile links now target the overview, while the Edit Profile button opens the form.

## Data currently shown

- `nyscLandlordProfile` (browser localStorage): fullName, email, phone, state, lga, address, optional resized profile photo, createdAt.
- `nyscLandlordDisplayName` (localStorage): existing compatibility key for other landlord headers.
- `nyscLandlordPropertyDrafts` (localStorage): number of locally created property records. This includes drafts; it is **not** a count of approved properties.
- `window.NYSC_LANDLORD_MESSAGES?.threads` (if supplied): conversation count. Screenshot example threads are never counted as actual messages.
- `window.NYSC_LANDLORD_VERIFICATION.accountStatus`: the shared verification bridge. `approved` or `verified` renders Verified Landlord. Other statuses display Pending verification or Verification declined.
- `window.NYSC_LANDLORD_PROFILE` (optional authenticated frontend data bridge): fullName, email, phone, createdAt, photo. Never use this as proof of identity approval; account verification has its own source.
- `window.NYSC_LANDLORD_PROPERTIES?.items` (optional frontend data bridge): properties array for count.

## Backend work still required

1. Authenticate requests and return the current landlord's account record, profile photo and genuine joined date.
2. Securely store updates to the profile. Browser storage is for local prototype testing only; never use it as the production source of personal details.
3. Authorise changes to the registered email or phone where necessary.
4. Send verified landlord status only from a trusted server. Profile completeness is not verification.
5. Supply genuine property and message counts and keep the relevant pages in sync.
6. Implement Settings, Notifications, Contact Support and a true sign-out endpoint. Until then, these controls offer explanatory dialogs or return to Login and do not make backend claims.

The screenshot's text and design remain intact wherever they are not dependent on live account data. Do not show fictional sample metrics, approval statuses, email addresses or join dates in a deployed environment.
