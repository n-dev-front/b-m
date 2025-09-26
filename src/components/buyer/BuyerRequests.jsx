'use client';

import { useEffect, useState, useCallback } from 'react';

import {
  getBuyerRequestsThunk,
  deleteBuyerRequestThunk,
  updateProductInBuyerRequestThunk,
  deleteProductFromBuyerRequestThunk,
} from '@/store/thunks/buyerRequestThunks';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';

import styles from './BuyerRequests.module.scss';

export default function BuyerRequests() {
  const dispatch = useDispatch();
  const { list, isLoading } = useSelector(s => s.buyerRequest);
  const [qtyDraft, setQtyDraft] = useState({}); // { `${reqId}:${productId}`: number }

  useEffect(() => {
    dispatch(getBuyerRequestsThunk({ offset: 0, limit: 50 }));
  }, [dispatch]);

  const formatKey = (rId, pId) => `${rId}:${pId}`;

  const onChangeQty = useCallback((requestId, productId, value) => {
    const n = Math.max(1, Math.floor(Number(value) || 1));
    setQtyDraft(prev => ({ ...prev, [formatKey(requestId, productId)]: n }));
  }, []);

  const onSaveQty = useCallback(
    (requestId, productId) => {
      const key = formatKey(requestId, productId);
      const quantity = qtyDraft[key];
      if (!quantity) return;
      dispatch(updateProductInBuyerRequestThunk({ requestId, productId, product: { quantity } }))
        .unwrap()
        .then(() => setQtyDraft(prev => ({ ...prev, [key]: undefined })))
        .catch(() => {});
    },
    [dispatch, qtyDraft],
  );

  const onDeleteProduct = useCallback(
    (requestId, productId) => {
      dispatch(deleteProductFromBuyerRequestThunk({ requestId, productId })).catch(() => {});
    },
    [dispatch],
  );

  const onDeleteRequest = useCallback(
    requestId => {
      dispatch(deleteBuyerRequestThunk(requestId)).catch(() => {});
    },
    [dispatch],
  );

  return (
    <section className={styles.wrapper}>
      <div className={styles.topbar}>
        <h1>Мои заявки</h1>
        <Link href="/" className={styles.back}>
          На главную
        </Link>
      </div>

      {isLoading && <div className={styles.loading}>Загрузка...</div>}
      {!isLoading && (!list || list.length === 0) && (
        <div className={styles.empty}>Вы ещё не создали ни одной заявки</div>
      )}

      <div className={styles.list}>
        {(list || []).map(req => (
          <div key={req.id} className={styles.card}>
            <div className={styles.headerRow}>
              <div>
                <div className={styles.reqId}>Заявка #{req.id}</div>
                <div className={styles.meta}>Статус: {req.status || 'pending'}</div>
              </div>
              <button className={styles.delete} onClick={() => onDeleteRequest(req.id)}>
                Удалить заявку
              </button>
            </div>

            <div className={styles.products}>
              {(req.products || []).map(p => {
                const draft = qtyDraft[formatKey(req.id, p.productId)];
                return (
                  <div key={p.productId} className={styles.productRow}>
                    <div className={styles.pLeft}>
                      <div className={styles.pName}>{p.name || `Товар #${p.productId}`}</div>
                      <div className={styles.pMeta}>Артикул: {p.productId}</div>
                    </div>
                    <div className={styles.pRight}>
                      <input
                        type="number"
                        min={1}
                        className={styles.qty}
                        value={draft ?? p.quantity ?? 1}
                        onChange={e => onChangeQty(req.id, p.productId, e.target.value)}
                      />
                      <button
                        className={styles.save}
                        onClick={() => onSaveQty(req.id, p.productId)}
                      >
                        Сохранить
                      </button>
                      <button
                        className={styles.remove}
                        onClick={() => onDeleteProduct(req.id, p.productId)}
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
