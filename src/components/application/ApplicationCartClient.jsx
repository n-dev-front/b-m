'use client';

import { useEffect, useMemo } from 'react';

import { Loader } from '@/components/ui';
import { useProducts } from '@/hooks/useProduct/useProducts';
import { useSelector } from 'react-redux';

import ApplicationCart from './ApplicationCart';

export default function ApplicationCartClient({ productId }) {
  const { current, fetchProductById } = useProducts();
  const { isAuth, user } = useSelector(s => s.auth);

  // Загружаем товар по productId, если не загружен
  useEffect(() => {
    const id = Number(productId);
    if (!id) return;

    const alreadyLoaded = current?.product && current.product.id === id;
    if (alreadyLoaded) return;

    let kind = 'visitor';
    let kindId = null;
    try {
      if (isAuth && user?.id) {
        kind = 'user';
        kindId = user.id;
      } else {
        kindId = localStorage.getItem('visitorId');
        if (!kindId) {
          kindId = `visitor_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
          localStorage.setItem('visitorId', kindId);
        }
      }
    } catch {
      kindId = kindId || `visitor_${Date.now()}`;
    }

    fetchProductById({ productId: id, kind, kindId });
  }, [productId, current?.product?.id, fetchProductById, isAuth, user?.id]);

  const product = useMemo(() => {
    const id = Number(productId);
    if (current?.product && current.product.id === id) return current.product;
    return null;
  }, [current?.product, productId]);

  // При заходе на экран заявки прокручиваем страницу к началу,
  // чтобы не оставался скролл с предыдущей страницы
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch {}
  }, []);

  if (!product) return <Loader />;

  return <ApplicationCart product={product} />;
}
