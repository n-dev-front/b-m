import React from 'react';

import ApplicationsComponent from '@/components/applications/ApplicationsComponent';
import Link from 'next/link';

const ApplicationsPage = () => {
  return (
    <div>
      <ApplicationsComponent />
      <Link href="/profile">Назад</Link>
    </div>
  );
};

export default ApplicationsPage;
