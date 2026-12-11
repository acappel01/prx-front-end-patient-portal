'use client';

import { useEffect, useRef, useState } from 'react';

import { documentAllowsPayment } from '@/lib/paymentPage';
import { portalCall } from '@/lib/portalClient';

/** `?update=<id>`: open this renewal's card form once the page has reloaded under the payment policy. */
export const UPDATE_PARAM = 'update';

/**
 * What a card change did to a renewal that was due (the admin's `meta.renewal`).
 *
 * @param {string | null | undefined} renewal
 * @param {string} noun "membership" or "subscription"
 */
export function renewalNote(renewal, noun) {
  if (renewal === 'renewed') return 'Your card is updated, and the payment that was due went through.';
  if (renewal === 'failed') return 'Your card is updated, but the payment that was due was declined. We’ll try it again on the date below.';
  if (renewal === 'lapsed') return `Your card is updated, but the payment that was due was declined and the ${noun} has ended.`;

  return 'Your card is updated. Future payments use it.';
}

/**
 * Replacing the card a membership or subscription renews on: the one flow
 * behind both Record screens (MembershipCard, SubscriptionCard).
 *
 * The gateway's own fields (components/payments) tokenise the card and only
 * the token goes to the admin (`POST {base}/{id}/card`). The gateway SDK needs
 * the document to have been served under the payment policy
 * (lib/securityHeaders.js PAYMENT_PATHS), so when it was not (the patient
 * arrived by a client-side navigation) the page reloads first and reopens the
 * form (`?update=`).
 *
 * @param {object} options
 * @param {string} options.id the renewal's public id
 * @param {string} options.base the admin collection path, e.g. `/patient/subscriptions`
 * @param {boolean} options.canUpdate the admin's `can_update_card`
 * @param {string} options.noun "membership" or "subscription", for the notice
 * @param {(row: any) => void} options.onSaved the renewal as it now stands
 */
export default function useCardUpdate({ id, base, canUpdate, noun, onSaved }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const paymentRef = useRef(null);

  // Back from the reload that switched on the payment policy: open the form.
  useEffect(() => {
    const url = new URL(window.location.href);

    if (url.searchParams.get(UPDATE_PARAM) !== id) return;

    url.searchParams.delete(UPDATE_PARAM);
    window.history.replaceState(null, '', url);

    if (canUpdate && documentAllowsPayment()) setOpen(true);
  }, [id, canUpdate]);

  /** @returns {boolean} false when the page is reloading to show the form */
  function start() {
    setError(null);
    setNotice(null);

    if (!documentAllowsPayment()) {
      const url = new URL(window.location.href);
      url.searchParams.set(UPDATE_PARAM, id);
      window.location.assign(url);

      return false;
    }

    setOpen(true);

    return true;
  }

  async function save() {
    if (busy) return;
    setBusy(true);
    setError(null);

    let payment;
    try {
      payment = await paymentRef.current?.tokenize();
    } catch (failure) {
      setBusy(false);
      setError(failure?.message ?? 'We couldn’t check that card. Please try again.');

      return;
    }

    if (!payment) {
      setBusy(false);

      return;
    }

    const result = await portalCall(`${base}/${id}/card`, { method: 'POST', body: { payment_method: payment } });

    setBusy(false);

    if (result.status === 401) return;

    if (!result.ok || !result.data) {
      setError(result.message ?? 'We couldn’t update your card. Please try again.');

      return;
    }

    setOpen(false);
    onSaved(result.data);
    setNotice(renewalNote(/** @type {{ renewal?: string | null } | null} */ (result.meta)?.renewal, noun));
  }

  return {
    open,
    busy,
    error,
    notice,
    paymentRef,
    configPath: `${base}/${id}/gateway-config`,
    start,
    save,
    close: () => setOpen(false),
    clearNotice: () => setNotice(null),
  };
}
