import { notFound } from 'next/navigation';

import OrderJourney from '@/components/orders/OrderJourney';
import OrderAgainButton from '@/components/record/OrderAgainButton';
import TrackingLinks from '@/components/record/TrackingLinks';
import LocalTime from '@/components/ui/LocalTime';
import BackLink from '@/components/ui/BackLink';
import Screen from '@/components/ui/Screen';
import { isUuid } from '@/lib/ids';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

/**
 * One order, from checkout to the door: its journey (`GET /patient/orders/{id}`,
 * composed by the admin from the visit, the order and its parcels), the one
 * thing to do when it waits on the patient, and each parcel's tracking. An
 * order filled by more than one pharmacy ships in parts, each with its own link.
 */
export default async function OrderPage({ params }) {
  const { id } = await params;

  if (!isUuid(id)) notFound();

  return (
    <>
      <BackLink href="/record/orders" label="Orders and shipments" />
      <Screen title="Your order" path={`/patient/orders/${id}`} empty="We can't find this order." rowsOf={(data) => (data?.order ? [data] : [])}>
        {([data]) => <Order order={data.order} shipments={data.shipments} />}
      </Screen>
    </>
  );
}

function Order({ order, shipments }) {
  const journey = order.journey;
  const parcels = parcelsOf(shipments);

  return (
    <>
      <section className={`prx-card prx-order-head prx-order-head--${journey?.state ?? 'active'}`}>
        <p className="prx-current-order__eyebrow">
          {order.order_number}
          {order.created_at ? (
            <>
              {' · '}
              <LocalTime value={order.created_at} format="date" />
            </>
          ) : null}
          {order.grand_total != null ? ` · ${money(order.grand_total, order.currency)}` : null}
        </p>
        <h2 className="prx-order-head__title">{journey?.headline ?? order.status_label}</h2>
        {journey?.action ? (
          <p>
            <a className="prx-task__cta prx-task__cta--primary" href={journey.action.url}>
              {journey.action.label}
            </a>
          </p>
        ) : null}
      </section>

      {journey ? (
        <section aria-labelledby="journey-title">
          <h2 className="prx-linkgroup__title" id="journey-title">
            Progress
          </h2>
          <div className="prx-card">
            <OrderJourney journey={journey} />
          </div>
        </section>
      ) : null}

      {parcels.length > 0 ? (
        <section aria-labelledby="parcels-title">
          <h2 className="prx-linkgroup__title" id="parcels-title">
            {parcels.length > 1 ? `Shipments (${parcels.length})` : 'Shipment'}
          </h2>
          <ul className="prx-rows prx-card">
            {parcels.map((parcel, index) => (
              <li className="prx-order" key={parcel.number ?? index}>
                <div className="prx-row">
                  <span>
                    <strong>{parcel.status_label}</strong>
                    <br />
                    <span className="prx-row__meta">
                      {parcels.length > 1 ? `Part ${index + 1} of ${parcels.length}` : 'Your parcel'}
                      {parcel.delivered_at ? (
                        <>
                          {' · delivered '}
                          <LocalTime value={parcel.delivered_at} format="date" />
                        </>
                      ) : parcel.shipped_at ? (
                        <>
                          {' · shipped '}
                          <LocalTime value={parcel.shipped_at} format="date" />
                        </>
                      ) : null}
                    </span>
                  </span>
                </div>
                <TrackingLinks tracking={parcel.tracking ?? []} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {order.can_order_again === true ? <OrderAgainButton orderId={order.id} /> : null}
    </>
  );
}

/** Per-pharmacy parcels, or the order's own tracking before any exist. */
function parcelsOf(shipments) {
  if ((shipments?.shipments ?? []).length > 0) return shipments.shipments;

  return (shipments?.tracking ?? []).length > 0 ? [{ status_label: 'Shipped', tracking: shipments.tracking }] : [];
}
