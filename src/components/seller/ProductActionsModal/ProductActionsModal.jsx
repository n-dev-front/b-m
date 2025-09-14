import { useEffect, useState, useCallback } from 'react';

import ConfirmModal from '@/components/ui/ConfirmModal/ConfirmModal';
import { deleteProductThunk, toggleProductBlockThunk } from '@/store/thunks/productThunks';
import { toast } from 'react-hot-toast';
import {
  IoClose,
  IoTrashOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoCreateOutline,
} from 'react-icons/io5';
import { useDispatch } from 'react-redux';

import styles from './ProductActionsModal.module.scss';

export default function ProductActionsModal({
  isOpen,
  onClose,
  product,
  onProductUpdated,
  onEditProduct,
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dispatch = useDispatch();

  const closeSafely = useCallback(() => {
    if (isDeleting || isToggling) return;
    onClose?.();
  }, [isDeleting, isToggling, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = e => e.key === 'Escape' && closeSafely();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeSafely]);

  if (!isOpen || !product) return null;

  const handleDelete = () => setShowDeleteConfirm(true);

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await dispatch(deleteProductThunk(product.id));
      if (deleteProductThunk.fulfilled.match(res)) {
        toast.success('Товар успешно удален!');
        onProductUpdated?.();
        setShowDeleteConfirm(false);
        closeSafely();
      } else {
        toast.error(res.payload || 'Ошибка удаления товара');
      }
    } catch (e) {
      console.error(e);
      toast.error('Произошла ошибка при удалении товара');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleBlock = async () => {
    try {
      setIsToggling(true);
      const res = await dispatch(toggleProductBlockThunk(product.id));
      if (toggleProductBlockThunk.fulfilled.match(res)) {
        const isBlocked = res.payload.data?.isBlocked;
        toast.success(isBlocked ? 'Товар заблокирован' : 'Товар разблокирован');
        onProductUpdated?.();
        closeSafely();
      } else {
        toast.error(res.payload || 'Ошибка изменения статуса товара');
      }
    } catch (e) {
      console.error(e);
      toast.error('Произошла ошибка при изменении статуса товара');
    } finally {
      setIsToggling(false);
    }
  };

  const handleEdit = () => {
    onEditProduct?.(product);
    closeSafely();
  };

  return (
    <>
      <div
        className={styles.modalOverlay}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-actions-title"
      >
        {/* затемнение */}
        <div
          className={styles.backdrop}
          onClick={closeSafely}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              closeSafely();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Закрыть модальное окно"
        />
        {/* окно */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
        <div className={styles.modal} onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className={styles.header}>
            <h2 id="product-actions-title" className={styles.title}>
              Действия с товаром
            </h2>
            <button
              type="button"
              className={styles.closeButton}
              onClick={closeSafely}
              aria-label="Закрыть"
            >
              <IoClose size={24} />
            </button>
          </div>

          {/* Product Info */}
          <div className={styles.productInfo} id="product-actions-desc">
            <div className={styles.productName}>{product.name}</div>
            {product.description ? (
              <div className={styles.productDescription}>{product.description}</div>
            ) : null}
          </div>

          {/* Actions */}
          <div className={styles.actions}>
            <button type="button" className={styles.actionButton} onClick={handleEdit}>
              <IoCreateOutline size={20} />
              <span>Редактировать</span>
            </button>

            <button
              type="button"
              className={`${styles.actionButton} ${styles.blockButton}`}
              onClick={handleToggleBlock}
              disabled={isToggling}
              aria-busy={isToggling || undefined}
            >
              {isToggling ? (
                <div className={styles.spinner} aria-hidden="true" />
              ) : (
                <>
                  {product.isBlocked ? (
                    <IoLockOpenOutline size={20} />
                  ) : (
                    <IoLockClosedOutline size={20} />
                  )}
                  <span>{product.isBlocked ? 'Разблокировать' : 'Заблокировать'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              className={`${styles.actionButton} ${styles.deleteButton}`}
              onClick={handleDelete}
              disabled={isDeleting}
              aria-busy={isDeleting || undefined}
            >
              {isDeleting ? (
                <div className={styles.spinner} aria-hidden="true" />
              ) : (
                <>
                  <IoTrashOutline size={20} />
                  <span>Удалить</span>
                </>
              )}
            </button>
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button type="button" className={styles.cancelButton} onClick={closeSafely}>
              Закрыть
            </button>
          </div>
        </div>
      </div>

      {/* Confirm */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Удалить товар"
        message={`Вы уверены, что хотите удалить товар «${product.name}»? Это действие нельзя отменить.`}
        confirmText="Удалить"
        cancelText="Отмена"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
}
