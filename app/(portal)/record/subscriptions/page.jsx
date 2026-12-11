import SubscriptionCard from '@/components/record/SubscriptionCard';
import BackLink from '@/components/ui/BackLink';
import Screen from '@/components/ui/Screen';

export const dynamic = 'force-dynamic';

/**
 * Record → Subscriptions: the treatments this site renews on a saved card,
 * what each costs and when, the card it uses, and the way to stop it.
 *
 * Like Record → Membership, cancelling has to be as easy to find as buying
 * was (auto-renewal law), so this screen is never a portal module and never
 * behind two-step verification; the admin enforces both. Served under the
 * payment policy (lib/securityHeaders.js PAYMENT_PATHS) for Update card.
 */
export default function SubscriptionsPage() {
  return (
    <>
      <BackLink />
      <Screen title="Your subscriptions" path="/patient/subscriptions" empty="You don’t have a subscription.">
        {(rows) => (
          <div className="prx-memberships">
            {rows.map((subscription) => (
              <SubscriptionCard initial={subscription} key={subscription.id} />
            ))}
          </div>
        )}
      </Screen>
    </>
  );
}
