import OrderJourney from '@/components/orders/OrderJourney';
import OrderAgainButton from '@/components/record/OrderAgainButton';
import TrackingLinks from '@/components/record/TrackingLinks';
import LocalTime from '@/components/ui/LocalTime';
import { money } from '@/lib/format';

/**
 * The patient's orders, newest first, as the admin sends them.
 *
 * Rows are keyed by an order NUMBER, never an internal identifier — a chart
 * keyed by ENC- ids is a clinician's tool shown to a patient.
 */
export default function OrderList({ orders }) {
  return (
    <ul className="prx-rows prx-card">
      {orders.map((order) => (
        <li className="prx-order" key={order.id ?? order.order_number}>
          <div className="prx-row">
            <span>
              {/* Lead with what is happening to it, in the admin's words. */}
              <strong>{order.journey?.headline ?? order.status_label ?? 'Order received'}</strong>
              <br />
              <span className="prx-row__meta">
                {order.order_number}
                {order.created_at ? (
                  <>
                    {' · '}
                    <LocalTime value={order.created_at} format="date" />
                  </>
                ) : null}
              </span>
            </span>
            <span className="prx-row__meta">{money(order.grand_total, order.currency)}</span>
          </div>
          {order.journey ? <OrderJourney journey={order.journey} variant="compact" /> : null}
          {/* One order can ship in several parcels, each with its own link. */}
          <TrackingLinks tracking={order.tracking ?? []} />
          {order.id ? (
            <p className="prx-row__meta prx-order__more">
              {order.journey?.action ? (
                <>
                  <a className="prx-task__cta prx-task__cta--primary" href={order.journey.action.url}>
                    {order.journey.action.label}
                  </a>{' '}
                </>
              ) : null}
              <a href={`/record/orders/${order.id}`}>Track this order</a>
            </p>
          ) : null}
          {/* The admin says where it would work: this site's order, something still on sale, the setting on. */}
          {order.id && order.can_order_again === true ? <OrderAgainButton orderId={order.id} /> : null}
        </li>
      ))}
    </ul>
  );
}
