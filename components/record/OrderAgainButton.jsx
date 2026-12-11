'use client';

import HandoffButton from '@/components/checkout/HandoffButton';

/**
 * "Order again" on one past order (shown where GET /patient/orders says
 * `can_order_again`): what is still on sale from the order, in a fresh cart
 * at the storefront checkout, signed in. See HandoffButton.
 */
export default function OrderAgainButton({ orderId }) {
  return (
    <HandoffButton
      path={`/patient/orders/${orderId}/order-again`}
      label="Order again"
      partialNote="Everything else from this order is in your cart."
    />
  );
}
