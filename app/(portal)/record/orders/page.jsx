import OrderList from '@/components/record/OrderList';
import BackLink from '@/components/ui/BackLink';
import Screen from '@/components/ui/Screen';

export const dynamic = 'force-dynamic';

/**
 * Orders and shipments: every order, its parcels and "Order again". Was the top
 * half of Record; Record is now the hub that links here.
 */
export default function OrdersPage() {
  return (
    <>
      <BackLink />
      <Screen title="Orders and shipments" path="/patient/orders" empty="No orders yet.">
        {(rows) => <OrderList orders={rows} />}
      </Screen>
    </>
  );
}
