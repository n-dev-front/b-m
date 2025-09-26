'use client';

import { useEffect } from 'react';

import { useProducts } from '@/hooks/useProduct/useProducts';
import { getBuyerRequestByIdThunk } from '@/store/thunks/buyerRequestThunks';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';

import styles from './RequestView.module.scss';

export default function RequestView({ requestId }) {
  const dispatch = useDispatch();
  const { sellerProducts, fetchSellerProducts } = useProducts();
  const { current, isLoading, error } = useSelector(s => s.buyerRequest);

  useEffect(() => {
    if (requestId) dispatch(getBuyerRequestByIdThunk(requestId));
  }, [dispatch, requestId]);

  useEffect(() => {
    const sellerId = current?.sellerId;
    if (sellerId) fetchSellerProducts({ sellerId, page: 1, limit: 20 });
  }, [current?.sellerId, fetchSellerProducts]);

  return (
    <div className={styles.container}>
      <div className={styles.headerBar}>
        <div>{current ? `Заявка #${current.id}` : 'Заявка'}</div>
        <Link href="/" className={styles.headerLink}>
          На главную
        </Link>
      </div>

      <div className={styles.headerSpacer} />

      <div className={styles.statusBox}>
        {error ? 'Ошибка загрузки заявки' : isLoading ? 'Загрузка...' : 'Заявка успешно отправлена'}
      </div>

      <div className={styles.actionsRow}>
        <Link href={`/seller/${current?.sellerId ?? ''}`} className={styles.sellerBtn}>
          Показать товары магазина
        </Link>
        <Link href="/" className={styles.homeBtn}>
          На главную
        </Link>
      </div>

      <div className={styles.productsWrap}>
        <div className={styles.sectionTitle}>Товары магазина</div>
        <div className={styles.grid}>
          {sellerProducts.products?.map(p => (
            <Link key={p.id} href={`/product/${p.id}`} className={styles.card}>
              <div className={styles.cardTitle}>{p.name}</div>
              <div className={styles.cardPrice}>{Number(p.unitPrice).toLocaleString()} сом</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
