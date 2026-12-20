/* Verification display bridge for NYSC Connect landlord pages.
 * The backend must supply this object from an authenticated response:
 * window.NYSC_LANDLORD_VERIFICATION = {
 *   accountStatus: 'approved',
 *   properties: { 'property-id': { reviewStatus: 'approved', status: 'available', publicVisible: true } }
 * };
 * Nothing in the current frontend grants or stores approval. In particular,
 * sessionStorage checklists and localStorage listings are NOT verification proof.
 * After receiving fresh backend status, dispatch 'nysc:verification-updated'.
 * The frontend display never replaces server-side authorisation or publication checks.
 */
(() => {
  'use strict';
  const source = () => {
    const value = window.NYSC_LANDLORD_VERIFICATION;
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  };
  const string = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
  function accountStatus() {
    const status = string(source().accountStatus);
    return ['approved','verified'].includes(status) ? 'verified'
      : ['rejected','declined'].includes(status) ? 'declined' : 'pending';
  }
  function propertyDecision(id) {
    const properties = source().properties;
    if (!properties || typeof properties !== 'object' || Array.isArray(properties)) return null;
    const item = Object.hasOwn(properties, String(id)) ? properties[String(id)] : null;
    return item && typeof item === 'object' && !Array.isArray(item) ? item : null;
  }
  // A local listing can be a draft or submitted for review, but only an
  // authenticated backend decision can make it officially approved or public.
  function propertyState(record) {
    const item = record && typeof record === 'object' ? record : {};
    const decision = propertyDecision(item.id);
    const review = string(decision?.reviewStatus);
    const approved = ['approved', 'verified'].includes(review);
    const declined = ['declined', 'rejected'].includes(review);
    const raw = string(item.status);
    const submitted = item.publishRequested === true || Boolean(item.submittedAt) ||
      ['review', 'available', 'occupied', 'paused'].includes(raw);
    const serverStatus = string(decision?.status);
    const published = approved && serverStatus === 'available' && decision?.publicVisible === true;
    let displayStatus;
    if (declined) displayStatus = 'declined';
    else if (!approved) displayStatus = submitted ? 'review' : 'draft';
    else if (published) displayStatus = 'available';
    else if (serverStatus === 'occupied') displayStatus = 'occupied';
    else if (serverStatus === 'paused') displayStatus = 'paused';
    else displayStatus = 'approved';
    return { approved, declined, submitted, published, displayStatus, decision };
  }
  function updateBadges() {
    const state = accountStatus();
    const label = state === 'verified' ? 'Verified Landlord'
      : state === 'declined' ? 'Verification declined' : 'Pending verification';
    document.querySelectorAll('[data-landlord-verification]').forEach(element => {
      const text = element.querySelector('[data-verification-label]');
      if (text) text.textContent = label;
      else element.textContent = label;
      element.classList.toggle('is-verified', state === 'verified');
      element.classList.toggle('is-pending', state === 'pending');
      element.classList.toggle('is-declined', state === 'declined');
      const icon = element.querySelector('[data-verification-icon]');
      if (icon) {
        // SVG elements do not reliably reflect the `hidden` property into an attribute.
        if (state === 'verified') icon.removeAttribute('hidden');
        else icon.setAttribute('hidden', '');
      }
    });
  }
  window.NYSC_VERIFICATION_UI = Object.freeze({ accountStatus, propertyDecision, propertyState, updateBadges });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateBadges, { once: true });
  else updateBadges();
  window.addEventListener('nysc:verification-updated', updateBadges);
})();
