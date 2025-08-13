import React from 'react';

import SupportComponents from '@/components/support/SupportComponents';
import Link from 'next/link';

const SupportPage = () => {
  return (
    <div>
      <SupportComponents />
      <Link href="/profile">Назад</Link>
    </div>
  );
};

export default SupportPage;
