'use client';

import { useState, useEffect, useMemo } from 'react';

import { fakeProducts } from '@/utils/fakeProducts';

import ApplicationCart from './ApplicationCart';

export default function ApplicationCartClient({ productId }) {
  const [product, setProduct] = useState(null);

  // Мемоизируем поиск продукта
  const foundProduct = useMemo(() => {
    if (productId) {
      return fakeProducts.find(p => p.id === parseInt(productId));
    }
    return fakeProducts[0]; // Если товар не найден, берем первый
  }, [productId]);

  useEffect(() => {
    setProduct(foundProduct);
  }, [foundProduct]);

  if (!product) {
    return null; // Suspense покажет fallback
  }

  return <ApplicationCart product={product} />;
}
