'use client';

import { useState } from 'react';

import Reference from '@/components/ui/Reference';
import { portalCall } from '@/lib/portalClient';

/** The storefront checkout the admin hands back, carrying its one-use `#handoff=` token. */
const HANDOFF_URL = /^https?:\/\/[^\s#]+\/checkout#handoff=[A-Za-z0-9_-]{43}$/;

/**
 * "Order again" on one past order (shown where GET /patient/orders says
 * `can_order_again`).
 *
 * Nothing is bought here. The admin puts what is still on sale from the order
 * in a fresh cart, at today's prices, and answers with the storefront checkout
 * URL: the patient lands there signed in, with that cart. The URL's token is
 * single-use and lives five minutes, so it is opened at once, as a full
 * navigation, and never stored.
 *
 * When some items are no longer sold, the patient is told which before they
 * leave, and continues with one more tap; otherwise the checkout opens
 * straight away.
 */
export default function OrderAgainButton({ orderId }) {
  const [stage, setStage] = useState('idle'); // idle | busy | partial | error
  const [result, setResult] = useState(null);

  async function orderAgain() {
    setStage('busy');

    const response = await portalCall(`/patient/orders/${orderId}/order-again`, { method: 'POST' });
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
      <div className="prx-order__again" role="status">
        <p className="prx-row__meta">
          No longer available: {result.unavailable.join(', ')}. Everything else from this order is in your cart.
        </p>
        <a className="prx-order__again-btn" href={result.url}>
          Continue to checkout
        </a>
      </div>
    );
  }

  return (
    <div className="prx-order__again">
      <button type="button" className="prx-order__again-btn" onClick={orderAgain} disabled={stage === 'busy'} aria-busy={stage === 'busy'}>
        {stage === 'busy' ? 'Starting your order…' : 'Order again'}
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
