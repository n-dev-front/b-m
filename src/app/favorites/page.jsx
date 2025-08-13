import React from 'react';

import FavoritesComponents from '@/components/favorites/FavoritesComponents';
import Link from 'next/link';

const FavoritesPage = () => {
  return (
    <div>
      <FavoritesComponents />
      <Link href="/profile">Назад</Link>
    </div>
  );
};
export default FavoritesPage;
