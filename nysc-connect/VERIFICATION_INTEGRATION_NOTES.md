# Landlord verification and listing status integration

These pages intentionally do not trust browser-saved fields such as `ownershipVerified`, `status`, or `publicVisible` as evidence of approval. `landlord-verification-ui.js` is a **display-only** integration point.

Before the relevant page script executes, initialise `window.NYSC_LANDLORD_VERIFICATION` with an authenticated backend response:

```js
window.NYSC_LANDLORD_VERIFICATION = {
  accountStatus: 'pending', // approved, pending, or declined
  properties: {
    'example-property-id': {
      reviewStatus: 'approved', // approved, pending, declined
      status: 'available',     // available, occupied, paused
      publicVisible: true
    }
  }
};
window.dispatchEvent(new Event('nysc:verification-updated'));
```

The supplied data must come from an authorised, authenticated backend. The browser object can be manipulated by anyone with developer tools and **does not confer security**. The server must authenticate the account, authorise each property, approve verification, and enforce publication decisions. Changing a property's availability is disabled in the local-only UI until the backend can accept and confirm that request.

The Manage Listing document picker currently keeps only a filename in browser storage; after a reload, previously selected file bytes cannot be opened. The View button explains that limitation. For the live site, upload documents to authenticated private server storage and return authorised links via a dedicated API. Do not place ownership documents in publicly accessible URLs or unencrypted localStorage.

Property Status maintains the supplied screenshot's explanatory copy. A completeness percentage is **not** evidence of verified ownership.
