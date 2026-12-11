'use client';

import { useState } from 'react';

import { portalCall } from '@/lib/portalClient';

/**
 * Cancel and Undo on a membership or subscription (`POST {base}/{id}/cancel`
 * or `/resume`), with the confirm step's open state. What cancelling means
 * (end of the paid period, or now when past due) is the admin's; the card
 * says it before anything is sent.
 *
 * @param {object} options
 * @param {string} options.id the renewal's public id
 * @param {string} options.base the admin collection path, e.g. `/patient/memberships`
 * @param {(row: any) => void} options.onSaved the renewal as it now stands
 */
export default function useRenewalActions({ id, base, onSaved }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  /** @param {'cancel' | 'resume'} verb */
  async function send(verb) {
    if (busy) return;
    setBusy(true);
    setError(null);

    const result = await portalCall(`${base}/${id}/${verb}`, { method: 'POST', body: {} });

    setBusy(false);

    if (result.status === 401) return;

    if (!result.ok || !result.data) {
      setError(result.message ?? 'We couldn’t do that. Please try again.');

      return;
    }

    setConfirming(false);
    onSaved(result.data);
  }

  return { confirming, setConfirming, busy, error, send };
}
