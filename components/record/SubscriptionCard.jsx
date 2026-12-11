'use client';

import { useState } from 'react';

import CardRow from '@/components/record/renewals/CardRow';
import CardUpdateForm from '@/components/record/renewals/CardUpdateForm';
import RenewalNotices from '@/components/record/renewals/RenewalNotices';
import useCardUpdate from '@/components/record/renewals/useCardUpdate';
import useRenewalActions from '@/components/record/renewals/useRenewalActions';
import LocalTime from '@/components/ui/LocalTime';
import { money } from '@/lib/format';

const BASE = '/patient/subscriptions';

/**
 * One subscription this site bills: what renews, how often, for how much, on
 * which card, and Cancel, Undo or Update card. The same shape and the same
 * shared pieces as a membership (components/record/renewals).
 *
 * WHAT CANCEL MEANS is the admin's: an active subscription runs to the end of
 * the period already paid for; one that is past due, or not prescribed yet,
 * ends at once. The confirm step says which before anything is sent.
 */
export default function SubscriptionCard({ initial }) {
  const [subscription, setSubscription] = useState(initial);
  const actions = useRenewalActions({ id: initial.id, base: BASE, onSaved: setSubscription });
  const update = useCardUpdate({ id: initial.id, base: BASE, canUpdate: Boolean(initial.can_update_card), noun: 'subscription', onSaved: setSubscription });

  const pastDue = subscription.past_due;
  const pending = subscription.status === 'pending';
  const busy = actions.busy || update.busy;
  const error = actions.error ?? update.error;
  const items = subscription.items ?? [];
  const title = items.length === 0 ? 'Your subscription' : items.length === 1 ? items[0].name : `${items[0].name} + ${items.length - 1} more`;

  function openUpdate() {
    if (update.start()) actions.setConfirming(false);
  }

  return (
    <section className="prx-card prx-membership" aria-labelledby={`prx-subscription-${subscription.id}`}>
      <h2 id={`prx-subscription-${subscription.id}`}>{title}</h2>
      <p className="prx-row__meta">
        {subscription.status_label}
        {subscription.interval_label ? ` · ${subscription.interval_label}` : ''}
        {subscription.cancel_at_period_end ? ' · Won’t renew' : ''}
      </p>

      <ul className="prx-rows">
        {items.length > 1
          ? items.map((item) => (
              <li className="prx-row" key={item.name}>
                <span>{item.name}</span>
                <span>× {item.quantity}</span>
              </li>
            ))
          : null}
        <li className="prx-row">
          <span>Each renewal</span>
          <span>
            {money(subscription.total_per_period, subscription.currency)}
            {subscription.shipping_amount > 0 ? ' incl. shipping' : ''}
          </span>
        </li>
        {pending ? (
          <li className="prx-row">
            <span>Starts</span>
            <span>When your provider approves it</span>
          </li>
        ) : null}
        {/* While a payment is past due the notice below says when it is tried again. */}
        {subscription.renews_at && !pastDue ? (
          <li className="prx-row">
            <span>Next payment</span>
            <LocalTime value={subscription.renews_at} format="date" />
          </li>
        ) : null}
        {subscription.cancel_at_period_end && subscription.current_period_end ? (
          <li className="prx-row">
            <span>Active until</span>
            <LocalTime value={subscription.current_period_end} format="date" />
          </li>
        ) : subscription.ended_at ? (
          <li className="prx-row">
            <span>Ended</span>
            <LocalTime value={subscription.ended_at} format="date" />
          </li>
        ) : null}
        <CardRow card={subscription.card} />
      </ul>

      <RenewalNotices card={subscription.card} pastDue={pastDue} notice={update.notice} canUpdateCard={Boolean(subscription.can_update_card)} noun="subscription" />

      {update.open ? (
        <CardUpdateForm update={update} pastDue={Boolean(pastDue)} />
      ) : actions.confirming ? (
        <div className="prx-membership__confirm" role="group" aria-label="Confirm cancelling">
          <p>
            {pastDue
              ? 'Your subscription ends now, and the payment we couldn’t take won’t be tried again.'
              : pending
                ? 'Your subscription is cancelled before it starts. You won’t be charged for renewals.'
                : 'You won’t be charged again. Your subscription stays active until the end of the period you’ve paid for.'}
          </p>
          <p className="prx-membership__actions">
            <button type="button" className="prx-task__cta prx-task__cta--primary" disabled={busy} onClick={() => actions.send('cancel')}>
              {busy ? 'One moment…' : 'Cancel subscription'}
            </button>
            <button type="button" className="prx-link" disabled={busy} onClick={() => actions.setConfirming(false)}>
              Keep it
            </button>
          </p>
        </div>
      ) : subscription.can_cancel || subscription.can_resume || subscription.can_update_card ? (
        <p className="prx-membership__actions">
          {subscription.can_update_card ? (
            <button type="button" className="prx-link" disabled={busy} onClick={openUpdate}>
              Update card
            </button>
          ) : null}
          {subscription.can_cancel ? (
            <button type="button" className="prx-link" disabled={busy} onClick={() => actions.setConfirming(true)}>
              Cancel subscription
            </button>
          ) : null}
          {subscription.can_resume ? (
            <button type="button" className="prx-task__cta prx-task__cta--primary" disabled={busy} onClick={() => actions.send('resume')}>
              {busy ? 'One moment…' : 'Keep my subscription'}
            </button>
          ) : null}
        </p>
      ) : null}

      {error ? (
        <p className="prx-field__error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
