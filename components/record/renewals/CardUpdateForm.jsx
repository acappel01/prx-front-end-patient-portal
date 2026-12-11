'use client';

import PaymentFields from '@/components/payments/PaymentFields';

/**
 * The open "Update card" form: the gateway's own card fields and Save. What
 * Save does to a payment that is due is said before anything is sent.
 *
 * @param {object} props
 * @param {ReturnType<typeof import('./useCardUpdate').default>} props.update
 * @param {boolean} props.pastDue
 */
export default function CardUpdateForm({ update, pastDue }) {
  return (
    <div className="prx-membership__confirm" role="group" aria-label="Update card">
      <p>{pastDue ? 'Enter the new card. We’ll take the payment that’s due on it straight away.' : 'Enter the new card. Nothing is charged now; your next payment uses it.'}</p>
      <PaymentFields configPath={update.configPath} ref={update.paymentRef} />
      <p className="prx-membership__actions">
        <button type="button" className="prx-task__cta prx-task__cta--primary" disabled={update.busy} onClick={update.save}>
          {update.busy ? 'One moment…' : pastDue ? 'Save card and pay' : 'Save card'}
        </button>
        <button type="button" className="prx-link" disabled={update.busy} onClick={update.close}>
          Keep the current card
        </button>
      </p>
    </div>
  );
}
