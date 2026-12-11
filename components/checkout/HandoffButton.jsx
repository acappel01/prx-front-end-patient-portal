'use client';

import { useState } from 'react';

import Reference from '@/components/ui/Reference';
import { portalCall } from '@/lib/portalClient';
import { HANDOFF_URL } from '@/lib/shop';

/**
 * A button that starts an order at the storefront checkout, signed in.
 *
 * Nothing is bought here. The admin puts the items in a fresh cart, at
 * today's prices, and answers with the storefront checkout URL: the patient
 * lands there signed in, with that cart. The URL's token is single-use and
 * lives five minutes, so it is opened at once, as a full navigation, and
 * never stored. "Order again" and the shop's Buy are both this button.
 *
 * When some items are no longer sold, the patient is told which before they
 * leave, and continues with one more tap; otherwise the checkout opens
 * straight away.
 *
 * @param {object} props
 * @param {string} props.path the admin path to POST (allow-listed in lib/portalProxy.js)
 * @param {unknown} [props.body]
 * @param {string} props.label
 * @param {string} [props.busyLabel]
 * @param {string} [props.partialNote] said after the names of the items left out (a string: this is
 *   rendered from server components, which cannot pass functions)
 * @param {string} [props.wrapperClass]
 * @param {string} [props.buttonClass]
 */
export default function HandoffButton({
  path,
  body,
  label,
  busyLabel = 'Starting your order…',
  partialNote = 'Everything else is in your cart.',
  wrapperClass = 'prx-order__again',
  buttonClass = 'prx-order__again-btn',
}) {
  const [stage, setStage] = useState('idle'); // idle | busy | partial | error
  const [result, setResult] = useState(null);

  async function start() {
    setStage('busy');

    const response = await portalCall(path, { method: 'POST', body });
    const url = response.data?.url;

    if (!response.ok || typeof url !== 'string' || !HANDOFF_URL.test(url)) {
      setResult({
        message: response.ok || response.status === 0 || response.status >= 500 ? "We couldn't start your order. Please try again in a moment." : (response.message ?? "We couldn't start your order."),
        reference: response.status >= 500 ? response.requestId : null,
      });
      setStage('error');

      return;
    }

    const unavailable = Array.isArray(response.data?.unavailable) ? response.data.unavailable.filter((name) => typeof name === 'string') : [];

    if (unavailable.length === 0) {
      window.location.assign(url);

      return;
    }

    setResult({ url, unavailable });
    setStage('partial');
  }

  if (stage === 'partial') {
    return (
      <div className={wrapperClass} role="status">
        <p className="prx-row__meta">
          No longer available: {result.unavailable.join(', ')}. {partialNote}
        </p>
        <a className={buttonClass} href={result.url}>
          Continue to checkout
        </a>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <button type="button" className={buttonClass} onClick={start} disabled={stage === 'busy'} aria-busy={stage === 'busy'}>
        {stage === 'busy' ? busyLabel : label}
      </button>
      {stage === 'error' ? (
        <>
          <p className="prx-field__error" role="alert">
            {result.message}
          </p>
          <Reference id={result.reference} />
        </>
      ) : null}
    </div>
  );
}
