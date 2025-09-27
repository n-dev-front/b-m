'use client';

import { useEffect, useCallback, useMemo } from 'react';

import {
  getSellerRequestsThunk,
  updateBuyerRequestStatusThunk,
} from '@/store/thunks/buyerRequestThunks';
import Image from 'next/image';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';

import styles from './SellerRequests.module.scss';

const statusToClass = s => {
  const v = String(s || '').toLowerCase();
  if (v.includes('accept') || v.includes('принят') || v === 'approved') return styles.ok;
  if (v.includes('reject') || v.includes('отказ') || v === 'declined') return styles.bad;
  return styles.pending;
};

export default function SellerRequests() {
  const dispatch = useDispatch();
  const { sellerList, isLoading } = useSelector(s => s.buyerRequest);
  const myProducts = useSelector(s => s.products?.myProducts?.products) || [];

  // Быстрый доступ к данным товара продавца по id
  const productMap = useMemo(() => {
    const map = Object.create(null);
    for (const p of myProducts) map[p.id] = p;
    return map;
  }, [myProducts]);

  useEffect(() => {
    dispatch(getSellerRequestsThunk({ offset: 0, limit: 50 }));
  }, [dispatch]);

  const onUpdate = useCallback(
    (id, status) => {
      dispatch(updateBuyerRequestStatusThunk({ id, status }))
        .unwrap()
        .catch(() => {});
    },
    [dispatch],
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>Статус</div>

      {isLoading && <div className={styles.loading}>Загрузка...</div>}

      {!isLoading && (!sellerList || sellerList.length === 0) && (
        <div className={styles.empty}>Заявок пока нет</div>
      )}

      <div className={styles.list}>
        {(sellerList || []).map(req => (
          <div key={req.id} className={styles.card}>
            <div className={styles.row}>
              <div className={styles.left}>
                <div className={styles.buyer}>{req?.buyerName || 'Покупатель'}</div>
                {req?.message ? (
                  <div className={styles.message}>Сообщение: {req.message}</div>
                ) : null}
                <div className={styles.meta}>Дата: {req?.createdAt || '-'}</div>
              </div>
              <div className={styles.right}>
                <div className={`${styles.badge} ${statusToClass(req?.status)}`}>
                  {req?.status || 'Ожидание'}
                </div>
              </div>
            </div>

            <div className={styles.products}>
              {(req?.products || []).map(p => {
                const prod = productMap[p.productId] || {};
                const name = prod.name || p.name || `Товар #${p.productId}`;
                const img = (prod.images || [])[0];
                const unitPrice =
                  prod.unitPrice ??
                  p.unitPriceAtRequest ??
                  (p.price && p.quantity ? p.price / p.quantity : undefined);
                const total =
                  p.totalAtRequest ??
                  p.price ??
                  (unitPrice && p.quantity ? unitPrice * p.quantity : undefined);
                return (
                  <Link
                    key={p.id || p.productId}
                    href={`/product/${p.productId}`}
                    className={styles.productCard}
                  >
                    <div className={styles.thumb}>
                      {img ? (
                        <Image src={img} alt={name} fill sizes="80px" unoptimized />
                      ) : (
                        <div className={styles.thumbPlaceholder}>{name?.slice(0, 1) || 'Т'}</div>
                      )}
                    </div>
                    <div className={styles.info}>
                      <div className={styles.title}>{name}</div>
                      <div className={styles.metaRow}>
                        <span>Кол-во: {p.quantity || 1}</span>
                        {unitPrice != null && (
                          <span>Цена: {Number(unitPrice).toLocaleString()} сом</span>
                        )}
                      </div>
                      {total != null && (
                        <div className={styles.total}>
                          Итого: {Number(total).toLocaleString()} сом
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={`${styles.actBtn} ${styles.bad}`}
                onClick={() => onUpdate(req.id, 'declined')}
              >
                Отказать
              </button>
              <button
                type="button"
                className={`${styles.actBtn} ${styles.ok}`}
                onClick={() => onUpdate(req.id, 'approved')}
              >
                Принять
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
