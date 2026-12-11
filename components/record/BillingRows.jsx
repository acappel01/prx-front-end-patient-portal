import LinkRow from '@/components/ui/LinkRow';
import LocalTime from '@/components/ui/LocalTime';
import { adminFetch } from '@/lib/adminApi';

/**
 * Record's rows for what is billed again: subscriptions (refills on a
 * schedule) and a membership. Each row shows only when the patient has one,
 * and says what is next, because "when am I charged again?" is the question
 * that sends a patient here.
 *
 * The same admin reads the Subscriptions and Membership screens make, so the
 * hub never knows more than those screens do.
 */
export async function SubscriptionRow() {
  const { ok, data } = await adminFetch('/patient/subscriptions');

  if (!ok || !Array.isArray(data) || data.length === 0) return null;

  const live = data.filter((subscription) => !subscription.ended_at && subscription.status !== 'cancelled');
  const next = live
    .map((subscription) => subscription.renews_at)
    .filter(Boolean)
    .sort()[0];
  const needsCard = data.some((subscription) => subscription.past_due || subscription.card?.expiring || subscription.card?.expired);

  return (
    <LinkRow
      href="/record/subscriptions"
      icon="repeat"
      label="Subscriptions"
      badge={needsCard ? 1 : 0}
      detail={
        needsCard ? (
          'Your card needs updating'
        ) : next ? (
          <>
            {live.length === 1 ? '1 active' : `${live.length} active`} · next payment <LocalTime value={next} format="date" />
          </>
        ) : (
          `${data.length} ${data.length === 1 ? 'subscription' : 'subscriptions'}`
        )
      }
    />
  );
}

export async function MembershipRow() {
  const { ok, data } = await adminFetch('/patient/memberships');

  if (!ok || !Array.isArray(data) || data.length === 0) return null;

  const membership = data[0];
  const needsCard = data.some((item) => item.past_due || item.card?.expiring || item.card?.expired);
  const name = membership.plan?.name ?? 'Membership';

  return (
    <LinkRow
      href="/record/membership"
      icon="membership"
      label="Membership"
      badge={needsCard ? 1 : 0}
      detail={
        needsCard ? (
          'Your card needs updating'
        ) : membership.renews_at && !membership.cancel_at_period_end ? (
          <>
            {name} · renews <LocalTime value={membership.renews_at} format="date" />
          </>
        ) : (
          [name, membership.status?.label].filter(Boolean).join(' · ')
        )
      }
    />
  );
}
