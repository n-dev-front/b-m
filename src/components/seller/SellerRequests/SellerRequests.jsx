'use client';

import { useEffect, useCallback } from 'react';

import {
  getSellerRequestsThunk,
  updateBuyerRequestStatusThunk,
} from '@/store/thunks/buyerRequestThunks';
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
              {(req?.products || []).map(p => (
                <div key={p.id || p.productId} className={styles.productRow}>
                  <div className={styles.pname}>{p.name || `Товар #${p.productId}`}</div>
                  <div className={styles.pqty}>Кол-во: {p.quantity || 1}</div>
                  {p.price ? (
                    <div className={styles.pprice}>Итог: {Number(p.price).toLocaleString()}</div>
                  ) : null}
                </div>
              ))}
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
