import { adminFetch } from '@/lib/adminApi';

/**
 * The Record row for Subscriptions, only for a patient who has one this site
 * bills. A failed read hides the row rather than the page: the subscriptions
 * screen says why itself.
 */
export default async function SubscriptionLink() {
  const { ok, data } = await adminFetch('/patient/subscriptions');

  if (!ok || !Array.isArray(data) || data.length === 0) return null;

  return (
    <li className="prx-row">
      <a href="/record/subscriptions">
        Subscriptions <span aria-hidden="true">›</span>
      </a>
    </li>
  );
}
