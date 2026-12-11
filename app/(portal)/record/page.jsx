import { MembershipRow, SubscriptionRow } from '@/components/record/BillingRows';
import LinkRow, { LinkGroup } from '@/components/ui/LinkRow';
import LocalTime from '@/components/ui/LocalTime';
import { adminFetch, deploymentConfig } from '@/lib/adminApi';

export const dynamic = 'force-dynamic';

/**
 * Record — a hub, not a scroll.
 *
 * It used to be one screen holding orders, the health lists, account links,
 * profile, two-step status, sign-in history and sign out: on a phone, nearly
 * two thousand pixels in which the thing a patient came for was somewhere in
 * the middle. Now each job is one row that says what is there NOW, and opens
 * its own screen:
 *
 * - Orders and plans: what was shipped and what is billed again.
 * - Your health information: medications, allergies and conditions (hidden when
 *   the install leaves them to the care team, `portal.modules.health_record`),
 *   and past visits.
 * - Account: profile, security, notifications, a copy of the record, sign out.
 *   Also one tap from every screen through the brand bar.
 *
 * Every row reads the same admin endpoint its screen does, so the hub never
 * shows something the screen behind it would not.
 */
export default async function RecordPage() {
  const config = await deploymentConfig();
  const maintain = config?.portal?.modules?.health_record !== false;

  return (
    <>
      <h1>Your record</h1>

      <LinkGroup title="Orders and plans" id="record-orders">
        <OrdersRow />
        <SubscriptionRow />
        <MembershipRow />
      </LinkGroup>

      <LinkGroup title="Your health information" id="record-health">
        {maintain ? (
          <LinkRow
            href="/record/health"
            icon="list"
            label="Medications, allergies and conditions"
            detail="Keep these accurate for your provider"
          />
        ) : null}
        <LinkRow href="/record/visits" icon="calendar" label="Past visits" detail="Your consultations and their outcome" />
        <LinkRow href="/record/documents" icon="file" label="Your documents" detail="Visit summaries, lab reports and more" />
      </LinkGroup>

      <LinkGroup title="Account" id="record-account">
        <LinkRow
          href="/record/account"
          icon="user"
          label="Account and security"
          detail="Your details, sign-in, notifications, sign out"
        />
      </LinkGroup>
    </>
  );
}

/** The latest order's state, so the row answers "where is my order?" before it is opened. */
async function OrdersRow() {
  const { ok, data } = await adminFetch('/patient/orders');
  const latest = ok && Array.isArray(data) ? data[0] : null;

  return (
    <LinkRow
      href="/record/orders"
      icon="orders"
      label="Orders and shipments"
      detail={
        latest ? (
          <>
            {latest.status_label ?? 'Order received'} · {latest.order_number}
            {latest.created_at ? (
              <>
                {' · '}
                <LocalTime value={latest.created_at} format="date" />
              </>
            ) : null}
          </>
        ) : ok ? (
          'No orders yet'
        ) : null
      }
    />
  );
}
