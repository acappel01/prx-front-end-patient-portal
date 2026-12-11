'use client';

import { useState } from 'react';

import CardRow from '@/components/record/renewals/CardRow';
import CardUpdateForm from '@/components/record/renewals/CardUpdateForm';
import RenewalNotices from '@/components/record/renewals/RenewalNotices';
import useCardUpdate from '@/components/record/renewals/useCardUpdate';
import useRenewalActions from '@/components/record/renewals/useRenewalActions';
import LocalTime from '@/components/ui/LocalTime';
import { money } from '@/lib/format';

const BASE = '/patient/memberships';

/**
 * One membership: what it costs, when it renews or ends, and Cancel or Undo.
 *
 * WHAT CANCEL MEANS comes from the admin, not from here: a paid-up membership
 * stays active to the end of the period already paid for; one that is past due
 * ends at once (there is no paid period left to keep). The confirm step says
 * which, and that a founding rate does not come back, before anything is sent.
 * Whether either button shows is the admin's `can_cancel` / `can_resume`.
 *
 * UPDATE CARD (`can_update_card`) is the flow subscriptions share
 * (components/record/renewals): the gateway's own fields, only the token to
 * the admin, a past-due payment charged on the new card at once.
 */
export default function MembershipCard({ initial }) {
  const [membership, setMembership] = useState(initial);
  const actions = useRenewalActions({ id: initial.uuid, base: BASE, onSaved: setMembership });
  const update = useCardUpdate({ id: initial.uuid, base: BASE, canUpdate: Boolean(initial.can_update_card), noun: 'membership', onSaved: setMembership });

  const price = `${money(membership.price)}${membership.billing_period?.suffix ?? ''}`;
  const pastDue = membership.past_due;
  const busy = actions.busy || update.busy;
  const error = actions.error ?? update.error;

  function openUpdate() {
    if (update.start()) actions.setConfirming(false);
  }

  return (
    <section className="prx-card prx-membership" aria-labelledby={`prx-membership-${membership.uuid}`}>
      <h2 id={`prx-membership-${membership.uuid}`}>{membership.plan?.name ?? 'Membership'}</h2>
      <p className="prx-row__meta">
        {membership.status?.label}
        {membership.is_founding ? ' · Founding rate' : ''}
        {membership.cancel_at_period_end ? ' · Won’t renew' : ''}
      </p>

      <ul className="prx-rows">
        <li className="prx-row">
          <span>Price</span>
          <span>{price}</span>
        </li>
        {/* While a payment is past due the notice below says when it is tried again. */}
        {membership.renews_at && !pastDue ? (
          <li className="prx-row">
            <span>Next payment</span>
            <LocalTime value={membership.renews_at} format="date" />
          </li>
        ) : null}
        {membership.ends_at ? (
          <li className="prx-row">
            <span>{membership.cancel_at_period_end ? 'Active until' : 'Ended'}</span>
            <LocalTime value={membership.ends_at} format="date" />
          </li>
        ) : null}
        <CardRow card={membership.card} />
      </ul>

      <RenewalNotices card={membership.card} pastDue={pastDue} notice={update.notice} canUpdateCard={Boolean(membership.can_update_card)} noun="membership" />

      {update.open ? (
        <CardUpdateForm update={update} pastDue={Boolean(pastDue)} />
      ) : actions.confirming ? (
        <div className="prx-membership__confirm" role="group" aria-label="Confirm cancelling">
          <p>
            {pastDue
              ? 'Your membership ends now, and the payment we couldn’t take won’t be tried again.'
              : 'You won’t be charged again. Your membership stays active until the end of the period you’ve paid for.'}
            {membership.is_founding ? ' Your founding rate can’t be restored if you join again later.' : ''}
          </p>
          <p className="prx-membership__actions">
            <button type="button" className="prx-task__cta prx-task__cta--primary" disabled={busy} onClick={() => actions.send('cancel')}>
              {busy ? 'One moment…' : 'Cancel membership'}
            </button>
            <button type="button" className="prx-link" disabled={busy} onClick={() => actions.setConfirming(false)}>
              Keep it
            </button>
          </p>
        </div>
      ) : membership.can_cancel || membership.can_resume || membership.can_update_card ? (
        <p className="prx-membership__actions">
          {membership.can_update_card ? (
            <button type="button" className="prx-link" disabled={busy} onClick={openUpdate}>
              Update card
            </button>
          ) : null}
          {membership.can_cancel ? (
            <button type="button" className="prx-link" disabled={busy} onClick={() => actions.setConfirming(true)}>
              Cancel membership
            </button>
          ) : null}
          {membership.can_resume ? (
            <button type="button" className="prx-task__cta prx-task__cta--primary" disabled={busy} onClick={() => actions.send('resume')}>
              {busy ? 'One moment…' : 'Keep my membership'}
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
