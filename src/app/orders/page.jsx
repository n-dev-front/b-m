import React from 'react';

import OrdersComponents from '@/components/orders/OrdersComponents';
import Link from 'next/link';

const OrdersPage = () => {
  return (
    <div>
      <OrdersComponents />
      <Link href="/profile">Назад</Link>
    </div>
  );
};

export default OrdersPage;
