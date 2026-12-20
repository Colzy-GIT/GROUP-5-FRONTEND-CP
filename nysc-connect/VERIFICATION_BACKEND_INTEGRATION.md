# Verification status integration for NYSC Connect

This frontend does not currently perform official verification. Its account and property verification badges default to **Pending verification**.

The backend team should supply the authenticated verification snapshot before `landlord-verification-ui.js` and `landlord-property-status.js` execute. The expected frontend input is:

```js
window.NYSC_LANDLORD_VERIFICATION = {
  accountStatus: 'approved',
  properties: {
    'actual-property-id': {
      reviewStatus: 'approved',
      status: 'available',
      publicVisible: true
    }
  }
};
```

This is a **new frontend integration contract**, not an existing backend endpoint. The property IDs must match the IDs saved for the listings. `accountStatus` and `reviewStatus` can be `approved` or `verified` for success, `rejected` or `declined` for failure, and another value or missing for pending. A property shows **PUBLISHED** only when the authenticated source explicitly supplies approval, an `available` status and `publicVisible: true`. Otherwise it stays pending or approved but unpublished.

If an authenticated API updates `window.NYSC_LANDLORD_VERIFICATION` in an already-open page, dispatch:

```js
window.dispatchEvent(new Event('nysc:verification-updated'));
```

The landlord account badge will update immediately. The Property Status page reloads to show the latest property decision; the backend must therefore provide the verified snapshot again on navigation/reload. `localStorage`, browser form checklists and hidden controls must **never** be treated as authorisation to approve or publish a listing. Server-side authorisation must validate each property decision and public visibility.

The **Listing Integrity** percentage is separate from the verification status and is calculated from saved title, address, rent, photo(s) and description. When the backend starts serving property details, these completeness inputs should also come from authenticated server records.
