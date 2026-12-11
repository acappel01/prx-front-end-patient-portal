import OrderJourney from '@/components/orders/OrderJourney';

/**
 * Home's "Your order": the newest order still on its way (`current_order`
 * from `/patient/home`), so "where is my order?" is answered without a tap.
 * Absent when nothing is on its way.
 */
export default function CurrentOrder({ order }) {
  if (!order?.journey) return null;

  const { journey } = order;

  return (
    <section className={`prx-task prx-current-order prx-current-order--${journey.state}`} aria-labelledby="current-order-title">
      <p className="prx-current-order__eyebrow">Your order {order.order_number}</p>
      <h2 className="prx-task__title" id="current-order-title">
        {journey.headline}
      </h2>
      <OrderJourney journey={journey} variant="compact" />
      <p className="prx-current-order__actions">
        {journey.action ? (
          <a className="prx-task__cta prx-task__cta--primary" href={journey.action.url}>
            {journey.action.label}
          </a>
        ) : null}
        {order.id ? (
          <a className="prx-current-order__link" href={`/record/orders/${order.id}`}>
            Track this order
          </a>
        ) : null}
      </p>
    </section>
  );
}
