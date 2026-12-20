# Contact Support backend integration

`landlord-support.html` is a frontend UI. It does **not** submit a live ticket without a backend.

## Authenticated support bridge

When the server integration is ready, expose an authenticated provider (not an approval claim or a fake success flag):

```js
window.NYSC_LANDLORD_SUPPORT = {
  email: 'support@example.com', // Replace with an actual, verified support address
  phone: '+2348000000000',        // Replace with a real, verified callable number
  tickets: [],                    // Verified current landlord's support tickets
  async submitRequest(request) {
    // POST multipart/form-data or equivalent to your authenticated support API.
    // Include authenticated property ownership validation and file safety checks.
    // Return { submitted: true, ticketId: '<server-created-id>' } only after the
    // server confirms ticket creation. Otherwise throw or return an error.
  }
};
window.dispatchEvent(new Event('nysc:support-updated'));
```

Fields sent to `submitRequest`: `category`, `propertyId` (nullable), `subject`, `description`, `priority` and `files` (browser File objects).

Never trust property ownership or priority from client-provided values. Authenticate, authorise and rate-limit support requests and securely store/scan attachments on the server. Enforce allowed formats and <=5MB there too. Keep ticket access account-scoped.

Without the provider, the page saves temporary drafts in **sessionStorage only** and explicitly reports that no request was sent. Files are **not** persisted or uploaded. Recent Tickets shows screenshot examples only on `file:`/localhost previews; real deployments show an empty state until authenticated tickets are supplied.

The phone number, email response time and support hours shown in the UI/UX screenshot must be checked and replaced by your team before publicly promising those channels and hours. The sample address above is illustrative, not a configured contact.

Verification badges are read from `NYSC_LANDLORD_VERIFICATION`, with no local approval capability. Landlord names and property dropdown entries use the existing profile and listings frontend stores until authenticated profile/property APIs replace them.
