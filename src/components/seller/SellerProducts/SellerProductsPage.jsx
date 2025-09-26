// src/components/seller/SellerProducts/SellerProductsPage.jsx
'use client';

import { useEffect } from 'react';

import { ProductCard, ProductCardSkeleton } from '@/components/ui';
import { useProducts } from '@/hooks/useProduct/useProducts';

import styles from './SellerProducts.module.scss';

export default function SellerProductsPage({ sellerId }) {
  const { sellerProducts, fetchSellerProducts, loadMoreSellerProducts } = useProducts();

  useEffect(() => {
    const id = Number(sellerId);
    if (!id) return;
    if (sellerProducts.sellerId !== id || sellerProducts.products.length === 0) {
      fetchSellerProducts({ sellerId: id, page: 1, limit: 20 });
    }
  }, [sellerId, sellerProducts.sellerId, sellerProducts.products.length, fetchSellerProducts]);

  const products = sellerProducts.products ?? [];
  const isEmpty = !sellerProducts.isLoading && products.length === 0;

  return (
    <section className={styles.page}>
      <div className={styles.stickyBar}>
        <button type="button" onClick={() => history.back()} className={styles.backBtn}>
          Назад
        </button>
        <h1 className={styles.title}>Товары магазина</h1>
      </div>

      {isEmpty && (
        <div className={styles.empty}>
          <p>Здесь пока нет товаров.</p>
        </div>
      )}

      <div className={styles.grid}>
        {products.map((p, idx) => (
          <ProductCard key={`${p.id}-${idx}`} product={p} />
        ))}
        {sellerProducts.isLoading &&
          Array.from({ length: 6 }).map((_, idx) => (
            <ProductCardSkeleton key={`seller-skeleton-${idx}`} />
          ))}
      </div>

      {sellerProducts.hasMore && !sellerProducts.isLoading && (
        <div className={styles.loadMoreWrap}>
          <button
            onClick={() => loadMoreSellerProducts({ sellerId: Number(sellerId) })}
            className={styles.loadMoreBtn}
          >
            Показать ещё
          </button>
        </div>
      )}
    </section>
  );
}
